# Tài liệu Bàn giao và Cấu trúc Mã nguồn

Tài liệu này dành cho người mới nhận dự án, kể cả khi chưa từng đọc mã nguồn. Mục tiêu là trả lời được ba câu hỏi: hệ thống làm gì, một yêu cầu đi qua các lớp như thế nào, và mỗi file cần xem để giải thích hoặc sửa một chức năng.

Tài liệu nghiệp vụ chi tiết là [Logic.md](Logic.md). README ở thư mục gốc hướng dẫn cài và chạy ứng dụng.

## 1. Tóm tắt để thuyết trình

Đây là hệ thống quản lý ký túc xá với hai vai trò:

- **Sinh viên** đăng ký chỗ ở, theo dõi hợp đồng, thanh toán, báo sự cố, nhận/hoàn trả vật tư, dùng thẻ nội trú, gửi xe, chợ nội bộ và chat.
- **Quản lý KTX** quản lý dữ liệu nền (tòa, phòng, sinh viên, vật tư), mở đợt đăng ký, xét duyệt yêu cầu và vận hành các dịch vụ.

Khi trình bày, có thể đi theo câu chuyện sau:

1. Quản lý tạo phòng và mở kỳ đăng ký.
2. Sinh viên chọn phòng phù hợp giới tính trong kỳ đang mở và gửi đơn.
3. Quản lý duyệt đơn; hệ thống giữ chỗ và tạo hợp đồng chờ thanh toán.
4. Sinh viên thanh toán để hợp đồng trở thành hiệu lực, sau đó có thể nhận giường/tủ mang mã riêng.
5. Trong thời gian ở, sinh viên dùng hóa đơn, báo sự cố, thẻ, gửi xe, chợ và chat.
6. Khi chuyển hoặc trả phòng, hệ thống kiểm tra công nợ và vật tư cá nhân trước khi duyệt.

## 2. Kiến trúc và luồng dữ liệu

```text
Browser
  -> React pages/components
  -> fe/src/api.js
  -> HTTP /api + JWT
  -> Express route
  -> controller
  -> service
  -> sql.js wrapper
  -> be/data/ktx.db
```

### Quy tắc đọc mã

- **Route** định nghĩa URL, HTTP method và middleware quyền.
- **Controller** lấy dữ liệu từ request, gọi service và trả JSON `{ success, data, message }`.
- **Service** chứa truy vấn SQL, validation và transaction; đây là nơi đặt luật nghiệp vụ.
- **Database wrapper** biến `sql.js` thành API gần giống `better-sqlite3` với `prepare().get/all/run()` và tự lưu file database.
- **Frontend page** hiển thị UI và gọi `api.js`; không viết URL backend rải rác trong từng page.

### Xác thực và phân quyền

1. `auth.service.js` xác thực tài khoản, tạo JWT và trả về người dùng.
2. `fe/src/api.js` lưu `token`, `user`, `role` vào `localStorage`.
3. Mỗi API protected gửi header `Authorization: Bearer <token>`.
4. `auth.middleware.js` xác thực JWT; `requireManager` và `requireStudent` kiểm soát quyền API.
5. `ProtectedRoute.jsx` chặn URL frontend. Backend gọi vai trò quản lý là `manager`; frontend lưu nhóm này thành `admin` để dùng các route `/admin/*`.

### Chat

- REST chat đi qua `chat.routes.js` và `chat.service.js`.
- `server.js` cũng khởi động Socket.io, xác thực token lúc kết nối và xử lý hai event `join_channel`, `send_message`.
- Frontend hiện dùng `ChatPanel.jsx` gọi REST API và polling tin nhắn; Socket.io đã sẵn sàng ở backend để nâng cấp realtime khi cần.

## 3. Cấu trúc thư mục

```text
ktx-final/
├── README.md                     # Cài đặt, tech stack, vận hành
├── Docs/
│   ├── Logic.md                  # Yêu cầu/luồng nghiệp vụ gốc
│   └── ProjectStructure.md       # Tài liệu này
├── be/                           # Express API, Socket.io, SQLite
│   ├── server.js
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── config/
│       ├── controllers/
│       ├── database/
│       ├── middlewares/
│       ├── routes/
│       └── services/
└── fe/                           # React/Vite client
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api.js
        ├── components/
        ├── layout/
        ├── pages/
        └── routes/
```

