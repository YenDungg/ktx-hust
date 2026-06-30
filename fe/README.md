# Frontend - Hệ thống Quản lý Ký túc xá

Frontend dùng React, Vite, React Router và Ant Design. Tài liệu cài đặt đầy đủ của toàn dự án nằm tại [README ở thư mục gốc](../README.md).

## Chạy riêng frontend

```powershell
npm install
```

Tạo `fe/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Sau đó chạy:

```powershell
npm run dev
npm run lint
npm run build
```

Các route, component, trang quản lý và trang sinh viên được mô tả trong [Docs/ProjectStructure.md](../Docs/ProjectStructure.md).
