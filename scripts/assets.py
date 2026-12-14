# Regenerates the placeholder artwork and app icons (already included in public/).
import pathlib, sys
from PIL import Image, ImageDraw, ImageFont

root = pathlib.Path(__file__).resolve().parent.parent / "public"
groups = {"food": (9, "🍽️", "#e8590c", "#c46a3d"), "movie": (5, "🎬", "#182b36", "#111133"),
          "event": (6, "🎭", "#182b36", "#c46a3d"), "workshop": (5, "📚", "#0b7285", "#2b8a3e"),
          "class": (6, "💃", "#e67700", "#182b36")}

def svg(emoji, a, b, seed):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">'
            f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs>'
            f'<rect width="640" height="400" fill="url(#g)"/>'
            f'<circle cx="{90 + seed * 83 % 500}" cy="{60 + seed * 47 % 280}" r="{90 + seed * 13 % 70}" fill="#fff" opacity=".12"/>'
            f'<circle cx="{560 - seed * 61 % 470}" cy="{340 - seed * 29 % 260}" r="{50 + seed * 17 % 60}" fill="#fff" opacity=".1"/>'
            f'<text x="320" y="250" font-size="140" text-anchor="middle">{emoji}</text></svg>')

for kind, (count, emoji, a, b) in groups.items():
    for i in range(1, count + 1):
        (root / "img" / f"{kind}-{i}.svg").write_text(svg(emoji, a, b, i), encoding="utf-8")
(root / "img" / "live-event.svg").write_text(svg("✨", "#c46a3d", "#182b36", 3), encoding="utf-8")

for size in (192, 512):
    im = Image.new("RGB", (size, size), "#c46a3d")
    d = ImageDraw.Draw(im)
    s = size / 100
    d.line([(26*s, 72*s), (26*s, 30*s), (50*s, 55*s), (74*s, 30*s), (74*s, 72*s)], fill="white", width=int(9*s), joint="curve")
    im.save(root / "icons" / f"icon-{size}.png")
