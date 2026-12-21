# 素材处理与复核

先按 [作品采访](creative-brief.md) 区分原件和展示副本，按 [海报规范](posters.md) 设计三张图。脚本仅准备资产，不写入网站、不发布、不修改原件。每个候选使用新目录，避免不同输出仅以大小写区分。

## 环境与调用

在已初始化的私有工作目录运行 Node。SKILL 指向解压后的 printfolio 目录。依赖缺失时在工作目录执行 `npm ci`。脚本从当前工程解析 Three.js 和 Playwright，默认使用本机 Chrome，可通过 PLAYWRIGHT_CHANNEL 选择已安装的通道。需要浏览器 WebGL。工具只将本地文件送入拦截请求的浏览器页面，不启动文件服务器。示例路径按实际素材替换，目录含空格时加引号。

```sh
node "$SKILL/scripts/prepare.mjs" model "../originals/piece a.stl" work/model-a-v1 Z -Y
node "$SKILL/scripts/prepare.mjs" model ../originals/b.glb work/model-b-v1
node "$SKILL/scripts/prepare.mjs" poster ../originals/hero.png work/poster-hero-v1
node "$SKILL/scripts/prepare.mjs" mark ../originals/color.svg work/mark-color-v1
```

每个目录都有 report.json，记录输入文件名、字节数、输入与输出 SHA-256 和处理结果。approval 固定从 pending 开始。作者确认记录与原件放在公开目录之外，按文件摘要关联。目录已存在时换用新版本号，禁止覆盖。若没有完整报告，先检查错误再重做，不把部分输出当成成功。

## 模型

1. 最后两个参数为原文件的向上轴和正面轴，两者正交，可用 X、Y、Z 及带正负号的形式。STL 缺省 Z、-Y，GLB 缺省 Y、Z。它们是初始假设。若作者指出左侧才是正面，根据原始坐标重设轴，从原件重新执行。
2. ASCII 或二进制 STL 按原三角面重算法线，使用中性灰哑光。GLB 使用默认场景，原有节点外新增展示父节点，保留材质、贴图、层级及二进制数据。要求静态、自包含、无需额外解码器。外链资源、蒙皮或压缩扩展不兼容时，先请作者提供自包含静态版本或经许可另行导出。
3. 输出 display.glb。脚本重新读取后检查三角面数量、Y 向上、底部 Y=0、XZ 居中及最长边 1。此比例仅用于网页，与打印单位无关。它不验证可打印性、结构强度、关节活动或实物颜色。
4. 展示 sheet.png 和必要的单张 PNG。第一排是正面、侧面、背面，第二排是顶视、斜侧、建议机位。确认轮廓、数量、接缝和关键细节。扁平模型优先尝试俯视环绕，其他先看斜前方折返。建议机位仅按尺寸生成，参考光线与最终摄影棚可能不同。
5. 将确认的 display.glb 以独立文件名复制到网站 public/models/。把 report.json 中 suggested 的 pitch、yaw、motion、light 经确认写入对应 A.model 或 B.model，scale 初值 1。保留用户署名和真实来源。仅有一份时无需生成第二种材质。

## 平面素材

- poster 接受 PNG、JPEG、WebP。比例与 1672 × 941 相对偏差超过 1% 时退回构图环节，避免自动削掉主体。宽度最多 1672，不放大。以浏览器 WebP 质量 0.9 编码。已有同尺寸 WebP 更小时直接保留。比较原件和 poster.webp 的细节、边缘、色带、文件大小，再决定是否采用。三张分别放入独立目录。
- mark 逐个检查彩色、单色标志和图标能否解码，保留 PNG、WebP 或 SVG 原文件。仅处理来源可信的成品，解码不代表完成 SVG 内容安全审查。图像生成能力缺失时使用现成文件，或保留待制作状态和提示词。
- 对应 site.json 的 hero.image、A.image、B.image、logo.color、logo.mono、meta.icon 均采用 public 下的独立路径。新品牌默认用 whole。不要将工作记录、原件、未确认候选或旧品牌素材放进 public。

## 页面检查与局部迭代

在独立副本通过模板构建与生产预览，核对浏览器请求、素材实际解码、模型首帧及 [海报复验表](posters.md)。至少查看 1440 × 900 与 390 × 844。用新输出目录重做有问题的一项，只切换候选副本的对应路径，比较未修改素材的 SHA-256。保留前一版本。让作者分别确认模型、视觉方案、实际页面效果，最后再记录选定版本。
