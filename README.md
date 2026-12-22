# Vigo Tu Tiên

Game tu tiên roguelite tiếng Việt, chạy trên trình duyệt điện thoại và máy tính. Chơi đơn hoặc chơi mạng tối đa 6 người.

## Đưa lên Render

1. Vào [dashboard.render.com](https://dashboard.render.com), chọn **New > Blueprint**.
2. Chọn repo này. Render tự đọc `render.yaml` (gói Free, vùng Singapore), bấm **Apply**.
3. Mở địa chỉ `https://<tên>.onrender.com`, vào **Chơi cùng bạn bè**, mở phòng rồi bấm **Mời bạn** để gửi đường dẫn.

Gói Free cho máy chủ ngủ sau 15 phút không có ai, lần mở kế tiếp chờ khoảng một phút. Máy chủ khởi động lại thì phòng đang chơi và bảng kỷ lục leo tháp sẽ mất. Tiến trình tu luyện của mỗi người nằm trong trình duyệt của họ nên không bị ảnh hưởng; có nút sao lưu ra tệp trong Cài đặt.

## Chạy trên máy

```
npm install
npm start          # http://localhost:3000
npm test           # máy tự chơi 12 kiếp + thử phòng nhiều người
npm run build:single   # gói bản chơi đơn thành một tệp HTML trong dist/
```

## Lối chơi

- **Một đời hữu hạn.** 8 đại cảnh giới, mỗi cảnh 3 tầng. Mọi việc đều tốn thọ nguyên.
- **Đột phá** được chọn đạo tâm; hết Hậu kỳ phải qua lôi kiếp, tâm ma hoặc nhân kiếp.
- **Giao chiến thời gian thực**: 16 hình thái công pháp × 10 hệ × 16 đặc tính, 17 loại cộng hưởng, 14 kiểu yêu thú, 12 chiêu trùm ghép lại, 10 loại địa hình.
- **Ngoài chiến trận**: kỳ ngộ, bí cảnh, luyện đan (dược tính đổi mỗi kiếp), dung luyện công pháp, giao tình, chợ, tông môn.
- **Luân hồi**: nâng cấp vĩnh viễn, thân thế mới, và có thể gặp mộ của chính mình ở kiếp trước.
- **Chơi mạng**: Trấn Yêu Tháp (hợp tác) và Luận đạo (đánh nhau).

## Giao diện và độ mượt

Game chơi màn hình ngang. Điện thoại đang dọc hoặc khóa xoay thì giao diện tự xoay 90 độ (`public/js/man.js`), chỉ cần cầm ngang máy. Muốn chơi dọc: Cài đặt > Chiều màn hình.

Trong Cài đặt có mục **Hình ảnh**: *Tự động* đo nhịp khung hình và tự giảm độ nét, số hạt, quầng sáng khi máy không theo kịp; *Nhẹ* dành cho máy yếu. Hiệu ứng menu chỉ dùng `transform` và `opacity`. Tranh phong cảnh và biểu tượng vẽ bằng mã trong `public/js/art.js`, không có tệp ảnh.

## Chống lặp

`Seen` trong `rng.js` giữ dấu vân tay của mọi thứ đã sinh ra và lưu qua các kiếp. Công pháp, pháp bảo, trùm, trận địa, thiên kiếp, số phận và kỳ ngộ đã gặp sẽ bị loại khi sinh cái mới. Kỳ ngộ viết tay chỉ hiện một lần, sau đó tiếp tục bằng các tổ hợp nhân vật × tình huống × biến số.

Muốn thêm kỳ ngộ: thêm một dòng `E(...)` trong `public/js/events.js`, cú pháp ghi ở đầu tệp.

## Cấu trúc

| Tệp | Việc |
| --- | --- |
| `server.js` | Phát tệp tĩnh, phòng chơi WebSocket, chạy trận phía máy chủ |
| `public/js/sim.js` | Mô phỏng trận đấu, dùng chung cho trình duyệt và máy chủ |
| `public/js/gen.js`, `data.js`, `events.js` | Bộ sinh nội dung và kho dữ liệu |
| `public/js/life.js` | Luật của một kiếp |
| `public/js/game.js`, `online.js`, `battle.js`, `render.js` | Giao diện, chơi mạng, điều khiển, hình vẽ |

Phông chữ Phudu và Be Vietnam Pro dùng giấy phép SIL Open Font License 1.1.
