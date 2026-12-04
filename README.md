# 圣诞树粒子动画合集

收录三套可独立运行的圣诞树网页：WorkBuddy 粒子圣诞树、金色星海、粉色圣诞树。此仓库为独立合集，与之前的 `christmas-tree` 仓库分开保存。

## 在线观看

启用 GitHub Pages 后，可通过 [圣诞星光首页](https://robin-ai941.github.io/christmas-tree-collection/) 选择并播放三个动画。

发布源设为 `Deploy from a branch`，选择 `main` 分支、`/(root)` 目录并保存。仓库根目录的 `index.html` 是三个动画的入口，`.nojekyll` 用于直接发布这些静态文件。

## 三个版本

| 版本 | 打开文件 | 特点 |
| --- | --- | --- |
| WorkBuddy 粒子圣诞树 | [workbuddy/index.html](workbuddy/index.html) | Canvas 2D；冰蓝、粉色、金色配色；生成动画；保存图片 |
| 金色星海 | [视频一-金色星海.html](codex/视频一-金色星海.html) | 远景小树、金色旋涡地面、飞雪、星光；支持高分屏 |
| 粉色圣诞树 | [视频二-粉色圣诞树.html](codex/视频二-粉色圣诞树.html) | 礼盒开启、螺旋光点、多旋涡粒子、聚树、光带、爱心和祝福 |

下载或克隆仓库后，在浏览器中双击打开对应 HTML 即可。三个动画都不需要安装依赖或启动后端。GitHub 文件页面展示的是源代码，需先下载到本地打开。

## 效果预览

### WorkBuddy 版本

![WorkBuddy 静态效果图](workbuddy/christmas_still.png)

### 金色星海

![金色星海](previews/gold.jpg)

### 粉色圣诞树

![粉色圣诞树](previews/pink.jpg)

## 文字与操作

WorkBuddy 版通过右上角按钮重播、暂停、切换配色、保存图片。标题和祝福在 `workbuddy/index.html` 的 `CONFIG` 中修改。

金色、粉色版移动鼠标会显示控制栏，可修改文字、重播、暂停和全屏。快捷键：`E` 改字、`R` 重播、空格暂停/播放、`F` 全屏、`H` 切换纯净画面。两份网页的文字修改分别保存在当前浏览器，不会写回 HTML 文件。

金色、粉色版使用 WebGL，建议在开启硬件加速的 Chrome 或 Edge 中打开；保持横屏构图，手机横屏观看更合适。

## 文件结构

```text
workbuddy/
  index.html                 原网页代码
  make_still.py              静态效果图生成脚本
  christmas_still.png         原文件夹中的静态效果图
codex/
  视频一-金色星海.html         可独立打开的完整文件
  视频二-粉色圣诞树.html       可独立打开的完整文件
  两个独立版-使用说明.txt
  replicas/
    common.js                渲染与交互
    gold.js                  金色版模型与动画
    pink.js                  粉色版模型与动画
    light-path.json          参考光点路径数据
    style.css
    build.cjs                单文件打包脚本
previews/
  gold.jpg
  pink.jpg
```

## 修改源代码并重新打包

直接运行 HTML 不需要 Node.js。只有修改 `codex/replicas/` 源文件后重新生成两份 HTML，才需要 Node.js。当前打包脚本读取 Windows 安装的 `KUNSTLER.TTF` 和 `simkai.ttf` 字体，将其封装后嵌入网页；在其他系统上打包需相应调整字体路径。

```powershell
node codex/replicas/build.cjs
```

生成文件会写到 `codex/` 目录。运行 `workbuddy/make_still.py` 需安装 NumPy 和 Pillow，并根据本机情况调整脚本中的输出、字体路径；本合集保留了原脚本内容。

## 来源说明

`workbuddy/` 保留所提供文件夹中的三个文件。原 HTML 中包含对 `FuBingKang/Threejs-ChristmasTree` 螺旋算法的来源说明，已保留。`codex/` 为本次对话中分别重建、细化的两个实时粒子动画版本，未将原参考视频作为背景播放；与参考视频仍存在部分视觉差异。
