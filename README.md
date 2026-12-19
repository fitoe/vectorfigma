# VectorFigma

> 🌐 **官网与在线直接使用（Figma UI3）**：https://fitoe.github.io/vectorfigma/
> ⬇️ **Rust 绿色单文件桌面版下载（Windows x86_64，双击即用）**：[vectorfigma-windows-x86_64.exe](https://github.com/fitoe/vectorfigma/releases/download/v0.1.0/vectorfigma-windows-x86_64.exe) · [GitHub Releases](https://github.com/fitoe/vectorfigma/releases/tag/v0.1.0)

Open-source **Figma UI3 clone** built as a thin outer shell on top of the pure-Rust [`vectorfilm-plugin-editor`](https://github.com/fitoe/vectorfilm/tree/main/plugins/vectorfilm-plugin-editor) framework (`figma_core`).

## Full Feature Matrix
- **Figma UI3 Interface**: Floating bottom pill toolbar, nested `Layers` & `Assets` left sidebar, infinite `#1e1e1e` multi-Frame canvas, and `Design` / `Prototype` / `Dev Mode` right inspector.
- **True Auto Layout**: Horizontal & Vertical flex containers with real-time `gap` and `padding` recalculation.
- **Components & Live Instances**: Create Main Components (`❖`) and Instances (`◇`); editing a Main Component propagates fill, corner radius, shadow, and typography to all linked Instances live.
- **Interactive Prototype & Present Mode (`▶`)**: Connect any button/layer to target Frames with visual blue Bezier arrows and click **Present** to run a live clickable mobile/web prototype!
- **Dev Mode (`</>`)**: Instant **CSS (Flexbox)** and **Tailwind CSS** codegen with 1-click copy.
- **Canvas Comments (`C`)**, Multi-Page, Unlimited Undo/Redo, and Export to **SVG / PNG / Figma JSON / VectorFilm Animation**.

## Quick Start
```powershell
cargo run --release
```
