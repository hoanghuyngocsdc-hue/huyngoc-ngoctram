"""Quét ảnh trong assets/photos/{cover,groom,bride,album}, nén lại và ghi danh sách vào js/photos.js.

Netlify tự chạy file này mỗi lần cập nhật (xem netlify.toml). Chạy tay: python build_photos.py
Có Pillow thì ảnh được xoay đúng chiều và nén nhỏ; không có thì dùng ảnh gốc.
"""
import json
import os
import re
import shutil
from urllib.parse import quote

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "assets", "photos")
OUT = os.path.join(ROOT, "assets", "photos-web")
EXTS = (".jpg", ".jpeg", ".png", ".webp")
MAX_SIZE = {"cover": 1600, "groom": 900, "bride": 900, "album": 1600}

try:
    from PIL import Image, ImageOps
except ImportError:
    Image = None


def natural_key(name):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", name)]


def list_images(folder):
    path = os.path.join(SRC, folder)
    if not os.path.isdir(path):
        return []
    names = [n for n in os.listdir(path) if n.lower().endswith(EXTS) and not n.startswith(".")]
    return sorted(names, key=natural_key)


def publish(folder, name):
    src = os.path.join(SRC, folder, name)
    if Image is None:
        return f"assets/photos/{folder}/{quote(name)}"
    out_dir = os.path.join(OUT, folder)
    os.makedirs(out_dir, exist_ok=True)
    out_name = os.path.splitext(name)[0] + ".jpg"
    dst = os.path.join(out_dir, out_name)
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            size = MAX_SIZE[folder]
            im.thumbnail((size, size))
            im.save(dst, "JPEG", quality=82, optimize=True, progressive=True)
    return f"assets/photos-web/{folder}/{quote(out_name)}"


def build_share_image(cover_src):
    """Ảnh xem trước khi gửi link (Zalo/Facebook): 1200x630, cắt sát phần trên ảnh bìa (mặt + vai)."""
    if Image is None or not cover_src:
        return
    W, H = 1200, 630
    with Image.open(cover_src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        # ảnh dọc: lấy đoạn gần đầu ảnh (nơi thường có khuôn mặt); ảnh ngang: lấy giữa
        top = 0.18 if im.height > im.width else 0.5
        out = ImageOps.fit(im, (W, H), method=Image.LANCZOS, centering=(0.5, top))
    os.makedirs(OUT, exist_ok=True)
    out.save(os.path.join(OUT, "share.jpg"), "JPEG", quality=85, optimize=True, progressive=True)


def main():
    photos = {}
    for folder in ("cover", "groom", "bride"):
        names = list_images(folder)
        photos[folder] = publish(folder, names[0]) if names else None
    photos["album"] = [publish("album", n) for n in list_images("album")]

    music_dir = os.path.join(ROOT, "assets", "music")
    songs = sorted(n for n in os.listdir(music_dir) if n.lower().endswith((".mp3", ".m4a"))) if os.path.isdir(music_dir) else []
    photos["music"] = f"assets/music/{quote(songs[0])}" if songs else None

    covers = list_images("cover")
    build_share_image(os.path.join(SRC, "cover", covers[0]) if covers else None)

    if Image is not None and os.path.isdir(OUT):
        used = {p.split("assets/photos-web/", 1)[1] for p in photos["album"] + [photos[k] for k in ("cover", "groom", "bride")] if p and "photos-web" in p}
        for folder in os.listdir(OUT):
            if not os.path.isdir(os.path.join(OUT, folder)):
                continue
            for f in os.listdir(os.path.join(OUT, folder)):
                if f"{folder}/{quote(f)}" not in used:
                    os.remove(os.path.join(OUT, folder, f))

    with open(os.path.join(ROOT, "js", "photos.js"), "w", encoding="utf-8") as fh:
        fh.write("// Tự tạo bởi build_photos.py, không sửa tay.\n")
        fh.write("window.PHOTOS = " + json.dumps(photos, ensure_ascii=False, indent=2) + ";\n")

    mode = "optimized" if Image is not None else "original (Pillow not installed)"
    print(f"Photos [{mode}]: cover={'yes' if photos['cover'] else 'no'}, "
          f"groom={'yes' if photos['groom'] else 'no'}, bride={'yes' if photos['bride'] else 'no'}, "
          f"album={len(photos['album'])}", flush=True)


if __name__ == "__main__":
    main()
