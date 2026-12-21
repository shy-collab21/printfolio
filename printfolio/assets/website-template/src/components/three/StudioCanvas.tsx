import { Suspense, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei/core/Gltf'
import { Box3, Vector3, type DirectionalLight, type Group } from 'three'
import { assets, selectedModel, type Figure } from '../../config/assets'
import { useStudioControls } from './useStudioControls'
import styles from './Studio.module.css'

export function prepareModel(id: Figure) {
  useGLTF.preload(selectedModel(id).file, false, false)
}

const swingSpeed = 2 * Math.PI / 20
const swingLimit = 70 * Math.PI / 180
const orbitSeconds = 7

type ModelProps = {
  id: Figure
  playback: ReturnType<typeof useStudioControls>['driver']
  onReady: () => void
}

function Model({ id, playback, onReady }: ModelProps) {
  const { motion, light, pitch: basePitch, yaw: baseYaw, scale } = assets[id].model
  const swing = motion === 'swing'
  const warm = light === 'warm'
  const { scene } = useGLTF(selectedModel(id).file, false, false)
  const invalidate = useThree(state => state.invalidate)
  const figure = useRef<Group>(null!)
  const rig = useRef<Group>(null!)
  const rim = useRef<DirectionalLight>(null!)
  const sent = useRef(false)
  const elapsed = useRef(0)
  const direction = useRef(1)
  const returning = useRef(0)

  const { model, bounds, size, center, baseline } = useMemo(() => {
    const model = scene.clone()
    model.traverse(part => { part.castShadow = true })
    model.rotation.set(basePitch, baseYaw, 0)
    const bounds = new Box3().setFromObject(model, true)
    model.rotation.x = 0
    return { model, bounds, size: new Vector3(), center: new Vector3(), baseline: bounds.getSize(new Vector3()) }
  }, [basePitch, baseYaw, scene])

  useLayoutEffect(() => {
    playback.bind(invalidate)
    invalidate()
    return () => { playback.bind(() => {}) }
  }, [invalidate, playback])

  useFrame(({ camera, size: { width, height } }, delta) => {
    const { cue, visible, input, until, yaw: targetYaw, pitch: targetPitch } = playback.read()
    const playing = visible && cue === 1
    const dt = Math.min(delta, 0.05)
    if (cue <= 0) {
      elapsed.current = returning.current = 0
      direction.current = 1
    }
    let yaw = figure.current.rotation.y - baseYaw + rig.current.rotation.y
    let pitch = rig.current.rotation.x - basePitch
    if (input && (cue === -1 || performance.now() < until)) {
      const blend = input === 'mouse' ? 1 - Math.exp(-10 * dt) : 1
      const diff = targetYaw - yaw
      yaw = input === 'direct' ? targetYaw : yaw + Math.atan2(Math.sin(diff), Math.cos(diff)) * blend
      pitch = input === 'direct' ? targetPitch : pitch + (targetPitch - pitch) * blend
      returning.current = 1
    } else if (playing || cue <= 0) {
      if (playing) {
        elapsed.current += dt
      }
      const orbit = Math.sin(elapsed.current * 2 * Math.PI / orbitSeconds) * Math.PI / 18
      const previous = returning.current
      returning.current = Math.max(0, previous - dt / 0.55)
      const weight = previous ? (returning.current / previous) ** 3 : 0
      const diff = yaw - orbit
      if (swing && playing) {
        // Limit the actual facing angle, not the offset from the initial three-quarter pose.
        const facing = Math.atan2(Math.sin(baseYaw + yaw), Math.cos(baseYaw + yaw))
        if (Math.abs(facing) >= swingLimit) direction.current = -Math.sign(facing)
        const next = facing + direction.current * swingSpeed * dt
        // Reflect only on outward travel. Manual turns outside the arc return at normal speed.
        const overshoot = direction.current * next - swingLimit
        if (overshoot > 0) direction.current *= -1
        yaw = next + direction.current * 2 * Math.max(0, overshoot) - baseYaw
      } else {
        yaw = swing ? 0 : orbit + Math.atan2(Math.sin(diff), Math.cos(diff)) * weight
      }
      pitch *= weight
      playback.remember(yaw, pitch)
    }
    const wave = Math.sin(elapsed.current * 2 * Math.PI / (warm ? 6 : orbitSeconds))
    figure.current.rotation.y = baseYaw + (swing ? yaw : 0)
    const group = rig.current
    group.rotation.set(basePitch + pitch, swing ? 0 : yaw, 0)
    group.position.set(0, 0, 0)
    group.updateMatrixWorld(true)
    bounds.setFromObject(model, true)
    bounds.getSize(size)
    bounds.getCenter(center)
    group.position.copy(center).negate()
    // Keep a constant scale unless a rotated silhouette needs extra clearance.
    camera.zoom = Math.min(width * 0.90 / Math.max(size.x, baseline.x),
      height * 0.87 / Math.max(size.y, baseline.y)) * scale
    camera.updateProjectionMatrix()
    rim.current.position.x = 4 + (warm ? 1.6 : 5) * wave
    rim.current.intensity = (warm ? 4.2 : 5) + wave * (warm ? 0.45 : 1.2)
    if (!sent.current) {
      sent.current = true
      onReady()
    }
    if (playing) invalidate()
  })

  return (
    <>
      <group ref={rig}>
        <primitive ref={figure} object={model} dispose={null} />
        <mesh rotation-x={-Math.PI / 2} position-y={-0.002} receiveShadow>
          <planeGeometry args={[3, 3]} />
          <shadowMaterial transparent color={warm ? '#7b3a14' : '#000000'} opacity={warm ? 0.26 : 0.48} />
        </mesh>
      </group>
      <directionalLight ref={rim} position={warm ? [4, 3, -5] : [4, 2, -3]} color={warm ? '#fff0d4' : '#f0f5ff'} />
    </>
  )
}

type Props = { id: Figure; host: RefObject<HTMLDivElement | null>; onLost: () => void }

export default function StudioCanvas({ id, host, onLost }: Props) {
  const [ready, setReady] = useState(false)
  const { finish } = selectedModel(id)
  const { light, label } = assets[id].model
  const warm = light === 'warm'
  const controls = useStudioControls(id, host)
  const { rotate, enabled } = controls
  return (
    <div className={styles.studio} data-ready={ready} data-light={light} role="group" aria-label={label + (finish ? ', ' + finish : '') + ' 3D model'}
      aria-description="Use arrow keys to rotate. Press Home to reset the view."
      tabIndex={ready && enabled ? 0 : -1}
      onPointerDown={controls.start} onPointerMove={controls.move} onLostPointerCapture={controls.stop}
      onKeyDown={event => {
        switch (event.key) {
          case 'Home': case 'Escape': controls.reset(); break
          case 'ArrowLeft': rotate(-Math.PI / 12, 0); break
          case 'ArrowRight': rotate(Math.PI / 12, 0); break
          case 'ArrowUp': rotate(0, 0.1); break
          case 'ArrowDown': rotate(0, -0.1); break
          default: return
        }
        event.preventDefault()
      }}>
      <Canvas orthographic shadows="percentage" camera={{ position: [0, 0, 4], near: 0.1, far: 10 }}
        frameloop="demand" dpr={[1, 2]} resize={{ scroll: false }}
        style={{ pointerEvents: 'none' }} gl={{ alpha: true, antialias: true }}
        onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onLost, { once: true })}>
        <hemisphereLight args={warm ? ['#f5f8ff', '#ded8d6', 1.28] : ['#f0f4ff', '#bcbcc0', 0.85]} />
        <directionalLight castShadow position={warm ? [-5, 5, 3.5] : [-4, 5, 3]}
          color={warm ? '#fffaf2' : '#fafbff'} intensity={warm ? 3.65 : 2.8}
          shadow-camera-left={-0.85} shadow-camera-right={0.85} shadow-camera-top={-0.85}
          shadow-camera-bottom={-0.85} shadow-camera-far={12} shadow-radius={warm ? 16 : 6} />
        <Suspense fallback={null}>
          <Model id={id} playback={controls.driver} onReady={() => setReady(true)} />
        </Suspense>
      </Canvas>
    </div>
  )
}