Các file `HANDOVER.md`, `implementation_plan.md` và `fix_chatbot.md` ở root là tài liệu lịch sử/phục vụ phát triển. Với trạng thái hiện tại, ưu tiên README và tài liệu này.

## 4. Dữ liệu và luật nghiệp vụ quan trọng

### Nhóm bảng database

| Nhóm | Bảng | Ý nghĩa |
| --- | --- | --- |
| Tài khoản | `users`, `students`, `managers`, `relatives` | Hồ sơ đăng nhập, hồ sơ sinh viên/quản lý và người thân |
| Chỗ ở | `buildings`, `rooms`, `registration_periods`, `waitlists`, `contracts` | Tòa, phòng, kỳ đăng ký, đơn và hợp đồng |
| Tài chính | `bills`, `utility_readings` | Hóa đơn theo sinh viên và chỉ số điện nước của phòng |
| Sự cố | `incident_reports` | Báo cáo, trạng thái, chi phí và xử lý |
| Vật tư | `asset_types`, `room_assets`, `personal_asset_units`, `personal_assets` | Danh mục, đồ dùng chung, từng vật tư cá nhân và lịch sử bàn giao |
| Chat/thông báo | `chat_channels`, `channel_members`, `messages`, `message_reports`, `notifications` | Kênh chat, thành viên, tin nhắn, báo cáo vi phạm, thông báo |
| Dịch vụ khác | `student_cards`, `card_requests`, `parking_registrations`, `parking_logs`, `marketplace_items`, `marketplace_interests` | Thẻ, gửi xe và chợ nội bộ |

### Luồng đăng ký phòng

- Chỉ nhận đăng ký khi kỳ đăng ký đang mở, phòng còn chỗ, không bảo trì và cùng giới tính với hồ sơ sinh viên.
- Khi duyệt đơn đăng ký phòng, hệ thống tạo hợp đồng `pending_payment` và tăng chỗ ở để giữ phòng.
- Thanh toán hóa đơn phòng kích hoạt hợp đồng. Hợp đồng đang hiệu lực không được tạo một đăng ký phòng mới.
- Duyệt chuyển/trả phòng cần kiểm tra điều kiện nghiệp vụ như công nợ và vật tư cá nhân chưa hoàn trả.

### Luồng giường/tủ theo đơn vị vật lý

```text
Kho (in_stock)
  -> cấp cho phòng (available)
  -> bàn giao sinh viên (assigned)
  -> trả tốt/hỏng nhẹ (available) hoặc hỏng (maintenance)
  -> sửa xong (available) hoặc thanh lý (retired)
```

- `asset_types` là danh mục và tồn tổng.
- `personal_asset_units` là từng giường/tủ có `asset_code` duy nhất và `home_room_id`.
- `personal_assets` là biên bản/lịch sử một sinh viên nhận một mã vật tư; `returned_date` trống nghĩa là đang bàn giao.
- Mỗi phòng seed có số giường và tủ đúng bằng sức chứa 6, 8, 10 hoặc 12. Không chuyển vật tư theo sinh viên sang phòng mới.

## 5. Backend: giải thích từng phần

### File gốc và cấu hình

| File | Vai trò | Khi cần sửa |
| --- | --- | --- |
| `be/server.js` | Điểm khởi động: đọc `.env`, khởi tạo database, tạo HTTP server và Socket.io. | Đổi port, CORS Socket.io hoặc event realtime. |
| `be/src/app.js` | Tạo Express app, CORS, body parser, mount `/api`, health check và error handler. | Thêm middleware dùng chung hoặc thay CORS/body limit. |
| `be/src/config/database.js` | Wrapper `sql.js`, tự tạo/lưu file database, transaction và migration khi server start. | Thay persistence, thêm migration tương thích DB cũ. |
| `be/src/database/schema.sql` | Schema chuẩn khi tạo database mới: bảng, cột, constraint, index. | Thêm cấu trúc dữ liệu mới. |
| `be/src/database/seed.js` | Xóa/nạp dữ liệu demo: 9 tòa, 432 phòng, tài khoản, hợp đồng, hóa đơn, vật tư và chat mẫu. | Thay dữ liệu demo hoặc kiểm tra demo sau đổi schema. |
| `be/src/database/repairRejectedRegistrations.js` | Script một lần để sửa dữ liệu đơn đăng ký bị từ chối. | Chỉ chạy khi xử lý dữ liệu cũ liên quan. |
| `be/package.json` | Script backend và dependencies. | Thêm thư viện hoặc script vận hành. |

