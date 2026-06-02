<div align="center">

# Z-Image GUI · 赛博绘图终端

**赛博朋克风格的本地 AI 绘图终端 —— 一屏完成生成、优化与归档**

`z-image-turbo` · `提示词工坊` · `智能图库` · `WD14 反推` — 本地优先的赛博绘图工作站

[![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](#license)
[![Stack](https://img.shields.io/badge/stack-Tauri%20%2B%20React%20%2B%20TS-ffc131?style=flat-square)](#开发栈)
[![Port](https://img.shields.io/badge/port-1420-orange?style=flat-square)](#启动)
[![Workspaces](https://img.shields.io/badge/工作区-生成%20%2F%20图库%20%2F%20工具箱-brightgreen?style=flat-square)](#核心能力)
[![Prompt Studio](https://img.shields.io/badge/提示词-优化%20%2F%20翻译%20%2F%20灵感-yellow?style=flat-square)](#核心能力)
[![Local-first](https://img.shields.io/badge/存储-本地优先-ff69b4?style=flat-square)](#配置)

[核心能力](#核心能力) · [启动](#启动) · [使用流程](#使用流程) · [配置](#配置) · [开发栈](#开发栈) · [协同关系](#协同关系)

</div>

---

<p align="center">
  <img src="./assets/hero.webp" alt="赛博朋克全息绘图终端：中央发光棱镜投出生成画面，环绕漂浮的图库缩略图卡片，品红与电蓝双能量流注入核心，象征双 AI 引擎" width="80%">
</p>

> 把『AI 出图』这件事——双引擎生成 + 提示词优化/翻译/灵感 + 自动按日归档——收进一个赛博朋克终端，一屏看全、本地留存。

---

## 核心能力

| 能力 | 实现 |
|---|---|
| **沉浸式绘图终端** | `GeneratorPanel` 参数面板 + `PreviewPanel` 实时预览 + `GenerationHUD` 生成态仪表；7 档宽高比、1K/2K 分辨率、步数 / 批量 / 种子可调 |
| **双引擎 AI 服务** | 图像默认 Gitee AI 模力方舟(`z-image-turbo`)，文本默认 Pollinations AI(`openai-fast`)；均 OpenAI 兼容，支持多 Profile 自定义 endpoint / key / model |
| **智能图库** | `Gallery` 瀑布流 / 垂直双布局、日期与收藏筛选、批量收藏 / 删除、失效记录清理、右键上下文菜单、Lightbox 大图、参数复用 |
| **提示词 AI 工坊** | 一键优化、中英互译、随机灵感生成(`api.ts`)，每个 Profile 可定制 system prompt |
| **图像反推打标** | Rust 后端 WD14 Tagger(`wd14.rs`)，对已有图片反推提示词 |
| **黑客工具箱** | `HackerTools` 面板，集成提示词站点导航与在线节点的赛博朋克风工具集 |
| **赛博朋克 UI** | `BootSequence` 开机自检、`MatrixRain` 矩阵雨(Three.js)、自定义无边框标题栏、机械音效反馈 |
| **本地优先存储** | 配置与历史写入本地 `z-image_config.json`，图片按日期归档到本地图库目录，无云端依赖 |

---

## 启动

本仓为 **source-first 桌面应用**：未发布到任何包管理器，从源码克隆构建运行。

### 前置依赖

| 依赖 | 用途 |
|---|---|
| Node.js ≥ 18 | 前端构建与开发服务器 |
| Rust toolchain | Tauri 2 后端编译(见 [Tauri 环境配置](https://tauri.app/start/prerequisites/)) |
| Python(可选) | 仅 WD14 图像反推功能需要 |

### 端口约定

| 通道 | 端口 |
|---|---|
| Vite 开发服务器 | `1420`(strictPort) |
| Vite HMR(远程调试) | `1421` |

> 本应用是桌面客户端，不对外暴露网络服务；`1420` 仅为开发期 Tauri 加载前端的本地端口。

### 本地运行

```bash
git clone https://github.com/Zker67/z-image-gui.git
cd z-image-gui
npm install
npm run tauri dev
```

`npm run tauri dev` 同时拉起 Vite 前端(`1420`)与 Rust 后端，在原生窗口中加载应用。

### 构建打包

```bash
npm run tauri build
```

按 `src-tauri/tauri.conf.json` 的 `bundle.targets` 产出当前平台安装包(默认 `all`)，输出在 `src-tauri/target/release/bundle/`。

---

## 使用流程

### 1 · 配置 AI 服务
- 首次启动进入「设置 → API 配置」，填入 Gitee AI 模力方舟 API Key(图像生成必需)。
- 默认文本服务 Pollinations AI 无需 Key，开箱即用提示词优化 / 翻译 / 灵感。

### 2 · 生成图像
- 在绘图终端输入提示词，或点「优化 / 翻译 / 随机灵感」让 AI 工坊润色。
- 选择宽高比(7 档)与分辨率(1K / 2K)，调整步数 / 批量 / 种子，点击生成。
- 生成结果实时预览，并按日期 `YYYY-MM-DD` 自动归档到本地图库目录。

### 3 · 管理与复用
- 在智能图库中筛选、收藏、批量删除、清理失效记录。
- 对任意图片执行 WD14 反推得到提示词，或一键复用其生成参数。

---

## 配置

应用配置持久化在资源目录下的 `z-image_config.json`，通过应用内「设置」面板维护：

| 配置项 | 默认 | 说明 |
|---|---|---|
| `apiKey` | `''` | 全局 API Key(Gitee AI 模力方舟密钥)；也可在每个 Profile 内单独设置 |
| `savePath` | `''` | 图库保存根目录，空值回退到资源目录下的 `z-image-gallery/` |
| `service.image` | `gitee-ai-default` | 图像 Profile：endpoint `https://ai.gitee.com/v1`，model `z-image-turbo` |
| `service.text` | `pollinations-default` | 文本 Profile：endpoint `https://text.pollinations.ai/openai`，model `openai-fast`(无需 Key) |
| `defaultParams` | `1024×1024 / steps 9 / batch 1` | 默认生成参数 |
| `soundEnabled` | `true` | 赛博朋克音效开关 |
| `skipBoot` | `false` | 跳过开机动画 |

**说明**：

- `z-image_config.json` 以明文存储 API Key，已在 `.gitignore` 中排除，**切勿提交或分享**。
- AI 服务支持任意 OpenAI 兼容端点，可在「设置」中新增多个 Profile 并切换。

---

## 使用须知

- 内置「破限」(jailbreak)系统提示词与「黑客工具箱」为创意探索功能，可能引导生成成人 / 敏感内容。请在符合**当地法律法规**与所用 API 服务条款的前提下使用，开发者不对滥用承担责任。
- AI 生图依赖第三方上游服务(Gitee AI / Pollinations)的可用性与额度，本项目不提供模型推理能力。
- 配置文件含明文密钥，分享设备 / 截图 / 日志前请注意脱敏。

---

## 开发栈

| 用途 | 技术 |
|---|---|
| **桌面框架** | Tauri 2(Rust) |
| **前端** | React 19 + TypeScript + Vite |
| **样式** | TailwindCSS |
| **3D / 特效** | Three.js(MatrixRain 等) |
| **图标** | lucide-react |
| **AI 客户端** | `openai`(OpenAI 兼容 SDK) |
| **图像反推** | WD14 Tagger(Rust + Python) |

```bash
npm run build        # tsc 类型检查 + vite 构建前端
npm run tauri build  # 编译 Rust 后端并打包桌面安装包
```

---

## 目录结构

```text
z-image-gui/
├─ index.html                   # Vite 入口
├─ package.json                 # 依赖与脚本(dev / build / tauri)
├─ vite.config.ts               # Vite 配置(dev 端口 1420)
├─ src/
│  ├─ App.tsx                   # 应用根:布局 + 标签路由 + 全局状态
│  ├─ main.tsx                  # React 挂载入口
│  ├─ components/               # 30+ 赛博朋克 UI 组件
│  │  ├─ GeneratorPanel.tsx     # 生成参数面板
│  │  ├─ PreviewPanel.tsx       # 主图预览 + 会话历史轮播
│  │  ├─ Gallery.tsx            # 图库编排:加载 / 多选 / 批量 / 导航
│  │  ├─ HackerTools.tsx        # 黑客工具箱
│  │  └─ ...
│  ├─ hooks/                    # useContextMenu / useGalleryFilters / ...
│  └─ lib/
│     ├─ api.ts                 # 生图 / 提示词优化 / 翻译 / WD14 反推
│     ├─ config.ts              # z-image_config.json 读写 + 历史记录
│     ├─ defaults/              # 默认 AI 服务 Profile + 系统提示词
│     └─ types.ts
└─ src-tauri/
   ├─ src/
   │  ├─ lib.rs                 # Tauri 命令注册
   │  ├─ main.rs                # Rust 入口
   │  └─ wd14.rs                # WD14 Tagger 图像反推
   ├─ tauri.conf.json           # Tauri 配置(窗口 / 打包 / 标识)
   └─ capabilities/             # 权限能力声明
```

---

## 协同关系

| 关联仓库 | 关系 |
|---|---|
| [`zker67-readme-style`](https://github.com/Zker67/zker67-readme-style) | 本仓 README 遵循其定义的 zker67-style 视觉家族协议(居中标题 + 六徽章 + Hero + 八段表格) |

> 本仓作为独立桌面应用，运行时消费 [Gitee AI 模力方舟](https://ai.gitee.com)(`z-image-turbo` 生图)与 [Pollinations AI](https://pollinations.ai)(提示词 LLM)两个公开上游服务——二者为外部 API，非本工作区仓库。

---

## License

[MIT](./LICENSE)
