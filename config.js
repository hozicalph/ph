/* SỬA FILE NÀY ĐỂ ĐỔI TÊN, CHỮ, NHẠC VÀ LIÊN KẾT. Xem README.md. */
window.CONFIG = {
  siteTitle: "Noname",                 // Tên tab, góc trên, footer.
  name: "hozzicalph_",                 // Tên chính và tên trong Dynamic Island.
  subtitle: "Phucnguyen",              // Dòng ngay dưới tên.
  avatar: "assets/avatar-anime.jpg",   // Ảnh hồ sơ; Island không hiển thị ảnh.
  backgroundVideo: "your-video.mp4",
  roles: ["Vide coding", "NN", "Rèn luyện bản thân"], // Ba dòng chữ gõ lần lượt dưới avatar.
  typewriter: { enabled: true, typeMs: 90, deleteMs: 42, holdMs: 1400, pauseMs: 280 },
  glass: {
    magnification: 1.095,              // Phóng đại nền 9.5%; giữ chi tiết sắc nét, blur luôn bằng 0.
    refraction: 1                     // Độ cong như nước ở viền, từ 0.25 đến 1.8.
  },
  island: {
    morphMs: 520,                      // Mở/thu đồng bộ kích thước và độ cong, không phồng giữa.
    theme: "glass"                     // "glass" kính trong hoặc "original" kính tối Fusion.
  },
  headings: { social: "SOCIAL", info: "INFO", hobbies: "HOBBIES" },
  info: {
    // Dữ liệu giữ từ folder mẫu; sửa lại thành thông tin của bạn.
    birthday: "2011-01-29",            // Dữ liệu sinh nhật hiện có; tuổi công khai đặt riêng bên dưới.
    displayAge: 14,
    location: "VN",
    occupation: "Student",
    labels: { age: "TUỔI", birthday: "SINH NHẬT", location: "VỊ TRÍ", occupation: "NGHỀ" }
  },
  // Đây vẫn là URL mẫu của folder gốc. Hãy điền link của bạn. url: "" để tắt.
  socials: [
    { icon: "github", name: "GitHub", text: "Kho lưu trữ & dự án", url: "https://github.com/minhnhat2901/minhnhatt" },
    { icon: "facebook", name: "Facebook", text: "Kết nối với mình", url: "https://www.facebook.com/ho.minh.nhat.138056?locale=vi_VN" },
    { icon: "globe", name: "Website", text: "Vòng lặp truy cập web ↻", self: true },
    { icon: "tiktok", name: "TikTok", text: "Một chút ngẫu hứng", url: "https://www.tiktok.com/@_toiyeunang" },
    { icon: "youtube", name: "YouTuber", text: "Khám phá YouTube", url: "https://www.youtube.com/" }
  ],
  hobbies: [
    { icon: "♫", name: "MUSIC", text: "Nghe nhạc mọi lúc" },
    { icon: "✧", name: "GAME", text: "Hack cheat vô tư" },
    { icon: "</>", name: "CODE", text: "Vide coding" },
    { icon: "⌘", name: "AI", text: "NN" },
    { icon: "♡", name: "My Wife", text: "Shin A Young" }
  ],
  music: {
    autoplay: true,
    volume: 0.55,                     // 0 đến 1.
    tracks: [
      { title: "Heroes Tonight", artist: "Janji feat. Johnning", file: "assets/heroes-tonight.mp3", duration: 208, credit: "Music provided by NCS", creditLabel: "NCS ↗", url: "https://ncs.io/ht" },
      // Nhạc nền lưu ngay trong assets; URL chỉ để ghi nguồn, không tải trình phát ngoài.
      { title: "Lightning Moment (DJ尤宏 Remix)", artist: "Hyuk5 Remix", file: "assets/lightning-moment-remix.m4a", duration: 142, credit: "Lightning Moment · DJ尤宏 Remix · Hyuk5 Remix", creditLabel: "Hyuk5 Remix ↗", sourceUrl: "https://www.youtube.com/watch?v=_cTZ5QSCgME" },
      { title: "No Hands × Lightning Moment", artist: "Hyuk5 Remix · Ký Ức Thuở Bạn Đầu", file: "assets/lightning-moment-no-hands.m4a", duration: 306, credit: "No Hands x Lightning Moment x Ký Ức Thuở Bạn Đầu · Hyuk5 Remix", creditLabel: "Hyuk5 Remix ↗", sourceUrl: "https://www.youtube.com/watch?v=9yqhwJ8Pd8w" }
    ]
  }
};
