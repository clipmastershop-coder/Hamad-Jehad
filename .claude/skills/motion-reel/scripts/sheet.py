import sys
from pathlib import Path

from PIL import Image, ImageDraw

output = Path(sys.argv[1])
stills = Path(sys.argv[2] if len(sys.argv) > 2 else "out/stills")
frames = sorted(stills.glob("f*.png"))
if not frames:
    sys.exit(f"no stills in {stills}")

width, height = Image.open(frames[0]).size
portrait = height > width
cols = 6 if portrait else 4
thumb_w = 300 if portrait else 480
thumb = (thumb_w, round(thumb_w * height / width))
label = 24
rows_per_page = 4 if portrait else 7
per_page = cols * rows_per_page
pages = [frames[i:i + per_page] for i in range(0, len(frames), per_page)]

output.parent.mkdir(parents=True, exist_ok=True)
for number, page in enumerate(pages, start=1):
    rows = (len(page) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * thumb[0], rows * (thumb[1] + label)), (40, 40, 40))
    draw = ImageDraw.Draw(sheet)
    for i, frame in enumerate(page):
        x, y = (i % cols) * thumb[0], (i // cols) * (thumb[1] + label)
        sheet.paste(Image.open(frame).convert("RGB").resize(thumb, Image.LANCZOS), (x, y + label))
        draw.text((x + 6, y + 5), frame.stem, fill=(255, 220, 90))
    target = output if len(pages) == 1 else output.with_name(f"{output.stem}-{number}{output.suffix}")
    sheet.save(target)
    print(f"{target} {sheet.size[0]}x{sheet.size[1]} ({len(page)} frames)")
