# 🎬 omale-motion

> **Audio-First AI 科普动画制作工作流 & 可复用 Remotion 动效脚手架**
>
> 给 AI 一篇文章或公众号链接，全自动完成 **素材提取 → 分镜配音 → 帧级时间轴 → 杂志级动态图形 → 静帧质检 → 1080p 成片渲染**，零 API 费用，全部本地可控。

---

## ✨ 成品视觉预览（内置完整 Demo）

仓库内置完整可运行的真实案例——《**GPT Image 2.6 来袭：GIF 动图直接生成，表情包自由！**》（1920×1080 · 30fps · 1分33秒 · 8个定制分镜），克隆安装依赖后即可直接预览与渲染：

| 01 / 痛点对比与动图开场 | 03 / 五步公式声画卡点 |
| :---: | :---: |
| ![Scene 1 Hook](docs/preview/scene_1_hook.jpg) | ![Scene 3 Formula](docs/preview/scene_3_formula.jpg) |
| **04 / 序列帧原理与右侧动图逐帧联动** | **06 / 0.5× / 1.0× / 2.0× 同屏实时变速对比** |
| ![Scene 4 Principle](docs/preview/scene_4_principle.jpg) | ![Scene 6 Speed Control](docs/preview/scene_6_speed.jpg) |

---

## 🧠 为什么做这套工作流？

目前直接让 AI 写 Remotion 代码容易遇到 4 个经典痛点，`omale-motion` 用工程化的方式全部解决：

1. **音画错位 / 字幕漂移** → 采用 **Audio-First（先音轨后画面）** 架构：先用 `Edge-TTS` 逐句合成配音并精确裁剪静音，自动产出帧级 `timeline.generated.json`，所有分镜动画、卡片点亮、音效触发严格绑定 `scene.cues.<cue>.localStartFrame`。
2. **黑底霓虹 PPT 廉价感** → 内置 **Vox / Apple 杂志科普风设计系统**（`src/core/`）：暖米白点阵画布 `#F6F4EE` + 深墨灰高对比排版 + 深色 macOS 实拍窗框 + 固定顶/底安全区，杜绝字幕压画。
3. **GIF 渲染掉帧且无法调速** → 自动用 `FFmpeg` 将原文章 GIF 拆解为 PNG 序列帧，通过 `AnimatedGifPlayer` 按 Remotion 帧号确定性渲染，可任意做 `0.25× ~ 2×` 倍速对比或与原理网格逐帧联动。
4. **盲渲两分钟才发现穿帮** → 内置 `--mode stills` **极速静帧 QA 模式**，10 秒导出每个分镜的 1080p 截图供人或 AI 视觉检查，修正后再渲染完整 MP4。

---

## 🏗 端到端架构流程

```text
公众号链接 / 文章文案
   │
   ├─► 1. scripts/parse-article.py     抓取正文、高清配图，并将 GIF 自动拆成 PNG 序列帧
   ├─► 2. projects/<name>/script.json  编写分镜口播短句、语义 cue 与高亮关键词
   ├─► 3. scripts/generate-audio.py    Edge-TTS 逐句配音 + 去静音 + 响度均衡 + 轻配乐 BGM + 交互 SFX + 生成 timeline.generated.json
   ├─► 4. src/core/ + 自定义分镜 TSX    用 React/Remotion 组装动态信息图与声画卡点
   ├─► 5. scripts/render.mjs --stills  10 秒导出全分镜 1080p 预览图做视觉质检
   └─► 6. scripts/render.mjs --render  渲染 H.264 1080p 成片 + scripts/verify-video.py 音画质检
```

---

## 🚀 3 分钟快速上手

### 1. 环境准备

- **Node.js** `>= 18`
- **Python** `>= 3.8`
- **FFmpeg & FFprobe**（确保在系统 `PATH` 中可执行）

### 2. 安装依赖

```bash
git clone https://github.com/OMaleZJH/omale-motion.git
cd omale-motion

# 安装 Node / Remotion 依赖
npm install

# 安装免费微软神经网络配音工具 Edge-TTS
pip install -r requirements.txt
```

### 3. 立即预览或渲染内置 Demo

仓库已打包好完整 Demo 素材，装完依赖即可直接跑：

