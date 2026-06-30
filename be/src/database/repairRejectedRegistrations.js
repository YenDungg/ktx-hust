/**
 * Sửa dữ liệu lệch do đơn đăng ký phòng bị từ chối nhưng vẫn còn contract active.
 *
 * Chạy khi backend đã tắt:
 *   npm run repair:rejected-registers
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const { initDatabase } = require('../config/database');
const waitlistService = require('../services/waitlist.service');

async function repair() {
  await initDatabase();
  const rejectedArtifacts = waitlistService.repairRejectedRegisterArtifacts();
  const pendingPayments = waitlistService.repairPendingRoomPaymentContracts();
  console.log(`✅ Đã dọn ${rejectedArtifacts} hợp đồng/hóa đơn lệch từ đơn đăng ký bị từ chối.`);
  console.log(`✅ Đã chuyển ${pendingPayments} hợp đồng active có hóa đơn phòng chưa thanh toán về pending_payment.`);
}

repair().catch((err) => {
  console.error('❌ Lỗi repair:', err.message || err);
  process.exit(1);
});
