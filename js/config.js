// ============================================================
//  TOÀN BỘ NỘI DUNG THIỆP — chỉ cần sửa file này
// ============================================================
window.WEDDING = {
  // Tiêu đề tab trình duyệt / khi chia sẻ link
  siteTitle: "Huy Ngọc & Ngọc Trâm Wedding",

  groom: {
    name: "Huy Ngọc",
    fullName: "Hoàng Huy Ngọc",
    intro: ""
  },
  bride: {
    name: "Ngọc Trâm",
    fullName: "Lê Ngọc Trâm",
    intro: ""
  },

  // ẢNH: không sửa ở đây. Tải ảnh vào các thư mục assets/photos/cover, groom, bride, album.

  // Chữ trên con dấu sáp. Để trống -> tự lấy chữ cái đầu của tên gọi (VD: "Q&T")
  monogram: "N&T",
  quote: "Một tình yêu được khắc trên tim",

  // Ngày cưới chính — dùng cho đếm ngược & lịch tháng
  mainDate: "2026-12-28T10:30:00+07:00",

  families: [
    {
      side: "Nhà Trai",
      members: ["Ông Hoàng Huy Hiến", "Bà Trịnh Thị Long"],
      address: ""
    },
    {
      side: "Nhà Gái",
      members: ["Ông Lê Đình Thực", "Bà Nguyễn Thị Lợi"],
      address: ""
    }
  ],

  // Tên khách mặc định khi link không có ?to=. Để trống "" -> hiện dòng chấm trống
  defaultGuest: "",
  invitation: "Tới dự buổi tiệc thân mật chung vui cùng gia đình chúng tôi",

  // Lịch lễ & tiệc. "side" phải trùng với families[].side (thứ tự tab theo families).
  // "lunar" để trống -> tự tính ngày âm lịch.
  // "map" để trống -> tự tạo link Google Maps từ "address".
  events: [
    { side: "Nhà Gái", title: "Lễ Nạp Tài",   time: "2026-12-26T08:30", place: "Tư gia nhà gái", address: "Ngọc Quang, Lương Sơn, Thanh Hoá", map: "https://www.google.com/maps/dir/?api=1&destination=19.9504971,105.2816184" },
    { side: "Nhà Gái", title: "Tiệc Nhà Gái", time: "2026-12-27T17:00", place: "Tư gia nhà gái", address: "Ngọc Quang, Lương Sơn, Thanh Hoá", map: "https://www.google.com/maps/dir/?api=1&destination=19.9504971,105.2816184" },
    { side: "Nhà Gái", title: "Lễ Vu Quy",    time: "2026-12-28T10:30", place: "Tư gia nhà trai", address: "Vĩnh Điện, Thiệu Hoá, Thanh Hoá", map: "https://www.google.com/maps/dir/?api=1&destination=19.8988119,105.683275" },
    { side: "Nhà Trai", title: "Lễ Thành Hôn", time: "2026-12-28T10:30", place: "Tư gia nhà trai", address: "Vĩnh Điện, Thiệu Hoá, Thanh Hoá", map: "https://www.google.com/maps/dir/?api=1&destination=19.8988119,105.683275" },
    { side: "Nhà Trai", title: "Tiệc Cưới",    time: "2026-12-28T11:30", place: "Tư gia nhà trai", address: "Vĩnh Điện, Thiệu Hoá, Thanh Hoá", map: "https://www.google.com/maps/dir/?api=1&destination=19.8988119,105.683275" }
  ],

  // Hộp mừng cưới — mã ngân hàng theo VietQR (VCB, TCB, MB, ACB, VPB, BIDV, ICB, ...)
  // Để trống [] -> ẩn mục Hộp mừng cưới. Mẫu 1 tài khoản:
  // { label: "Mừng cưới chú rể", bankId: "VCB", bankName: "Vietcombank", account: "0123456789", holder: "HOANG HUY NGOC" }
  gifts: [
    { label: "Mừng cưới chú rể", bankId: "ACB", bankName: "ACB", account: "16083527", holder: "HOANG HUY NGOC" },
    { label: "Mừng cưới cô dâu", bankId: "TCB", bankName: "Techcombank", account: "19073294837017", holder: "LE NGOC TRAM" }
  ],

  // Đặt file mp3 vào assets/music/ rồi điền đường dẫn. Để trống = ẩn nút nhạc.
  music: "assets/music/song.mp3"
};
