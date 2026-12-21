# Printfolio

把两件 3D 打印作品做成一个可以滚动浏览、旋转模型的英文品牌网站。用中文告诉 Codex 你的设计想法，确认模型角度、品牌方向和海报后，就能在浏览器里预览。

[下载 Skill 安装包](https://github.com/shy-collab21/printfolio/releases/latest/download/printfolio.zip) · [查看版本记录](https://github.com/shy-collab21/printfolio/releases) · [查看 Skill 指令](printfolio/SKILL.md)

![Strata 网站首屏，薄荷绿背景上展示折纹碗与螺旋花器](docs/images/strata-hero.png)

*Strata 是用 Printfolio 生成的演示网站。你可以换上自己的模型、Logo、海报和配色，保留相同的布局与滚动转场。*

## 第一步 · 在 Codex 中安装

**复制下面这段话，发给 Codex。** 已经安装过的同学可以直接跳到第二步。

```text
请使用 $skill-installer 从下面的 GitHub 目录安装 Printfolio，并检查安装结果。
https://github.com/shy-collab21/printfolio/tree/main/printfolio
如果直接下载失败，请使用安装器的 Git 模式重试。
```

安装后，在新对话中输入 `$printfolio`。如果没有出现该技能，重启 Codex 再试。

<details>
<summary><strong>安装失败？展开查看 ZIP 手动安装方法</strong></summary>

1. [下载 printfolio.zip](https://github.com/shy-collab21/printfolio/releases/latest/download/printfolio.zip) 并解压。找到直接包含 `SKILL.md` 的 `printfolio` 文件夹。
2. 将整个文件夹放入下面的目录。目录不存在时先创建。已有旧版时先备份，避免重复安装。

| 系统 | 打开目录的方法 |
| --- | --- |
| macOS | 在 Finder 按 `⌘ + Shift + G`，输入 `~/.agents/skills/` |
| Windows | 在文件资源管理器地址栏输入 `%USERPROFILE%\.agents\skills\` |
| Linux | 在文件管理器中打开 `~/.agents/skills/` |

3. 检查文件层级。正确的路径以 `skills/printfolio/SKILL.md` 结尾。不要多套一层 `printfolio`，也不要只复制一个 Markdown 文件。
4. 重新打开 Codex，输入 `$printfolio` 检查是否出现。更多安装位置见 [Codex 官方技能说明](https://developers.openai.com/codex/skills/)。

</details>

## 第二步 · 准备作品文件夹

在电脑上新建一个文件夹，放入两件作品。支持 STL 和自包含的静态 GLB，可以混用。照片、Logo、海报和说明都可以后补。

```text
我的3D打印作品/
├── 折纹碗.stl
├── 螺旋花器.glb
├── 实物照片.jpg    （可选）
├── 品牌标志.svg    （可选）
└── 设计说明.txt    （可选）
```

制作网站需要 [Node.js](https://nodejs.org/) 22.19 或兼容版本、npm 和支持 WebGL 的 [Google Chrome](https://www.google.com/chrome/)。首次安装项目依赖需要联网。只有一件作品时，可以先和 Codex 讨论第二种展示方式。

## 第三步 · 生成你的网站

用 Codex 打开作品文件夹，发送下面这段话。

```text
使用 $printfolio 为我的两件 3D 打印作品制作品牌网站。
先检查运行环境和文件，给我看两个模型的六视图，和我确认正面、角度与作品顺序。
再根据我的设计理念提出品牌方向，和我确认名称、配色、Logo 和三张海报。
最后生成独立网站，启动本地预览，并告诉我如何重新打开。
```

| 你来确认 | Printfolio 协助完成 |
| --- | --- |
| 两件作品的关系、正面和最想展示的细节 | 制作 GLB 展示副本，检查朝向、比例和机位 |
| 设计理念、真实署名与作品来源 | 提炼品牌方向，撰写英文标题、菜单和图片描述 |
| 选定的风格和想保留的素材 | 设计标志和三张无字海报。有绘图工具时协助制作，也可导入现成图片 |
| 预览中需要调整的地方 | 局部替换素材，检查桌面和手机布局，交付源码和静态网站 |

## 效果预览

向下滚动，两件作品依次进入画面。桌面端移动鼠标、触屏端横向拖动即可查看模型。菜单中可暂停动效。

| 作品 A · 折纹碗 | 作品 B · 螺旋花器 |
| --- | --- |
| ![折纹碗特写在左，交互模型在右](docs/images/strata-bowl.png) | ![螺旋花器交互模型在左，海报在右](docs/images/strata-vase.png) |

<details>
<summary><strong>查看手机竖屏效果</strong></summary>

| 首屏 | 作品 A | 作品 B | 品牌终幕 |
| --- | --- | --- | --- |
| ![手机首屏](docs/images/mobile-hero.png) | ![手机端折纹碗](docs/images/mobile-bowl.png) | ![手机端螺旋花器](docs/images/mobile-vase.png) | ![手机端分层标志与回顶按钮](docs/images/mobile-finale.png) |

</details>

## 下次怎么继续

保留私有工作目录和网站源码。重新打开原项目后，可以直接告诉 Codex 你要改哪一项。

> 使用 $printfolio 读取上次的进度，只调整作品 B 的海报。保留模型、Logo 和其他页面，给我看修改前后的手机效果。

网站源码可以脱离 Skill 独立运行。在生成的源码目录中执行以下命令，打开终端显示的本地地址。

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1
```

静态托管只需 `dist/` 中的内容。发布前确认模型、图片、字体和署名的使用范围。请勿把私人素材或进度记录提交到本仓库。

[模型与素材处理](printfolio/references/production.md) · [海报构图](printfolio/references/posters.md) · [配置与交付](printfolio/references/delivery.md) · [第三方资源与许可](printfolio/assets/website-template/THIRD_PARTY_NOTICES.md)

## 验证范围

v0.1.0 已使用演示作品在 macOS 和 Chrome 中验证独立生成、源码重建、桌面与模拟手机布局。真实同学试用、手机真机和其他浏览器仍待验证。模型检查用于网站展示，不能据此确认实物可打印性。
