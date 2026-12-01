# NN — Liquid Glass trong suốt

Bản hoàn chỉnh nằm trọn trong thư mục này. HTML/CSS/JavaScript thuần, không cần build hoặc cài thư viện. Ảnh, font, video nền và ba bài nhạc đều là file local.

## Mở trang

- Mở `index.html` để dùng trực tiếp; hoặc
- Chạy `MO-TRANG.cmd` trên Windows. Máy cần có Node.js; sau đó mở địa chỉ máy chủ được in trong cửa sổ.
- Cách chạy bằng PowerShell: `node preview.cjs`, rồi mở `http://127.0.0.1:4174`.
- Nếu cổng bận: `$env:PORT = "4188"; node preview.cjs`.

## Những phần đã hoàn thiện

- Mặt kính Liquid không phủ màu, không dùng blur. Thấu kính phóng đại nền khoảng 9,5%; Dynamic Island khoảng 11%. Khúc xạ mạnh hơn ở sát viền bo, phần giữa giữ rõ chi tiết như nhìn qua nước.
- Mỗi bề mặt có bản đồ khúc xạ riêng theo kích thước và góc bo thực tế. Sửa cả biên độ displacement bị giới hạn dưới một pixel lẫn hệ tọa độ SVG không khớp với khung kính.
- Chỉ nền bị uốn; chữ, nút và ảnh hồ sơ trên mặt kính vẫn sắc nét. Viền trắng trung tính, không có picker màu, quầng màu hoặc highlight chạy vòng.
- Dynamic Island thu gọn 184 × 34 px, mở 296 × 208 px; chiều rộng, chiều cao và bo góc chuyển cùng một easing không vượt đích. Nhấn lại trong lúc chuyển vẫn đảo chiều được.
- Bấm “Chọn nhạc”: khối kính thứ hai xuất hiện từ gần đáy Island rồi tách xuống; danh sách hiện lần lượt. Chọn bài sẽ thu danh sách. Màn hình ngang thấp chuyển danh sách sang bên cạnh; màn hình thấp/hẹp vẫn cuộn được.
- Liquid là kính trong. Fusion giữ phần đầu tối của Island nguyên bản và chuyển dần xuống thân kính trong, vẫn không blur.
- Không rung hay nảy khi chạm. Giữ rồi kéo để kính đi theo lực kéo có giới hạn; thả ra sẽ trở về vị trí neo. Rê chuột không tự di chuyển khung. Trên điện thoại kéo ngang ở thẻ, hoặc kéo mọi hướng tại thanh đầu Island/đầu danh sách; vuốt dọc thẻ để cuộn trang.
- Island không còn ảnh/video. Nhạc dùng một phần tử audio, tiếp tục chạy khi thu Island. Video duy nhất là nền toàn trang.
- Chỉ có ba bài: Heroes Tonight; Lightning Moment (DJ尤宏 Remix); No Hands × Lightning Moment. Có phát/tạm dừng, tua, trước/sau, tự chuyển bài và điều khiển media của hệ điều hành.
- Bàn phím: Enter/Space để bấm; phím xuống để mở danh sách và chọn bài; Home/End lên đầu/cuối; Escape đóng danh sách rồi thu Island. Có hỗ trợ giảm chuyển động.

## Tùy chỉnh

Sửa `config.js` để đổi hồ sơ, liên kết, video nền và nhạc.

```js
glass: {
  magnification: 1.095, // 1.02 đến 1.18: 1.095 tương đương phóng đại 9,5%.
  refraction: 1        // 0.25 đến 1.8: độ uốn ở viền nước.
}
```

Không có tùy chọn blur: Liquid luôn không làm mờ. Mỗi khối tự cập nhật thấu kính khi mở/thu hoặc đổi kích thước màn hình; không dựng lại bản đồ khi đứng yên. Giữ nguyên toàn bộ folder khi chuyển sang máy khác hoặc đưa lên hosting.

## Các file

- `index.html`: cấu trúc trang, Island, danh sách nhạc.
- `style.css`: bố cục, responsive, chuyển trạng thái Island và danh sách.
- `glass.css`: chất liệu kính trong, viền bo, Fusion và tương tác kéo.
- `glass-lens.js`: dựng bản đồ phóng đại/khúc xạ SVG cho từng khối.
- `script.js`: hồ sơ, đồng hồ, chữ gõ, trạng thái giao diện và thao tác kéo.
- `music.js`: phát audio và điều khiển nhạc.
- `config.js`: thông tin và cài đặt có thể sửa.
- `preview.cjs`, `MO-TRANG.cmd`: máy chủ chạy thử hỗ trợ tua audio/video.
- `your-video.mp4`: video nền đã có trong bản gốc.
- `assets/`: ảnh hồ sơ, ba bài nhạc, font Quicksand và giấy phép font.

## Trình duyệt và âm thanh

Hiệu ứng khúc xạ thực được kiểm tra trên Chromium. Trình duyệt cần hỗ trợ SVG trong backdrop-filter để uốn nội dung thật phía sau; nơi không hỗ trợ cú pháp này, trang giữ kính trong và viền, không tự chuyển sang kính mờ. Không khẳng định mọi trình duyệt đều dựng khúc xạ giống nhau.

Trình duyệt có thể chặn tự phát âm thanh. Chạm trang hoặc bấm nút phát một lần. Nhạc và nền đã nằm trong folder, không tải player YouTube/TikTok hoặc font từ bên ngoài.

Heroes Tonight — Janji feat. Johnning; nguồn ghi nhận NCS: https://ncs.io/ht.
Lightning Moment Remix và bản No Hands × Lightning Moment giữ audio có sẵn từ bản dự án gốc; thông tin nguồn nằm trong `config.js`.
