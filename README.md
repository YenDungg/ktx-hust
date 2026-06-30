# Hệ thống Quản lý Ký túc xá

Ứng dụng web quản lý ký túc xá cho hai nhóm người dùng: **sinh viên** và **quản lý KTX**. Hệ thống hỗ trợ quản lý phòng, đợt đăng ký, hợp đồng, hóa đơn, sự cố, vật tư, thẻ nội trú, gửi xe, chợ nội bộ, thông báo và kênh chat.

## Tính năng chính

- Sinh viên đăng ký phòng theo đợt mở, chuyển/trả phòng, gia hạn hợp đồng và thanh toán hóa đơn.
- Quản lý tạo tòa/phòng, mở kỳ đăng ký, duyệt hoặc từ chối các yêu cầu và theo dõi tình trạng lưu trú.
- Quản lý hóa đơn phòng, điện nước, thẻ và gửi xe; sinh viên xem và thanh toán hóa đơn của mình.
- Sinh viên báo cáo sự cố; quản lý cập nhật trạng thái, chi phí và ghi chú xử lý.
- Vật tư chung được quản lý theo số lượng; giường/tủ cá nhân được quản lý theo từng mã vật tư, phòng chủ quản và lịch sử bàn giao.
- Kênh chat, báo cáo tin nhắn, thông báo trong hệ thống và chatbot tra cứu thông tin KTX.

## Kiến trúc

```text
React + Vite + Ant Design
        |
        | HTTP JSON / JWT
        v
Express REST API + Socket.io
        |
        v
sql.js (SQLite) -> be/data/ktx.db
```

Frontend gọi API qua `fe/src/api.js`. Backend tổ chức theo luồng `Route -> Controller -> Service -> Database`.

## Tech stack

| Khu vực | Công nghệ |
| --- | --- |
| Frontend | React 18, Vite 7, React Router DOM 6, Ant Design 6, Ant Design Icons |
| Backend | Node.js, Express 4, Socket.io 4 |
| Cơ sở dữ liệu | SQLite chạy qua `sql.js`, lưu bền vào file `be/data/ktx.db` |
| Xác thực | JWT (`jsonwebtoken`), mã hóa mật khẩu bằng `bcryptjs` |
| Dịch vụ phụ trợ | Nodemailer cho OTP quên mật khẩu, dotenv cho cấu hình môi trường |
| Kiểm tra mã | ESLint cho frontend |

## Yêu cầu môi trường

- Node.js 20 LTS hoặc mới hơn.
- npm đi kèm Node.js.
- Không cần cài MySQL, PostgreSQL hay SQLite native: database được chạy bằng `sql.js`.

## Cài đặt và chạy dự án

### 1. Cài backend

Mở terminal tại thư mục `be`:

```powershell
cd be
npm install
```

Tạo file `be/.env` với cấu hình tối thiểu sau. Không đưa file này lên Git vì chứa khóa bí mật.

```env
PORT=3000
CLIENT_URL=http://localhost:5173
JWT_SECRET=thay_bang_mot_chuoi_bi_mat_dai_va_kho_doan
JWT_EXPIRES_IN=7d
REQUEST_BODY_LIMIT=15mb
```

Các biến tùy chọn:

```env
# Mặc định là be/data/ktx.db nếu không khai báo.
DB_PATH=data/ktx.db

# Chỉ cần khi muốn gửi OTP quên mật khẩu bằng Gmail App Password.
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password
```

Khởi tạo dữ liệu mẫu. Lệnh này **xóa và tạo lại dữ liệu local** trong database đã cấu hình.

```powershell
npm run seed
```

Chạy backend ở chế độ phát triển:

```powershell
npm run dev
```

Backend hoạt động tại `http://localhost:3000`; kiểm tra nhanh bằng `http://localhost:3000/health`.

### 2. Cài frontend

Mở terminal thứ hai tại thư mục `fe`:

```powershell
cd fe
npm install
```

Tạo file `fe/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Chạy giao diện phát triển:

```powershell
npm run dev
```

Mở URL Vite in ra trên terminal, mặc định là `http://localhost:5173`.

### 3. Tài khoản dữ liệu mẫu

Mật khẩu chung: `password123`

| Vai trò | Tài khoản |
| --- | --- |
| Quản lý | `admin01`, `admin02` |
| Sinh viên | `sv001`, `sv002`, `sv003`, `sv004`, `sv005` |

## Lệnh thường dùng

| Thư mục | Lệnh | Mục đích |
| --- | --- | --- |
| `be` | `npm run dev` | Chạy backend với nodemon |
| `be` | `npm start` | Chạy backend bằng Node.js |
| `be` | `npm run seed` | Reset và nạp dữ liệu mẫu |
| `be` | `npm run repair:rejected-registers` | Sửa dữ liệu đăng ký bị từ chối theo script hỗ trợ |
| `fe` | `npm run dev` | Chạy Vite development server |
| `fe` | `npm run lint` | Kiểm tra lỗi ESLint |
| `fe` | `npm run build` | Tạo bản build production trong `fe/dist` |
| `fe` | `npm run preview` | Xem thử bản build production |

## Kiểm tra nhanh sau khi cài

1. Mở `http://localhost:3000/health` và nhận JSON có `status: "ok"`.
2. Mở frontend, đăng nhập bằng `admin01` hoặc `sv001`.
3. Với quản lý: kiểm tra Phòng, Yêu cầu, Vật tư và Hóa đơn.
4. Với sinh viên: kiểm tra Đăng ký phòng, Hóa đơn, Vật tư phòng ở và Kênh chat.
5. Chạy `npm run lint` và `npm run build` trong `fe` trước khi bàn giao hoặc triển khai.

## Lưu ý vận hành

- `npm run seed` chỉ dùng cho môi trường local/demo vì sẽ thay thế dữ liệu hiện có.
- Backend dùng file database; sao lưu `be/data/ktx.db` trước khi thay đổi dữ liệu thật.
- `CLIENT_URL` phải khớp URL frontend để CORS và Socket.io cho phép kết nối.
- Nếu không cấu hình Gmail, các luồng không liên quan đến email vẫn hoạt động; chỉ chức năng OTP email không gửi được thư thật.
- Route nội bộ yêu cầu JWT. Frontend cũng chặn route theo vai trò bằng `ProtectedRoute`.

