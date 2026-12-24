---
name: claude-drawing
description: Draw pictures with Python code (no image generator) in 80+ art styles - ink wash, watercolour, paper cut, oil, ukiyo-e, pixel art, clay, chalkboard, line art, news collage - and export stage-by-stage snapshots for "drawing itself" animations. Use for a hand-drawn illustration, background or drawn-on animation made by code.
---

# Claude Drawing (cloveric/claude-drawing-skill, MIT)

The upstream guide is `references/full-guide.md` (Chinese, about 740 KB). Never read it whole: it would fill the context.

1. List the styles: `sed -n '/^## 画风与范例/,/^## 一/p' references/full-guide.md | cut -c1-160`.
2. Read the workflow: `sed -n '/^## 一、/,/^## 二、/p' references/full-guide.md | cut -c1-1500`.
3. For the chosen style, open its `lib/<style>.py` docstring and its example in `examples/`, then
   `grep -n '<ClassName>' references/full-guide.md | cut -c1-300` for its API and known faults.
4. For animation, read the section that starts at `## 四、做成动画`, in parts.

Needs Python with numpy and Pillow. Rendered sample pictures are not bundled; they are in the upstream repository.
