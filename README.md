# Printfolio

把两件 3D 打印作品做成一个可以滚动浏览、旋转模型的英文品牌网站。Printfolio 是一个 Codex Skill，内置双作品网站模板和素材处理工具。

[下载 Printfolio 安装包](https://github.com/shy-collab21/printfolio/releases/latest/download/printfolio.zip) · [查看版本记录](https://github.com/shy-collab21/printfolio/releases) · [查看 Skill 指令](printfolio/SKILL.md)

## 第一次使用

1. 安装 Node.js 22.19 或兼容版本、npm 和支持 WebGL 的 Google Chrome。首次安装项目依赖需要联网。
2. 解压安装包，把整个 `printfolio` 文件夹放到 Codex 的技能目录下。默认入口为 `~/.codex/skills/printfolio/SKILL.md`。从仓库下载源码时，使用其中的 `printfolio` 子目录。更新前保留已有修改。
3. 重新打开 Codex，打开存放作品的项目文件夹，发送下面的请求。

> 使用 $printfolio 为我的两件 3D 打印作品制作品牌网站。请先盘点文件，展示模型的六视图，和我确认正面、机位和品牌方向，再生成网站预览。

## 准备哪些内容

| 你提供 | Printfolio 协助完成 |
| --- | --- |
| 两件 STL 或自包含的静态 GLB | 转换展示副本，检查朝向、比例和关键细节 |
| 作品关系、希望观众看到的细节、真实署名和来源 | 提炼品牌方向，撰写英文标题、菜单及图片描述 |
| 已有 Logo、海报、照片或配色偏好，可选 | 规划标志和三张无字海报。有绘图工具时协助制作，也可以导入现成图片 |

如只有一件作品，可以先讨论第二种展示版本。模型检查用于网站展示，不能据此确认实物可打印性。

## 交付和修改

网站依次展示系列海报、两件作品、品牌终幕和署名。模板保留滚动转场、鼠标与触屏交互、键盘操作和减少动态模式。通过 `site.json` 和素材替换品牌内容。原件、候选版本及确认进度保存在网站之外。

生成的源码工程可独立运行。在工程目录中执行以下命令，打开终端显示的本地地址。

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1
```

静态托管只需 `dist/` 中的内容。发布前确认模型、图片、字体和署名的使用范围。请勿把私人素材或进度记录提交到本仓库。

[模型与素材处理](printfolio/references/production.md) · [海报构图](printfolio/references/posters.md) · [配置与交付](printfolio/references/delivery.md) · [第三方资源与许可](printfolio/assets/website-template/THIRD_PARTY_NOTICES.md)

## 验证范围

v0.1.0 已使用演示作品在 macOS 和 Chrome 中验证独立生成、源码重建、桌面与模拟手机布局。真实同学试用、手机真机和其他浏览器仍待验证。