### Middleware

| File | Vai trò |
| --- | --- |
| `be/src/middlewares/auth.middleware.js` | `authenticate` đọc JWT; `requireManager` và `requireStudent` kiểm tra vai trò. |
| `be/src/middlewares/errorHandler.js` | Chuẩn hóa lỗi validation, SQLite, payload quá lớn và lỗi không xác định thành JSON. |

### Routes

Mọi route dưới đây được mount từ `be/src/routes/index.js` với tiền tố `/api`.

| File | Prefix API | Chức năng |
| --- | --- | --- |
| `auth.routes.js` | `/auth` | Đăng ký, đăng nhập, quên mật khẩu, OTP, đổi mật khẩu. |
| `user.routes.js` | `/users` | Xem/sửa thông tin tài khoản đang đăng nhập. |
| `student.routes.js` | `/students` | Hồ sơ của sinh viên hiện tại và CRUD sinh viên cho quản lý. |
| `room.routes.js` | `/rooms` | Tòa, phòng, phòng còn chỗ và public endpoint cho chatbot. |
| `period.routes.js` | `/periods` | Kỳ đăng ký, gồm endpoint public lấy kỳ đang mở. |
| `waitlist.routes.js` | `/waitlists` | Đăng ký phòng, chuyển/trả/gia hạn, hủy và duyệt đơn. |
| `contract.routes.js` | `/contracts` | Hợp đồng của sinh viên hoặc toàn hệ thống. |
| `bill.routes.js` | `/bills` | Hóa đơn cá nhân, tạo/sửa điện nước và thanh toán. |
| `incident.routes.js` | `/incidents` | Báo cáo sự cố, danh sách, chi tiết và cập nhật xử lý. |
| `asset.routes.js` | `/assets` | Danh mục, vật tư chung, vật tư cá nhân, cấp/bàn giao/trả/sửa/thanh lý. |
| `chat.routes.js` | `/chat` | Kênh, tin nhắn, báo cáo và moderation tin nhắn. |
| `dashboard.routes.js` | `/dashboard` | Thống kê dashboard quản lý. |
| `notification.routes.js` | `/notifications` | Danh sách, đọc một hoặc đọc toàn bộ thông báo. |
| `card.routes.js` | `/cards` | Thẻ nội trú, yêu cầu cấp lại và quản lý cấp thẻ. |
| `parking.routes.js` | `/parking` | Đăng ký, gia hạn, hủy, duyệt và nhật ký gửi xe. |
| `marketplace.routes.js` | `/marketplace` | Tin đăng, quan tâm, duyệt/ẩn và xác nhận bán. |

### Controllers

Controller nên mỏng: chuyển `params`, `query`, `body`, `req.user` sang service rồi trả response. Khi thay luật nghiệp vụ, ưu tiên sửa service trước.

| File | Điều phối nghiệp vụ |
| --- | --- |
| `auth.controller.js` | Đăng ký/đăng nhập, OTP và mật khẩu. |
| `user.controller.js` | Tài khoản hiện tại. |
| `student.controller.js` | Sinh viên và hồ sơ sinh viên. |
| `room.controller.js` | Tòa/phòng, dữ liệu public cho chatbot. |
| `period.controller.js` | Kỳ đăng ký. |
| `waitlist.controller.js` | Các loại đơn lưu trú và quyết định duyệt/từ chối. |
| `contract.controller.js` | Tra cứu hợp đồng. |
| `bill.controller.js` | Hóa đơn và thanh toán. |
| `incident.controller.js` | Sự cố và cập nhật tình trạng. |
| `asset.controller.js` | Vật tư chung và từng mã giường/tủ. |
| `chat.controller.js` | Kênh, tin nhắn và báo cáo vi phạm. |
| `notification.controller.js` | Đọc thông báo. |
| `card.controller.js` | Thẻ nội trú và các yêu cầu liên quan. |
| `parking.controller.js` | Đăng ký và vận hành gửi xe. |
| `marketplace.controller.js` | Chợ nội bộ, duyệt tin và quan tâm. |

