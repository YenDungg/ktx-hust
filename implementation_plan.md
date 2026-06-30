# Kế Hoạch Triển Khai Tính Năng Mới - Hệ Thống KTX

## Tổng Quan

Bổ sung 3 nhóm tính năng mới vào hệ thống KTX:

| # | Nhóm | Mô tả |
|---|------|-------|
| A | Thẻ nội trú | Sinh viên xin cấp lại thẻ; admin duyệt và nhập phí; sinh viên thanh toán thì hệ thống tự phát hành thẻ mới |
| B | Quản lý gửi xe | Sinh viên đăng ký xe; admin duyệt; sinh viên thanh toán phí thì vé xe mới có hiệu lực; admin ghi nhận lịch sử ra/vào |
| C | Siêu thị KTX | Sàn giao dịch nội bộ: đăng bán/tặng đồ cũ, sinh viên quan tâm, người bán xác nhận, admin kiểm duyệt |

Tính năng bản đồ tiện ích và kiểm soát ra/vào FaceID không thuộc phạm vi phase này.

## Quyết Định Đã Chốt

| # | Nội dung | Quyết định |
|---|----------|------------|
| Q1 | Phí cấp lại thẻ | Admin tự nhập mức phí khi duyệt yêu cầu |
| Q2 | Thời điểm phát hành thẻ | Nếu có phí, chỉ phát hành thẻ mới sau khi sinh viên thanh toán bill `card_fee` |
| Q3 | Phí gửi xe | 50.000 VND/tháng, áp dụng cho mọi loại xe |
| Q4 | Thời điểm kích hoạt vé xe | Admin duyệt tạo bill `parking`; sinh viên thanh toán xong vé mới chuyển `active` |
| Q5 | Ảnh siêu thị | Upload file thật, lưu mảng base64 trong DB |
| Q6 | Sidebar | Thẻ nội trú và Gửi xe là 2 menu riêng |

## Database Và Backend

### Thẻ Nội Trú

- Bảng `student_cards` lưu lịch sử thẻ, không đặt `UNIQUE(student_id)` vì một sinh viên có thể có nhiều thẻ cũ.
- Chỉ cho tối đa 1 thẻ `active` cho mỗi sinh viên bằng unique index có điều kiện.
- Bảng `card_requests` dùng `fee_amount` và `bill_id`; không dùng `request_type` hoặc `fee_required`.
- Flow:
  1. Sinh viên có thẻ `active` gửi yêu cầu cấp lại.
  2. Admin duyệt và nhập `fee_amount`.
  3. Hệ thống khóa thẻ cũ.
  4. Nếu `fee_amount = 0`, tạo thẻ mới ngay và chuyển thẻ cũ sang `replaced`.
  5. Nếu `fee_amount > 0`, tạo bill `card_fee`; khi bill được thanh toán, hệ thống tự tạo thẻ mới và chuyển thẻ cũ sang `replaced`.

### Gửi Xe

- Bảng `parking_registrations.status` gồm: `pending`, `pending_payment`, `active`, `expired`, `rejected`, `cancelled`.
- Flow đăng ký:
  1. Sinh viên gửi đăng ký xe.
  2. Admin duyệt, chọn số tháng và tạo bill `parking`.
  3. Đăng ký chuyển sang `pending_payment`.
  4. Sinh viên thanh toán bill thì vé chuyển `active`, set `valid_from` và `valid_until`.
- Flow gia hạn:
  1. Sinh viên có vé `active` bấm gia hạn.
  2. Hệ thống tạo bill `parking` mới nhưng chưa cộng hạn.
  3. Sau khi bill được thanh toán, hệ thống cộng thêm số tháng tương ứng vào `valid_until`.
- Admin có API và UI ghi nhận `parking_logs` với action `enter`/`exit`.

### Siêu Thị KTX

- Bảng `marketplace_items.images` lưu JSON array base64.
- Sinh viên dùng một trang `Marketplace.jsx` để browse, đăng bài, xem bài của mình, xem người quan tâm và xác nhận bán.
- Admin dùng `GET /api/marketplace/admin` để xem/duyệt/từ chối/ẩn bài.
- Chỉ bài `approved` hiển thị ở marketplace public.

### API Chính

| Nhóm | Endpoint |
|------|----------|
| Cards | `GET /api/cards/my`, `GET /api/cards/my/requests`, `POST /api/cards/request`, `GET /api/cards/requests`, `PUT /api/cards/requests/:id/approve`, `PUT /api/cards/requests/:id/reject` |
| Parking | `GET /api/parking/my`, `POST /api/parking/register`, `PUT /api/parking/:id/extend`, `DELETE /api/parking/:id`, `GET /api/parking`, `PUT /api/parking/:id/approve`, `PUT /api/parking/:id/reject`, `GET /api/parking/logs`, `POST /api/parking/:id/log` |
| Marketplace | `GET /api/marketplace`, `GET /api/marketplace/my`, `POST /api/marketplace`, `PUT /api/marketplace/:id`, `DELETE /api/marketplace/:id`, `POST /api/marketplace/:id/interest`, `GET /api/marketplace/:id/interests`, `PUT /api/marketplace/:id/confirm-sale`, `GET /api/marketplace/admin`, `PUT /api/marketplace/:id/approve`, `PUT /api/marketplace/:id/reject`, `PUT /api/marketplace/:id/hide` |

## Frontend

- Student:
  - `MyCard.jsx`: xem thẻ, gửi yêu cầu cấp lại, xem lịch sử request, thanh toán bill `card_fee`.
  - `Parking.jsx`: đăng ký/gia hạn/hủy gửi xe, thanh toán bill `parking`, chỉ hiển thị vé active sau khi thanh toán.
  - `Marketplace.jsx`: browse bài approved, đăng bài, quản lý bài của mình, xem người quan tâm, xác nhận bán.
- Admin:
  - `Cards.jsx`: xem request cấp lại thẻ, duyệt kèm phí, từ chối. Không có nút cấp thẻ thủ công vì thanh toán xong hệ thống tự phát hành.
  - `Parking.jsx`: duyệt/từ chối đăng ký, xem trạng thái chờ thanh toán, ghi nhận lịch sử ra/vào.
  - `Marketplace.jsx`: dùng endpoint admin để kiểm duyệt bài.
- Layout:
  - Logo sidebar về đúng dashboard theo role.
  - Logout xóa token/user/role.
  - Admin không bị điều hướng sang `/student/profile`.

## Verification Plan

1. Chạy backend seed với DB mới: `cd be && npm run seed`.
2. Chạy syntax check cho service/controller mới bằng `node --check`.
3. Chạy FE lint: `cd fe && npm run lint`.
4. Chạy FE build: `cd fe && npm run build`.
5. Smoke test:
   - Card: request -> admin approve fee -> bill unpaid -> pay -> card mới active, card cũ replaced.
   - Parking: register -> admin approve -> pending_payment -> pay -> active -> log enter/exit.
   - Parking extend: active -> extend -> bill unpaid -> pay -> valid_until tăng sau thanh toán.
   - Marketplace: create -> admin approve/reject -> buyer interest -> seller confirm sale.
   - Regression: room bill payment vẫn chuyển contract `pending_payment` sang `active`.
