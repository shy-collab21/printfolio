# 配置、局部修改与交付

在私有工作目录内创建 `input-v1/site.json` 和 `input-v1/public/`。把已选的展示副本、海报、单色与彩色标志、图标复制到 public 对应路径。不要复制整个素材目录。工具依赖、原件和确认记录留在外面。

按下列结构填写，示例值仅展示格式，全部换成真实作品信息。字段定义见 [site.schema.ts](../assets/website-template/site.schema.ts)。所有资源使用站内绝对路径，文件名保持大小写，只用英文字母、数字、下划线、点或短横线。保留 assets、fonts、licenses 目录给框架。保持 version 为数字 1。

```json
{
  "version": 1, "brand": "Fold", "footer": "Fold Studio",
  "meta": {"title":"Fold — Vessels","description":"Two studies in folded forms.","theme":"#a1e2ce","icon":"/icon.svg"},
  "logo": {"mono":"/mono.svg","color":"/color.svg","reveal":"whole"},
  "palette": {"highlight":"#e2ffea","top":"#a1e2ce","middle":"#49ac99","base":"#02585a","ink":"#012c31","paper":"#f4ffef"},
  "hero": {"menu":"Collection","lines":["Folded","Forms"],"image":"/hero.webp","alt":"A bowl beside a fluted vase."},
  "A": {
    "menu":"Bowl","lines":["Bowl"],"image":"/a.webp","alt":"A wide pleated bowl.",
    "credit":{"text":"Fold Studio"},
    "model":{"label":"Pleated bowl","file":"/a.glb","pitch":0.62,"yaw":-0.18,"scale":1,"light":"cool","motion":"orbit"}
  },
  "B": {
    "menu":"Vase","lines":["Vase"],"image":"/b.webp","alt":"A tall spiral vase.",
    "credit":{"text":"Fold Studio"},
    "model":{"label":"Spiral vase","file":"/b.glb","pitch":0.16,"yaw":0.38,"scale":1,"light":"warm","motion":"swing"}
  },
  "finale":{"menu":"Fold","lines":["Two vessels.","One fold."]}
}
```

- 章节标题一至两行。credit 可加 names 数组与真实的 HTTP 或 HTTPS 来源 url。只有一件作品的同款双色文件时仍只占一章，可用 finish 指定主文件 colored 或 uncolored，alternative 指向另一版。
- palette 可整体省略。按确认的色板选浅色 highlight、渐变 top、middle、base、深色 ink 和浅字 paper。确保导航和标题有足够对比。A 保留深底，B 使用浅底。对照海报检查正文区域。
- 模型 pitch 和 yaw 使用弧度，scale 从 1 起，最大 1.1。新品牌揭幕默认 whole。SVG 有至少两个非空顶层 g 组可选 layers，纯描边路径可选 paths。检查终幕 data-reveal-mode 的实际值。
- 在 progress.json 的 decisions 下记录如 `"modelA":{"status":"pending","file":"work/model-a-v1/display.glb","sha256":"填写报告中该输出的摘要","feedback":""}`。源文件摘要另记在 sources。status 返回 review 非空时退出码为 2，检查缺失或变化，更新受影响的候选再请作者确认。不要用新摘要覆盖旧确认。

## 生成和检查

在工作目录执行。输出与私有工作目录并列。默认启动本地预览，若需先测试则按以下顺序操作。预览进程需保持运行，测试前先关闭同工程已有预览。端口占用时改用空闲端口。

```sh
node "$SKILL/scripts/generate.mjs" --template-version 0.1.0 input-v1 ../site-v1 --no-preview
cd ../site-v1
PLAYWRIGHT_CHANNEL=chrome npm run test:e2e -- --workers=1
npm run preview -- --host 127.0.0.1 --port 4195 --strictPort
```

生成器拒绝已存在的目标，安装锁定依赖并检查 lint、类型、构建及模板文件摘要。失败时保留已有目录和错误信息，修正后使用新版本目录。只调整已有网站时先比对 template.json 和现有修改。在新副本替换对应资源及字段，保留作者修改，复核未改动的文件摘要、旧 URL 和许可。不可随意覆盖用户工程。

按[海报规范](posters.md)复查正反向转场，另查菜单、键盘、鼠标跟随、触屏横拖、暂停、减少动态、回顶、模型首帧和窄屏标题。记录截图路径、地址和作者反馈。区分自动测试、模拟触屏与真机结果。

离开 Skill 后在源码目录用 npm ci、npm run build、npm run preview 重新预览。交付时保留 README.md、template.json、锁文件与许可。静态部署只需 dist 内容，放在域名根路径。分发前补齐署名并复核[许可说明](../assets/website-template/THIRD_PARTY_NOTICES.md)。