### Services

Đây là nơi cần đọc đầu tiên trước khi chỉnh chức năng, vì service chứa query SQL, kiểm tra dữ liệu và transaction.

| File | Luật/dữ liệu quản lý |
| --- | --- |
| `auth.service.js` | Hash mật khẩu, JWT, OTP email và đổi mật khẩu. |
| `user.service.js` | Thông tin user dùng chung. |
| `student.service.js` | CRUD sinh viên, người thân và hồ sơ cá nhân. |
| `building.service.js` | Danh sách/tạo tòa. |
| `room.service.js` | Phòng, lọc còn chỗ, kiểm tra trạng thái/capacity. |
| `period.service.js` | Kỳ đăng ký và kỳ đang hoạt động. |
| `waitlist.service.js` | Luồng đăng ký, chuyển, trả, gia hạn; kiểm tra giới tính, kỳ, công nợ, hợp đồng và vật tư cá nhân. |
| `contract.service.js` | Đọc dữ liệu hợp đồng. |
| `bill.service.js` | Tạo/chia hóa đơn điện nước, cập nhật và thanh toán hóa đơn. |
| `incident.service.js` | Tạo, xem, cập nhật xử lý sự cố và gửi thông báo liên quan. |
| `asset.service.js` | Tồn kho, vật tư chung, unit cá nhân, lịch sử bàn giao và đồng bộ số lượng. |
| `chat.service.js` | Kênh, thành viên, tin nhắn, báo cáo và moderation. |
| `notification.service.js` | Tạo/đọc thông báo cho user hoặc sinh viên. |
| `dashboard.service.js` | Chỉ số tổng hợp cho dashboard quản lý. |
| `card.service.js` | Vòng đời thẻ nội trú và yêu cầu cấp lại. |
| `parking.service.js` | Vòng đời đăng ký gửi xe và log thao tác. |
| `marketplace.service.js` | Tin đăng, duyệt, ẩn, quan tâm và xác nhận giao dịch. |

## 6. Frontend: giải thích từng phần

### Core và cấu hình

| File | Vai trò | Khi cần sửa |
| --- | --- | --- |
| `fe/src/main.jsx` | Render React vào `#root`, nạp CSS global. | Thêm provider toàn cục. |
| `fe/src/App.jsx` | Khai báo toàn bộ route public, student và admin. | Thêm page/route mới hoặc đổi quyền truy cập. |
| `fe/src/api.js` | HTTP client dùng `fetch`, gắn JWT, lưu/xóa auth và nhóm API theo module. | Thêm endpoint; không gọi URL trực tiếp ở page. |
| `fe/src/App.css` | CSS cấp ứng dụng. | Style dùng chung ngoài Ant Design. |
| `fe/src/index.css` | CSS global/reset. | Font, body, style cơ bản. |
| `fe/src/layout/MainLayout.jsx` | Sidebar, header, search theo vai trò, dropdown user và drawer thông báo. | Đổi menu hoặc layout khu vực đăng nhập. |
| `fe/src/routes/ProtectedRoute.jsx` | Redirect khi chưa đăng nhập hoặc sai role. | Thay cơ chế bảo vệ route. |
| `fe/vite.config.js` | Kích hoạt React plugin của Vite. | Thêm alias, proxy hoặc cấu hình build. |
| `fe/eslint.config.js` | Rule ESLint React/Vite. | Đổi chất lượng/lint policy. |
| `fe/package.json` | Script và dependency frontend. | Thêm package hoặc script. |

### Components dùng lại

