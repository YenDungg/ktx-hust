# Kế Hoạch Bàn Giao (Handover Document)

## Trạng thái hiện tại
- **Backend (BE)**: Đã hoàn thành 100%. Đã xây dựng các module: Auth, User, Student, Room, Building, Registration Period, Waitlist, Contract, Bill, Incident, Asset, Chat, Dashboard.
- **Frontend (FE)**: Đang trong quá trình kết nối với BE. Đã tạo file `fe/src/api.js` để tập trung toàn bộ lời gọi API đến backend. Các trang FE hiện tại vẫn đang dùng dữ liệu mock (giả lập) ở frontend.

## Tech Stack
- **Backend**: Node.js, Express, `sql.js` (SQLite với file-based persistence, chạy được ngay không cần cài Visual Studio C++ build tools), `jsonwebtoken` (JWT), `bcryptjs`, `socket.io` (Real-time chat).
- **Frontend**: React (Vite), Ant Design, React Router.

## Những việc ĐÃ làm trong session này
1.  **Chốt phương án công nghệ**: Dùng `sql.js` cho SQLite, dùng Email thật (Nodemailer + Gmail) cho OTP quên mật khẩu, dùng Socket.io cho tính năng Chat.
2.  **Khởi tạo Backend**: Tạo toàn bộ cấu trúc thư mục `be/src/...` với mô hình Route -> Controller -> Service.
3.  **Database**: Tạo `schema.sql` (18 bảng) và `seed.js` (tự động tạo dữ liệu mẫu với các tài khoản test). Đã viết file config wrapper đồng bộ cho `sql.js` hoạt động cực kỳ ổn định.
4.  **Backend chạy thành công**: Đã test lệnh `npm run seed` và `npm run dev` ở port `3000`. Test endpoint Login qua CLI hoạt động hoàn hảo và trả về JWT token.
5.  **Bắt đầu Frontend**: 
    - Khởi tạo `fe/.env` với `VITE_API_URL=http://localhost:3000/api`.
    - Tạo `fe/src/api.js` cấu hình sẵn fetch requests, tự động gắn JWT token vào header, và chứa toàn bộ methods gọi API (auth, students, rooms, bills, chat...).

## Những việc CẦN LÀM TIẾP THEO (Next Steps)
Nhiệm vụ của Agent tiếp theo là thay thế dữ liệu mock trong các component React của Frontend bằng cách gọi các hàm từ file `fe/src/api.js`.

1.  **Auth (Đăng nhập / Đăng ký)**:
    - Update `fe/src/pages/Login.jsx`: Import `api` từ `src/api.js`. Thay thế logic mock bằng `await api.auth.login(username, password)`. Lưu token bằng hàm `saveAuth()` có sẵn trong `api.js`. Phân luồng điều hướng `/student` hoặc `/admin` dựa trên `user_type` trả về.
    - Update `fe/src/pages/Register.jsx`: Gọi `api.auth.register(...)`.
2.  **Các trang Sinh viên**:
    - Update `fe/src/pages/student/Profile.jsx`: Gọi `api.students.getMyProfile()` để hiển thị thông tin thực tế.
    - Cập nhật luồng đăng ký phòng (`RegisterRoom.jsx`), báo cáo sự cố (`Issues.jsx`), xem hóa đơn (`BillRoom.jsx`, `BillService.jsx`).
3.  **Dashboard & Các trang Admin**:
    - Update các trang trong `fe/src/pages/admin/*` (như `Rooms.jsx`, `Requests.jsx`, `Bills.jsx`...) để fetch data từ BE (VD: `api.rooms.getAll()`, `api.waitlists.getAll()`).
4.  **Tích hợp Chat (Socket.io)**:
    - Cài đặt `socket.io-client` ở FE (`npm install socket.io-client`).
    - Kết nối tới `ws://localhost:3000` và gửi/nhận tin nhắn trong component Chat.

## Thông tin môi trường quan trọng
- **Thư mục BE**: `c:\Users\pc\Downloads\ktx-final\be`
- **Thư mục FE**: `c:\Users\pc\Downloads\ktx-final\fe`
- **Lệnh chạy BE**: Mở terminal ở `/be`, chạy `npm run dev` (Server ở port 3000)
- **Lệnh reset DB**: Mở terminal ở `/be`, chạy `npm run seed` (Xóa trắng và seed lại data mẫu)
- **Lệnh chạy FE**: Mở terminal ở `/fe`, chạy `npm run dev` (Vite chạy ở port 5173)

### Tài khoản Test (Mật khẩu chung: `password123`)
- **Quản lý**: `admin01`, `admin02`
- **Sinh viên**: `sv001`, `sv002`, `sv003`, `sv004`, `sv005`

### Cấu hình Email OTP
Để chức năng gửi email hoạt động, cần mở file `be/.env` và điền:
```env
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_app_password
```

---
**Hướng dẫn cho Agent mới:** *Hãy đọc kỹ file này. Bắt đầu từ việc cập nhật file `fe/src/pages/Login.jsx` để kết nối API thật, sau đó kiểm tra việc đăng nhập bằng thông tin tài khoản test ở trên.*
