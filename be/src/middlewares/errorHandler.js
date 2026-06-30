/**
 * Middleware xử lý lỗi tập trung
 * Đặt cuối cùng trong app.js sau tất cả routes
 */
const errorHandler = (err, req, res, next) => {
  // sql.js throw string thay vì Error object → cần normalize
  const errMessage = typeof err === 'string' ? err : (err.message ?? 'Lỗi không xác định');
  console.error('❌ Lỗi server:', errMessage);

  // Lỗi từ better-sqlite3 / sql.js (ràng buộc dữ liệu, unique, ...)
  if (err.status === 413 || err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Dung lượng ảnh hoặc dữ liệu gửi lên quá lớn. Vui lòng chọn ảnh nhỏ hơn.',
    });
  }

  // Lỗi từ better-sqlite3 / sql.js (ràng buộc dữ liệu, unique, ...)
  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return res.status(409).json({
      success: false,
      message: 'Dữ liệu đã tồn tại (trùng lặp). Vui lòng kiểm tra lại.',
    });
  }

  if (err.code && err.code.startsWith('SQLITE_')) {
    return res.status(400).json({
      success: false,
      message: 'Lỗi cơ sở dữ liệu: ' + errMessage,
    });
  }

  // sql.js ném string error (VD: "Wrong API use : tried to bind a value of an unknown type")
  if (typeof err === 'string') {
    return res.status(500).json({
      success: false,
      message: 'Lỗi xử lý dữ liệu: ' + err,
    });
  }

  // Lỗi validation tự tạo (throw { status, message })
  if (err.status) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
    });
  }

  // Lỗi không xác định
  res.status(500).json({
    success: false,
    message: 'Lỗi hệ thống. Vui lòng thử lại sau.',
  });
};


module.exports = errorHandler;