```bash
# 打开 Remotion Studio 实时交互预览（左侧选择 GptImage26Explainer）
npm run dev

# 一键重新生成 Demo 配音、BGM、SFX 和时间轴 JSON
npm run audio:demo

# 10 秒快速导出 8 个分镜的 1080p 质检静帧 -> out/stills/
npm run stills:demo

# 渲染最终 1080p 30fps 成片 -> out/gpt-image-2.6-explainer.mp4
npm run render:demo

# 自动校验视频编码、音轨响度并抽帧 -> out/verify_frames/
npm run verify:demo
```

---

## 🤖 配合 AI Coding Agent 一键做新视频（DeepSeek / Claude Code / Cursor / Codex）

本仓库直接内置了面向 AI Agent 的标准技能文件：

- **通用 Agent Skill 规范**：[`skill/SKILL.md`](skill/SKILL.md)
- **直接可复制给 DeepSeek / Cursor / Claude Code 的提示词模板**：[`skill/DEEPSEEK_PROMPT.md`](skill/DEEPSEEK_PROMPT.md)

**用法**：
1. 在你喜欢的 AI 编程工具（DeepSeek Harness、Claude Code、Cursor、Codex、Antigravity）中打开 `omale-motion` 目录。
2. 复制 [`skill/DEEPSEEK_PROMPT.md`](skill/DEEPSEEK_PROMPT.md) 中的提示词模板，贴上你的公众号链接或文案，发给 AI 即可全自动跑完上述 6 步出片！

---

## 📁 项目目录结构

```text
omale-motion/
├── skill/                          # AI Agent 技能文档 & DeepSeek 提示词模板
│   ├── SKILL.md
│   └── DEEPSEEK_PROMPT.md
├── scripts/                        # 跨平台自动化流水线脚本（零硬编码路径）
│   ├── parse-article.py            # 公众号/网页图文抓取 + GIF 自动拆帧
│   ├── generate-audio.py           # Edge-TTS 配音 + 响度均衡 + 合成 BGM/SFX + 生成时间轴 JSON
│   ├── render.mjs                  # Remotion 静帧质检 & 1080p 成片渲染器
│   └── verify-video.py             # FFprobe 编码检查 + 音频响度检测 + 抽帧验证
├── projects/
│   └── gpt-image-2.6/
│       └── script.json             # 数据驱动的分镜口播脚本范例
├── src/
│   ├── core/                       # 可复用杂志风科普动效组件库
│   │   ├── theme.ts                # 色彩/字体/阴影 Token 与时间轴 TS 类型
│   │   ├── components.tsx          # EditorialBackground / TopEditorialBar / AnimatedGifPlayer / MacWindowFrame / AnimatedCursor / KineticSubtitleBar / SceneWrapper
│   │   └── index.ts
│   ├── demos/
│   │   └── gpt-image-2.6/          # 完整 8 分镜科普动画实战案例
│   ├── Root.tsx                    # Remotion Composition 注册入口
│   └── index.ts
├── public/
│   └── demos/gpt-image-2.6/        # Demo 配图、GIF 序列帧、旁白/配乐/音效
└── docs/preview/                   # README 展示截图
```

---

## 🔧 自定义自己的科普视频

### 1. 抓取新文章素材
```bash
python scripts/parse-article.py \
  --url "https://mp.weixin.qq.com/s/你的文章链接" \
  --out-dir "public/projects/my-topic"
```

### 2. 准备 `projects/my-topic/script.json` 并发起配音合成
```bash
python scripts/generate-audio.py \
  --script "projects/my-topic/script.json" \
  --audio-dir "public/projects/my-topic/audio" \
  --timeline "src/projects/my-topic/timeline.generated.json"
```
支持更换 `script.json` 里的 `voice` 字段（例如 `zh-CN-YunxiNeural` 活泼男声、`zh-CN-YunyangNeural` 沉稳男声、`zh-CN-XiaoxiaoNeural` 温暖女声等），也支持传入 `--skip-bgm` 后替换成你自己的背景音乐。

### 3. 编写分镜并渲染
在 `src/projects/my-topic/` 下复用 `src/core` 组件编写场景并在 `src/Root.tsx` 注册新 `<Composition>`，随后依次运行 `--mode stills` 静帧质检与 `--mode render` 导出成片。

---

## 🔗 致谢与生态参考

- [Remotion](https://github.com/remotion-dev/remotion) — React 编程化视频渲染引擎
- [Remotion Agent Skills](https://github.com/remotion-dev/skills) — 官方 AI 编程视频技能规范
- [Edge-TTS](https://github.com/rany2/edge-tts) — 免费高质量微软神经网络语音合成
- [FFmpeg](https://ffmpeg.org/) — 全能音视频处理引擎

## 📄 License

[MIT](LICENSE)
