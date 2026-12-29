# 直接发给 DeepSeek / Claude Code / Codex / Cursor 的万能提示词模板

克隆本仓库并安装依赖后，把下面整段提示词发给任意具备本地文件/终端能力的 AI Coding Agent（例如 DeepSeek Harness、Claude Code、Codex、Cursor、Antigravity），替换最底部的【文章链接或文案】，即可自动复刻同款高质量科普动画视频：

```markdown
请基于当前仓库 `omale-motion` 的工作流与规范，帮我把下面的文案做成一条 1920x1080、30fps 的高质量科技科普动画视频。

### 请先阅读仓库内的规范与范例
1. 先完整阅读 `skill/SKILL.md`，严格遵守 Audio-First 六步流程和视觉安全区规范。
2. 复用 `src/core/` 中的通用组件（`EditorialBackground`、`TopEditorialBar`、`AnimatedGifPlayer`、`MacWindowFrame`、`AnimatedCursor`、`KineticSubtitleBar`、`SceneWrapper`、`THEME`）。
3. 参考完整范例 `projects/gpt-image-2.6/script.json` 与 `src/demos/gpt-image-2.6/` 的目录组织和动画卡点写法（不要删除原有 Demo Composition）。

### 执行要求
1. **提取素材**：如果我提供的是网页/公众号链接，先运行 `python scripts/parse-article.py --url "<URL>" --out-dir "public/projects/<slug>"` 下载文案与配图（GIF 会自动拆成 PNG 序列帧）。
2. **编写脚本并先出音轨**：创建 `projects/<slug>/script.json`（6~8 个分镜，每句 18~28 字，标注 `cue` 和 `highlights`），然后运行 `python scripts/generate-audio.py` 生成 `narration.mp3`、`bgm.mp3`、`sfx/*.wav` 与精确的 `timeline.generated.json`。
3. **定制分镜动效**：在 `src/projects/<slug>/` 下编写独立分镜，所有动画弹入、光标移动、步骤高亮和音效必须绑定 `scene.cues.<name>.localStartFrame`，禁止用千篇一律的纯文字模板应付所有分镜。
4. **先渲静帧做视觉自检**：先运行 `npm run typecheck` 和 `node scripts/render.mjs --id <CompositionId> --mode stills`，检查每个分镜导出的 1080p PNG 截图，确认无文字溢出、无高亮框错位、无字幕遮挡后再渲染正片。
5. **渲染并验收成品**：运行 `node scripts/render.mjs --id <CompositionId> --mode render --output out/<slug>.mp4`，并执行 `python scripts/verify-video.py --input out/<slug>.mp4` 验证编码、音轨响度与抽帧画面。

### 本次要制作的视频素材 / 链接
【在这里粘贴你的公众号链接、文章正文或主题大纲】
```

## 常用 Edge-TTS 中文配音音色参考

修改 `script.json` 中的 `voice` 字段即可切换配音风格：

| `voice` 值 | 性别 | 适用风格 |
|---|---|---|
| `zh-CN-YunxiNeural` | 男声 | 活泼阳光、B站科技科普（默认推荐） |
| `zh-CN-YunyangNeural` | 男声 | 专业沉稳、新闻解说 / 深度分析 |
| `zh-CN-YunjianNeural` | 男声 | 充满激情、爆款快节奏短视频 |
| `zh-CN-XiaoxiaoNeural` | 女声 | 温暖自然、知识分享 / 教程科普 |
| `zh-CN-XiaoyiNeural` | 女声 | 灵动轻快、轻松种草 / 趣味科普 |
