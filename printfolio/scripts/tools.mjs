/* global document, Image, FileReader, Blob, fetch, TextEncoder, TextDecoder */
import * as T from 'three'
import { STLLoader } from './examples/jsm/loaders/STLLoader.js'
import { GLTFLoader } from './examples/jsm/loaders/GLTFLoader.js'
import { GLTFExporter } from './examples/jsm/exporters/GLTFExporter.js'

function dataUrl(bytes) {
  return new Promise((accept, reject) => {
    const reader = new FileReader()
    reader.onload = () => accept(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(bytes instanceof Blob ? bytes : new Blob([bytes]))
  })
}

async function picture(bytes, kind, extension) {
  const mime = extension === '.svg' ? 'image/svg+xml' : 'image/' + extension.slice(1).replace('jpg', 'jpeg')
  const image = new Image()
  image.src = await dataUrl(new Blob([bytes], { type: mime }))
  await image.decode()
  const { naturalWidth: width, naturalHeight: height } = image
  if (!width || !height) throw new Error('Empty image')
  if (kind === 'mark') return { width, height, files: { ['mark' + extension]: null } }
  const ratio = width / height
  if (Math.abs(ratio / (1672 / 941) - 1) > 0.01) throw new Error('Recompose poster near 16:9 before export')
  const canvas = document.createElement('canvas')
  canvas.width = Math.min(1672, width)
  canvas.height = Math.round(canvas.width / ratio)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  const webp = canvas.toDataURL('image/webp', 0.9)
  if (!webp.startsWith('data:image/webp;')) throw new Error('WebP unavailable')
  const preserve = extension === '.webp' && width === canvas.width && bytes.byteLength <= webp.split(',')[1].length * 0.75
  return { width, height, exported: [canvas.width, canvas.height], files: { 'poster.webp': preserve ? null : webp } }
}

function parseGLB(bytes) {
  const header = new DataView(bytes)
  if (bytes.byteLength < 24 || header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2 ||
      header.getUint32(8, true) !== bytes.byteLength || header.getUint32(16, true) !== 0x4e4f534a) {
    throw new Error('Expected a complete binary glTF 2.0 file')
  }
  const size = header.getUint32(12, true)
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, size)))
  if ([...json.images ?? [], ...json.buffers ?? []].some(x => x.uri && !x.uri.startsWith('data:'))) {
    throw new Error('Embed all images and buffers in the GLB')
  }
  if (json.skins?.length || json.extensionsRequired?.some(x => /draco|meshopt|basisu/i.test(x))) {
    throw new Error('Export a static, uncompressed GLB with standard textures')
  }
  return { json, tail: new Uint8Array(bytes, 20 + size) }
}

// Append one parent in the default scene. Keep all original node indices and BIN bytes.
function wrap({ json, tail }, matrix) {
  const scene = json.scenes[json.scene ?? 0]
  const index = json.nodes.push({ name: 'Display', children: scene.nodes, matrix: matrix.toArray() }) - 1
  scene.nodes = [index]
  const text = new TextEncoder().encode(JSON.stringify(json))
  const size = Math.ceil(text.length / 4) * 4
  const bytes = new Uint8Array(20 + size + tail.length)
  const view = new DataView(bytes.buffer)
  ;[0x46546c67, 2, bytes.length, size, 0x4e4f534a].forEach((n, i) => view.setUint32(i * 4, n, true))
  bytes.fill(32, 20, 20 + size)
  bytes.set(text, 20)
  bytes.set(tail, 20 + size)
  return bytes.buffer
}

function axis(name) {
  if (!/^[+-]?[XYZ]$/.test(name)) throw new Error('Axes must be X, Y, Z, -X, -Y or -Z')
  return new T.Vector3().setComponent('XYZ'.indexOf(name.at(-1)), name.startsWith('-') ? -1 : 1)
}

async function readScene(bytes) {
  const manager = new T.LoadingManager()
  const failures = []
  manager.onError = url => failures.push(url)
  const { scene } = await new GLTFLoader(manager).parseAsync(bytes, '')
  if (failures.length) throw new Error('Unable to decode embedded resources')
  let triangles = 0
  scene.traverse(node => {
    if (!node.isMesh) return
    const { index, attributes } = node.geometry
    triangles += (index ?? attributes.position).count / 3
  })
  if (!Number.isInteger(triangles) || !triangles) throw new Error('No triangle mesh')
  return { scene, triangles }
}

