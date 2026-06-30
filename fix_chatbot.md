# Nâng cấp Chatbot KTX – Trả lời sát ngữ cảnh

Chatbot hiện tại dùng keyword matching đơn giản, trả lời cứng theo intent toàn cục,
không nhận diện được thực thể (tòa nào, phòng số mấy, tháng nào...) và tất cả API
đều yêu cầu JWT nên chatbot không thể truy vấn dữ liệu thực.

## Vấn đề hiện tại

| Câu hỏi người dùng | Kết quả hiện tại | Kỳ vọng |
|---|---|---|
| "Tòa B10 có bao nhiêu phòng?" | Trả lời chung: 400 phòng | Số phòng thực tế của B10 |
| "Tiền điện phòng 101 tháng 10?" | Không hiểu | Hiển thị chỉ số điện nước cụ thể |
| "Phòng 101 tòa B1 còn chỗ không?" | Hiện toàn bộ phòng trống | Thông tin cụ thể phòng 101-B1 |
| "B6 có bao nhiêu phòng trống?" | Không nhận diện | Đếm phòng trống theo tòa |

## Giải pháp

### Hướng tiếp cận: Entity Extraction + Public API Endpoints

Nâng cấp theo **2 tầng**:
1. **Backend** – Thêm các public API endpoint (không cần token) phục vụ chatbot
2. **Frontend** – Viết lại `detectIntent` thành `extractEntities` + intent-aware response

---

## Proposed Changes

### Backend – Thêm Public Chatbot API

#### [MODIFY] [room.routes.js](file:///home/ubuntu/ktx-final/be/src/routes/room.routes.js)

Thêm các route **không cần auth** phục vụ chatbot:
- `GET /rooms/public` – Danh sách phòng (lọc theo building_name, status, room_number)
- `GET /rooms/public/buildings` – Danh sách tòa nhà kèm thống kê phòng
- `GET /rooms/public/:building_name/stats` – Thống kê phòng theo tên tòa (B6, B9, B10...)

#### [MODIFY] [room.controller.js](file:///home/ubuntu/ktx-final/be/src/controllers/room.controller.js)

Thêm controller cho public endpoints, join với bảng `buildings` theo tên tòa.

#### [MODIFY] [period.routes.js](file:///home/ubuntu/ktx-final/be/src/routes/period.routes.js)

Thêm `GET /periods/public/active` – không cần token, trả về kỳ đăng ký hiện tại.

---

### Frontend – Nâng cấp NLP Engine trong Chatbot

#### [MODIFY] [KTXChatbot.jsx](file:///home/ubuntu/ktx-final/fe/src/components/KTXChatbot.jsx)

**Thay thế toàn bộ `detectIntent` bằng `parseQuery`** – trả về object:

```js
{
  intent: 'rooms_count' | 'available_rooms' | 'room_price' | 'utilities' | ...,
  entities: {
    building: 'B6' | 'B9' | 'B10' | 'B1' | 'B2' | null,
    roomNumber: '101' | '201' | null,
    month: 10 | null,
    year: 2025 | null,
  }
}
```

**Cập nhật `generateResponse`** – dùng entities để gọi API đúng endpoint:

| Intent + Entity | Hành động |
|---|---|
| `rooms_count` + `building: B10` | Gọi `/rooms/public?building=B10` → đếm |
| `available_rooms` + `building: B6` | Lọc phòng trống theo tòa B6 |
| `room_price` + `building: B9` | Giá cụ thể của B9 |
| `rooms_count` (không có building) | Tổng số phòng toàn KTX |
| `utilities` + `roomNumber: 101` | Thông báo cần đăng nhập để xem |
| `building_info` + `building: B10` | Chi tiết tòa B10 |

**Cải thiện nhận diện thực thể:**
- Tòa nhà: regex `/\b(b[0-9]+)\b/i` → bắt được B1, B2, B4, B5, B6, B10...
- Số phòng: `/(?:phòng|p\.?)\s*(\d{2,3})/i` → bắt được "phòng 101", "P.204"
- Tháng: `/tháng\s*(\d{1,2})|t(\d{1,2})\b/i` → bắt tháng
- Năm: `/năm\s*(20\d\d)/i`

---

## Verification Plan

### Manual Testing
Sau khi triển khai, test các câu sau:
- ✅ "Tòa B10 có bao nhiêu phòng?"
- ✅ "B6 còn phòng trống không?"
- ✅ "Giá phòng tòa B9 bao nhiêu?"
- ✅ "Phòng 101 còn chỗ không?"
- ✅ "Tiền điện nước phòng 201 tháng 10"
- ✅ "Tòa B2 có bao nhiêu phòng trống?"
- ✅ "Tòa B1 có mấy phòng?"

### Automated
- Chạy lại `npm run dev` BE + FE và kiểm tra qua browser

## Open Questions

> [!IMPORTANT]
> Hiện tất cả API `/rooms` đều yêu cầu đăng nhập. Có muốn thêm **public endpoints** (không cần token) cho chatbot không, hay chỉ cải thiện phần NLP frontend với dữ liệu tĩnh?
>
> **Khuyến nghị**: Thêm public endpoints để chatbot trả lời được dữ liệu thực tế (số phòng trống thực, giá thực từ DB). Nếu không muốn mở public API thì chatbot chỉ có thể trả lời dựa trên dữ liệu hardcode.

> [!NOTE]
> Tiền điện nước cụ thể từng phòng là dữ liệu nhạy cảm – sẽ yêu cầu đăng nhập, chatbot sẽ hướng dẫn sinh viên đăng nhập để xem chi tiết.
