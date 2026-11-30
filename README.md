# Thiệp cưới online

Trang thiệp cưới tĩnh gồm HTML, CSS và JavaScript. Thiệp được lưu trên GitHub; Netlify tự cập nhật thiệp mỗi khi GitHub có thay đổi.

## Cách tuỳ chỉnh

1. **Nội dung:** sửa file `js/config.js`, gồm tên cô dâu chú rể, gia đình hai bên, lịch lễ, tài khoản mừng cưới và nhạc nền.
2. **Ảnh:** tải ảnh vào đúng thư mục, **tên file đặt tuỳ ý**, đuôi `.jpg`, `.jpeg`, `.png` hoặc `.webp`:
   - `assets/photos/cover/`: ảnh bìa (chỉ để 1 ảnh)
   - `assets/photos/groom/`: ảnh chú rể (1 ảnh)
   - `assets/photos/bride/`: ảnh cô dâu (1 ảnh)
   - `assets/photos/album/`: album, bao nhiêu ảnh cũng được, sắp xếp theo tên file

   Mỗi lần cập nhật, `build_photos.py` tự xoay ảnh đúng chiều, nén nhỏ và ghi danh sách vào `js/photos.js`. Thư mục nào chưa có ảnh thì thiệp dùng ảnh giữ chỗ.
3. **Nhạc:** chép file `song.mp3` vào `assets/music/`. Nếu không có file nhạc, nút nhạc sẽ tự ẩn.
4. **Màu sắc:** sửa các biến trong khối `:root` ở đầu file `css/style.css`.

Ngày âm lịch được tính tự động. Nếu muốn ghi khác, điền vào trường `lunar` của từng sự kiện.

## Sửa ảnh trên điện thoại

1. Mở repo trên github.com (đăng nhập), vào `assets/photos/` rồi chọn thư mục cần sửa.
2. Đổi ảnh: bấm vào ảnh cũ, chọn **⋯** rồi **Delete file**, sau đó bấm **Commit changes**.
3. Thêm ảnh: bấm **Add file**, chọn **Upload files**, chọn ảnh từ thư viện, rồi bấm **Commit changes**.
4. Khoảng 1–2 phút sau, Netlify tự cập nhật thiệp.

## Link mời riêng từng khách

- `index.html?to=C%20Trâm%20%2B%20Chồng&side=gai` sẽ hiện tên khách và chọn sẵn tab lịch Nhà Gái.
- Trang `tao-link.html` tạo link hàng loạt theo danh sách khách. Trang này tự mã hoá các ký tự đặc biệt như dấu `+`.

## Chạy thử

```powershell
python serve.py
```

Sau đó mở http://localhost:5577. Lệnh này quét ảnh trước (cần `pip install Pillow` để nén ảnh), rồi chạy server tắt cache, nên sửa file xong chỉ cần tải lại trang.

## Đưa lên mạng

Repo GitHub được nối với Netlify; `netlify.toml` khai báo lệnh build `python build_photos.py`. Mỗi lần commit lên nhánh `main`, Netlify tự build và cập nhật thiệp.

## Lưu ý

Sổ lời chúc và phần xác nhận tham dự (RSVP) hiện chỉ lưu bằng `localStorage`, tức là chỉ nằm trên máy của người gửi. Muốn cô dâu chú rể xem được lời chúc và danh sách khách thì cần nối vào Google Sheets hoặc Firebase.