function bounds(scene) {
  const box = new T.Box3().setFromObject(scene, true)
  const center = box.getCenter(new T.Vector3())
  const size = box.getSize(new T.Vector3()).toArray()
  const longest = Math.max(...size)
  if (!size.every(Number.isFinite) || !(longest > 0) || box.isEmpty()) throw new Error('Invalid model bounds')
  return { center, size, longest, bottom: box.min.y }
}

function render(scene, suggested) {
  const renderer = new T.WebGLRenderer({ antialias: true })
  renderer.setSize(640, 640)
  renderer.setClearColor(0xe2e6ea)
  const stage = new T.Scene()
  const key = new T.DirectionalLight(0xfff4df, 3)
  key.position.set(-3, 5, 4)
  const rim = new T.DirectionalLight(0xddeeff, 2)
  rim.position.set(4, 2, -4)
  stage.add(scene, key, rim, new T.HemisphereLight(0xffffff, 0xb6b9c3, 1.6))
  const sheet = document.createElement('canvas')
  sheet.width = 1440
  sheet.height = 960
  const ctx = sheet.getContext('2d')
  const files = {}
  const views = [['front', 0, 0], ['side', 0, Math.PI/2], ['back', 0, Math.PI],
    ['top', Math.PI/2, 0], ['angle', 0.35, -0.7], ['suggested', suggested.pitch, suggested.yaw]]
  views.forEach(([name, pitch, yaw], i) => {
    scene.rotation.set(pitch, yaw, 0)
    const { center, size } = bounds(scene)
    const d = Math.max(size[0], size[1], 0.01) * 0.59
    const camera = new T.OrthographicCamera(-d, d, d, -d, 0.01, 10)
    camera.position.copy(center)
    camera.position.z += 4
    renderer.render(stage, camera)
    files[name + '.png'] = renderer.domElement.toDataURL()
    const x = (i % 3) * 480
    const y = Math.floor(i / 3) * 480
    ctx.drawImage(renderer.domElement, x, y, 480, 480)
    ctx.fillStyle = '#28303a'
    ctx.font = 'bold 16px sans-serif'
    ctx.fillText(name.toUpperCase(), x + 18, y + 28)
  })
  renderer.dispose()
  files['sheet.png'] = sheet.toDataURL()
  return files
}

export async function prepare({ kind, extension, up, front }) {
  let bytes = await (await fetch('/input')).arrayBuffer()
  if (kind !== 'model') return picture(bytes, kind, extension)
  const stl = extension === '.stl'
  if (stl) {
    const geometry = new STLLoader().parse(bytes)
    if (!geometry.attributes.position.count) throw new Error('Empty STL')
    geometry.computeVertexNormals()
    const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color: 0xbcbcbc, roughness: 0.8 }))
    bytes = await new GLTFExporter().parseAsync(mesh, { binary: true })
  }
  const glb = parseGLB(bytes)
  const { scene, triangles } = await readScene(bytes)
  up ??= stl ? 'Z' : 'Y'
  front ??= stl ? '-Y' : 'Z'
  const y = axis(up), z = axis(front)
  if (y.dot(z)) throw new Error('Up and front must be perpendicular')
  const matrix = new T.Matrix4().makeBasis(y.clone().cross(z), y, z).transpose()
  scene.applyMatrix4(matrix)
  const input = bounds(scene)
  matrix.scale(new T.Vector3().setScalar(1 / input.longest))
  matrix.setPosition(-input.center.x / input.longest, -input.bottom / input.longest, -input.center.z / input.longest)
  const normalized = wrap(glb, matrix)
  const result = await readScene(normalized)
  const { center, size, longest, bottom } = bounds(result.scene)
  if (result.triangles !== triangles || Math.max(Math.abs(center.x), Math.abs(center.z), Math.abs(bottom),
    Math.abs(longest - 1)) > 1e-5) throw new Error('Normalized GLB failed verification')
  const suggested = size[1] < 0.45 ? { pitch: 0.98, yaw: -0.18, motion: 'orbit', light: 'cool' }
    : { pitch: 0.16, yaw: 0.38, motion: 'swing', light: 'warm' }
  return { up, front, triangles, inputSize: input.size, size, bottom, center: center.toArray(),
    nodes: glb.json.nodes.length, materials: glb.json.materials?.length ?? 0, images: glb.json.images?.length ?? 0,
    suggested, files: { 'display.glb': await dataUrl(normalized), ...render(result.scene, suggested) } }
}