| File | Vai trò |
| --- | --- |
| `components/PublicPageShell.jsx` | Khung giao diện công khai như trang chủ, guide, info và auth. |
| `components/EditModal.jsx` | Modal form tái sử dụng cho thao tác chỉnh sửa. |
| `components/ChatPanel.jsx` | Giao diện kênh chat, gửi/lấy tin, polling, tạo/xóa kênh và moderation cho quản lý. |
| `components/KTXChatbot.jsx` | Chatbot giao diện; gọi public room APIs để trả lời về tòa, phòng, giới tính, giá và tiện ích. |

### Trang công khai và xác thực

| File | Route | Vai trò |
| --- | --- | --- |
| `pages/Home.jsx` | `/` | Trang chủ công khai. |
| `pages/Login.jsx` | `/login` | Đăng nhập, lưu auth và điều hướng theo vai trò. |
| `pages/Register.jsx` | `/register` | Đăng ký tài khoản. |
| `pages/ForgotPassword.jsx` | `/forgot-password` | Bắt đầu luồng OTP quên mật khẩu. |
| `pages/ResetPassword.jsx` | `/reset-password` | Xác nhận OTP và đặt mật khẩu mới. |
| `pages/Notifications.jsx` | `/notifications` | Trang xem thông báo ngoài drawer trong layout. |
| `pages/GeneralInfo.jsx` | `/info` | Thông tin chung: tòa, phí, liên hệ, quy định và FAQ. |
| `pages/Guide.jsx` | `/guide` | Hướng dẫn sử dụng theo vai trò. |

### Trang sinh viên

| File | Route | Nội dung |
| --- | --- | --- |
| `pages/student/Dashboard.jsx` | `/student` | Dashboard: tóm tắt hợp đồng, hóa đơn, đơn, sự cố và cảnh báo. |
| `pages/student/Profile.jsx` | `/student/profile` | Xem/sửa hồ sơ và người thân. |
| `pages/student/RegisterRoom.jsx` | `/student/register-room` | Chọn phòng đúng giới tính và gửi đăng ký. |
| `pages/student/ChangeRoom.jsx` | `/student/change-room` | Chọn phòng mong muốn, gửi lý do và xem lịch sử chuyển phòng. |
| `pages/student/LeaveRoom.jsx` | `/student/leave-room` | Gửi yêu cầu trả phòng. |
| `pages/student/ExtendContract.jsx` | `/student/extend-contract` | Gửi và theo dõi gia hạn hợp đồng. |
| `pages/student/Residence.jsx` | `/student/residence` | Hợp đồng/phòng lưu trú hiện tại. |
| `pages/student/BillRoom.jsx` | `/student/bill-room` | Hóa đơn tiền phòng và thao tác thanh toán. |
| `pages/student/BillService.jsx` | `/student/bill-service` | Hóa đơn điện nước, chỉ số và chi tiết tiền dùng. |
| `pages/student/Issues.jsx` | `/student/issues` | Tạo và theo dõi sự cố, gồm ảnh và kết quả xử lý. |
| `pages/student/MyAssets.jsx` | `/student/my-assets` | Vật tư dùng chung và mã giường/tủ đang bàn giao. |
| `pages/student/MyCard.jsx` | `/student/my-card` | Thẻ nội trú và yêu cầu cấp lại. |
| `pages/student/Parking.jsx` | `/student/parking` | Đăng ký, gia hạn/hủy gửi xe. |
| `pages/student/Marketplace.jsx` | `/student/marketplace` | Đăng tin, quan tâm và quản lý giao dịch chợ nội bộ. |
| `pages/student/Chat.jsx` | `/student/chat` | Bọc `ChatPanel` cho sinh viên. |

### Trang quản lý

