# 张焱 · 三维素材馆

解压后在此目录运行以下命令，在支持 WebGL 2 的浏览器打开 http://localhost:8050/ 。运行时无需安装 npm，也不依赖 GitHub 或 CDN。

    python -m http.server 8050 --directory dist

## 数据与权利

dist/catalog.json 逐件列出中文展示名、仓库、完整提交、文件路径、子节点、三角面数及 XYZ 包围盒（源模型单位）。仓库均属 godblessmezyan-art。仅供项目所有者私有使用，素材权利归原权利人，未授予二次发布许可。未收录外部角色包、第三方建筑包、地形贴图或设计图。Three.js r180、Meshoptimizer 0.22 的 MIT 文本见 dist/LICENSE.txt。

- Survivalcraft2 main 214ab9ee4196a76f5b96f18428e200f23c084538。依据 SCIE-Port/scripts 下 New-BoneDragonAssets、New-CerberusAssets、New-NightmareKnightAssets、New-AbyssReaperAssets 四个 Python 脚本及同项目模型和同名 Textures PNG。原 DAE、PNG 收在 originals。Blender 4.3.2 通过 convert.py 读取项目专用三角网格、层级矩阵及 UV，按图集顶端原点转换 V，烘焙静态姿势并内嵌最近邻纹理。无游戏动画或特效。
- 3d-study main 和 codex/train 同为 9ecef38b2583cacfd156afec7c32b0fcc4350a96。按 assets 中 Eastroad、Frostcrown、Hearths、Saintlight、luxury_private_carriage 同名 Blender 工程和 train 下配套 GLB 选取。复用项目导出文件，未重新导出或随包附带这五个 .blend。车厢整件展示，其他按 GEO-节点和同名 _fine 细节合并展示。建筑构件按单件展示，未复刻关卡布置、游戏着色器或昼夜效果。Silvermere 未找到同名 GLB，未纳入。

## 转换和扩展

    blender -b -P convert.py -- originals
    npm ci
    npx esbuild main.js --bundle --minify --outfile=dist/app.js

convert.py 仅针对上述四件 DAE。其他自有 .blend 或 DAE 在兼容 Blender 中打开或导入，核对材质和法线，导出 glTF 2.0 二进制 GLB 至 dist。编辑 catalog.py 的 add 调用，按实际来源调整 repo、commit、path 和展示格式。集合使用 GEO- 前缀，独立模型省略节点名。先启动前述 HTTP 服务，再执行以下命令重建清单、WebGL 缩略图及测量值。测试使用 Linux /usr/bin/chromium，其他系统需调整两个 cjs 文件中的路径。

    python catalog.py
    node thumb.cjs
    node test.cjs

main.js 控制目录与详情，viewer.js 控制 GLTFLoader、Meshopt、OrbitControls 和灯光。dist 可独立静态托管，请保持私有访问。

## 独立展示版 ae38d55e0a0a

release/models 是从独立发布包校验后提取的展示版。只部署此目录内的静态文件。请勿将项目根目录、原始素材、校验清单或私用版 dist 发布到网站。上述构建命令只更新 dist，不能直接生成此展示版。

在项目根目录运行 python -m http.server 8050 --bind 127.0.0.1 --directory release 后访问 http://127.0.0.1:8050/models/ 。在 Linux 上进入 release 后运行 sha256sum -c checksums 可校验全部 38 个文件。
