# 拆迁 · VOXEL DEMOLITION — 网页版

浏览器免费版（Unity WebGL），不需要安装客户端。

## 游玩

打开 GitHub Pages 地址即可：

- 首页：<https://heavenly717.github.io/voxel-demolition/>
- 直达学校地图：<https://heavenly717.github.io/voxel-demolition/?map=school>

进入主菜单后点击「开始拆迁」，用鼠标点击画面锁定指针，WASD 移动、鼠标开火、1–9 切换武器、M 切换地图、H 切换界面、Esc 暂停。

> 需要支持 WebGL2 的桌面浏览器和键盘鼠标；手机/平板触屏未做适配，页面会提示，可以手动选择仍然加载。

## 加载线路与离线兜底

GitHub Pages 在部分国内网络下很慢，所以网页会把 Unity 的大资源（wasm / data / framework）
优先从 jsDelivr 的固定 tag 镜像加载；页面自身只是几十 KB 的静态壳。如果 CDN 探测失败，
会自动回落到本站同目录的 `Build/` 资源；也可以手动在网址后加 `&cdn=0` / `?cdn=0` 强制走原站。
中文字体是 Noto Sans SC 的游戏字符子集（约 300 KB），不依赖访客系统字体。

## 地图直达参数

`?map=coast`（阳光海岸）、`?map=harbor`（晴空港区）、`?map=oldtown`（老城厢）、`?map=airport`（晴空机场）、`?map=site`（城南工地）、`?map=base`（北岭基地）、`?map=city`（晴川都会）、`?map=school`（晴川大学）。

## 说明

- WebGL 版本由 Unity 2022.3.62f3c1 导出；在本项目中通过 `DemolitionEditor.BuildWebGL` 构建。
- 站点是纯静态页面，免费托管在 GitHub Pages，不需要服务器或数据库。
- 中文字体使用 Noto Sans SC，SIL Open Font License 1.1，许可证见 `FONT-LICENSE-NotoSansSC.txt`。