| File | Route | Nội dung |
| --- | --- | --- |
| `pages/admin/Dashboard.jsx` | `/admin` | Số liệu tổng quan, đơn chờ xử lý, cảnh báo công nợ/sự cố. |
| `pages/admin/Rooms.jsx` | `/admin/rooms` | Tạo/sửa tòa và phòng, xem sức chứa, giới tính, giá và tiện ích. |
| `pages/admin/Students.jsx` | `/admin/students` | Tìm kiếm, thêm/sửa và xem chi tiết sinh viên. |
| `pages/admin/Periods.jsx` | `/admin/periods` | Tạo/sửa các kỳ đăng ký. |
| `pages/admin/Requests.jsx` | `/admin/requests` | Xem, duyệt, từ chối hoặc duyệt hàng loạt các đơn lưu trú. |
| `pages/admin/Bills.jsx` | `/admin/bills` | Tạo/sửa hóa đơn điện nước và theo dõi thanh toán. |
| `pages/admin/Incidents.jsx` | `/admin/incidents` | Tiếp nhận sự cố, cập nhật trạng thái, ghi chú và chi phí xử lý. |
| `pages/admin/Items.jsx` | `/admin/items` | Danh mục vật tư, đồ chung, cấp vào phòng và bàn giao từng mã giường/tủ. |
| `pages/admin/Cards.jsx` | `/admin/cards` | Cấp thẻ và xử lý yêu cầu cấp lại. |
| `pages/admin/Parking.jsx` | `/admin/parking` | Duyệt đăng ký xe và xem nhật ký gửi xe. |
| `pages/admin/Marketplace.jsx` | `/admin/marketplace` | Duyệt, từ chối hoặc ẩn tin đăng chợ nội bộ. |
| `pages/admin/Chat.jsx` | `/admin/chat` | Bọc `ChatPanel` với quyền tạo kênh, xóa tin và xử lý báo cáo. |

### Assets

| File | Vai trò |
| --- | --- |
| `assets/hust-logo.png` | Logo trong layout. |
| `assets/Cong_KTX.jpg`, `assets/anhdemktx.jpg`, `assets/roomktx.jpg` | Ảnh dùng cho các trang công khai. |
| `assets/qr-thanhtoan.jpg` | Ảnh QR cho luồng thanh toán demo. |
| `assets/react.svg` | Asset mẫu từ Vite; không tham gia nghiệp vụ KTX. |

## 7. Cách thêm hoặc sửa một chức năng

### Thêm một API mới

1. Thiết kế cột/bảng trong `schema.sql`; nếu cần hỗ trợ database đang tồn tại, thêm migration vào `database.js`.
2. Viết luật SQL và validation trong service phù hợp.
3. Tạo hàm controller gọi service.
4. Đăng ký endpoint trong file route, luôn đặt `authenticate` và middleware role nếu endpoint không public.
5. Thêm hàm gọi tương ứng vào `fe/src/api.js`.
6. Gọi hàm đó từ page/component; xử lý loading, empty state và lỗi.
7. Cập nhật README/tài liệu này nếu đây là module hay luồng mới.

### Thay đổi một luật nghiệp vụ hiện có

Ví dụ đổi điều kiện duyệt chuyển phòng: bắt đầu tại `waitlist.service.js`, đọc controller/route để biết đầu vào, sau đó kiểm tra UI ở `pages/admin/Requests.jsx` và `pages/student/ChangeRoom.jsx`. Không chỉ sửa frontend, vì validation bắt buộc phải nằm ở backend.

### Thay đổi giao diện một module

1. Bắt đầu bằng page tương ứng trong `fe/src/pages/student` hoặc `fe/src/pages/admin`.
2. Nếu là phần dùng ở nhiều page, tách vào `components`.
3. Dùng `api.js`; không hard-code base URL hay token.
4. Chạy `npm run lint` và `npm run build` tại `fe`.

## 8. Checklist bàn giao

1. Đặt file `.env` cho backend/frontend theo README và không commit bí mật.
2. Sao lưu `be/data/ktx.db` trước khi reset hoặc thay migration.
3. Chạy `npm run seed` chỉ trên local/demo; dùng tài khoản `admin01` và `sv001` để demo hai vai trò.
4. Kiểm tra `/health`, login, đăng ký phòng, hóa đơn, sự cố, vật tư và chat.
5. Chạy frontend lint/build trước khi gửi bản bàn giao.
6. Khi trả lời câu hỏi về code, lần theo chuỗi: route -> controller -> service -> bảng database -> hàm `api.js` -> page React.
