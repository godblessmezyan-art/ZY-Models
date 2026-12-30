# 张焱 · 三维素材馆

[打开线上素材馆](https://106.55.107.129/models/)

当前展示版在 `release/models`，包含 275 件展品、185 个 GLB 和 14 个分类。请在仓库根目录启动本地预览，然后访问 http://127.0.0.1:8050/models/ 。

    python -m http.server 8050 --bind 127.0.0.1 --directory release

## 收录范围

- [Survivalcraft2](https://github.com/godblessmezyan-art/Survivalcraft2/tree/214ab9ee4196a76f5b96f18428e200f23c084538) 的 SCIE-Port 正式 Models 目录提供 102 个 DAE。包括 Blender 导出和脚本建模。保留家具、节日道具和古墓陈设的不同状态。齿轮、齿轮模具、活塞、车轮、车轮模具、蒸汽船和蒸汽机车以素模展示。
- [3d-study](https://github.com/godblessmezyan-art/3d-study/tree/4bb922c6f5f09b8c37d39c48c3aef8f1e8ac69ff) 的 80 个 GLB、Silvermere 工程、日隼和拱廊脚本合计提供 173 件。Eastroad 的跨谷构件位于 crossings 中。同一物体的精细层与主体合并。王都与洛铃堡使用最近一级网格，按游戏中代表性摆放比例展示。军团队色设为蓝色。
- 其中 81 件来自上游标注的 CC0 外部资源，依据见 sources 中的四份清单。其余素材保留项目权利。该站展示静态模型，不提供游戏动画、运行时特效和完整关卡。排除未整合的候选草稿、白盒、手工占位模型和依赖游戏导出部件的建筑审阅场景。

## 构建与验证

安装依赖后运行下列命令可从现有 GLB 重建目录、缩略图和校验文件。BROWSER_PATH 应指向本机 Chromium 或 Edge 的可执行文件。tools/test.py 使用本地临时 HTTP 服务检查桌面与触屏操作。

    npm ci
    npx esbuild main.js --bundle --minify --outfile=release/models/app.js
    python tools/catalog.py
    node tools/thumb.cjs
    python tools/verify.py
    python tools/test.py

更新原始网格时，使用 Blender 5.3.1 在后台执行 tools/convert_sc.py，双连字符后依次传入 SCIEPort 的 Assets 和空的 GLB 暂存目录。四件深渊系列沿用初版。用 Blender 导出 Silvermere.blend、bake-skybound-falcon.py 和 bake-skybound-loggia.py 分别生成 Silvermere.glb、falcon.glb 和 loggia.glb，保留活动顶点色并放在暂存目录的上一级。安装 gltfpack 1.3.0 后运行 python tools/pack.py 并传入暂存目录和 3d-study 仓库根目录。随后重新构建目录和缩略图。

发布时仅上传 release/models 的内容。release/checksums 可在 release 目录中用 sha256sum -c checksums 验证。dist、originals、根目录的 catalog.py、convert.py 和 thumb.cjs 保留初始 24 件版本，用于追溯旧版来源。
