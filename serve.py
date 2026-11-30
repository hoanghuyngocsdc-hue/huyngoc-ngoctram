"""Server xem thử, tắt cache để sửa file xong chỉ cần tải lại trang. Chạy: python serve.py"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    try:
        import build_photos
        build_photos.main()
    except Exception as exc:  # thiếu ảnh/Pillow không nên chặn việc xem thử
        print("build_photos error:", exc, flush=True)
    print("Preview: http://localhost:5577", flush=True)
    ThreadingHTTPServer(("", 5577), NoCacheHandler).serve_forever()
