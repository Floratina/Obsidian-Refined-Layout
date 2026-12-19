# TODO

## 已完成

- [x] **Obsidian 原生全屏看图弹窗（Lightbox）的透明底图片背景适配**
  - **实现**：识别 `.lightbox .media-wrapper > img[src]`，结合当前文档活动笔记视图模式（编辑模式／阅读模式）、当前深浅色主题、全局自动检测与单图右键自定义背景（`imageBackgroundOverrides` / `#no-bg` / `#light-bg`），为全屏看图弹窗中的透明底图片同步补充背景色并保留原有缩放平移交互。
