import { Card, Tabs, Table, Button, Modal, Tag, Spin, message, Progress } from "antd";
import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../api";
import qrImage from "../../assets/qr-thanhtoan.jpg";

const MAIN_RED = "#cf0624";
const PAY_WINDOW_SECONDS = 15 * 60; // 15 phút tính bằng giây

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " VND";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "-";

const formatRoom = (bill) =>
  bill.building_name && bill.room_number
    ? `${bill.building_name}-${bill.room_number}`
    : "-";

/** Trả về true nếu deadline đã qua (quá hạn) */
const isOverdue = (bill) => {
  if (!bill?.deadline_date) return false;
  return new Date(bill.deadline_date) < new Date();
};

/** Format mm:ss */
const fmtCountdown = (secs) => {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

export default function BillRoom() {
  const [bills, setBills] = useState([]);
  const [payModal, setPayModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  // Countdown state
  const [countdown, setCountdown] = useState(PAY_WINDOW_SECONDS);
  const timerRef = useRef(null);

  // ── Countdown logic ──────────────────────────────────────────────
  const startCountdown = () => {
    clearInterval(timerRef.current);
    setCountdown(PAY_WINDOW_SECONDS);
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setPayModal(null); // tự đóng modal khi hết giờ
          message.warning("Phiên thanh toán đã hết hạn. Vui lòng thử lại.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopCountdown = () => {
    clearInterval(timerRef.current);
    setCountdown(PAY_WINDOW_SECONDS);
  };

  // Dọn dẹp khi unmount
  useEffect(() => () => clearInterval(timerRef.current), []);

  // ── Data ─────────────────────────────────────────────────────────
  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await api.bills.getMy();
      setBills((res.data || []).filter((bill) => bill.type === "room"));
    } catch (err) {
      message.error(err.message || "Không tải được hóa đơn tiền phòng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const unpaidBills = useMemo(
    () => bills.filter((bill) => bill.payment_status !== "paid"),
    [bills]
  );

  const paidBills = useMemo(
    () => bills.filter((bill) => bill.payment_status === "paid"),
    [bills]
  );

  // ── Mở modal + bắt đầu đếm ngược ────────────────────────────────
  const openPayModal = (record) => {
    setPayModal(record);
    startCountdown();
  };

  const closePayModal = () => {
    setPayModal(null);
    stopCountdown();
  };

  // ── Thanh toán ───────────────────────────────────────────────────
  const handlePay = async () => {
    if (!payModal) return;
    setPaying(true);
    try {
      await api.bills.pay(payModal.bill_id, "transfer");
      message.success("Thanh toán tiền phòng thành công");
      stopCountdown();
      setPayModal(null);
      await fetchBills();
    } catch (err) {
      message.error(err.message || "Không cập nhật được thanh toán");
    } finally {
      setPaying(false);
    }
  };

  // ── Columns ──────────────────────────────────────────────────────
  const columns = (isUnpaid = false) =>
    [
      {
        title: "STT",
        render: (_, __, index) => index + 1,
        width: 60,
      },
      {
        title: "Nội dung",
        dataIndex: "title",
      },
      {
        title: "Phòng",
        render: (_, record) => formatRoom(record),
      },
      {
        title: "Kỳ lưu trú",
        render: (_, record) =>
          record.period_name ||
          `${formatDate(record.started_date)} - ${formatDate(record.end_date)}`,
      },
      {
        title: "Hạn thanh toán",
        dataIndex: "deadline_date",
        render: (val, record) => {
          const overdue = isOverdue(record);
          return (
            <span style={{ color: overdue ? MAIN_RED : "inherit", fontWeight: overdue ? 600 : 400 }}>
              {formatDate(val)}
              {overdue && (
                <Tag color="error" style={{ marginLeft: 6 }}>
                  Đã quá hạn
                </Tag>
              )}
            </span>
          );
        },
      },
      {
        title: "Tổng tiền",
        dataIndex: "total_amount",
        render: (value) => (
          <strong style={{ color: MAIN_RED }}>{formatMoney(value)}</strong>
        ),
      },
      {
        title: "Trạng thái",
        dataIndex: "payment_status",
        render: (status, record) => {
          if (status === "paid") return <Tag color="green">Đã thanh toán</Tag>;
          if (isOverdue(record)) return <Tag color="default">Hủy thanh toán</Tag>;
          return <Tag color="red">Chưa thanh toán</Tag>;
        },
      },
      isUnpaid && {
        title: "Thanh toán",
        render: (_, record) => {
          const overdue = isOverdue(record);
          return (
            <Button
              type="primary"
              danger
              size="small"
              disabled={overdue}
              title={overdue ? "Hóa đơn đã quá hạn, không thể thanh toán" : ""}
              onClick={() => openPayModal(record)}
            >
              {overdue ? "Quá hạn" : "Thanh toán"}
            </Button>
          );
        },
      },
    ].filter(Boolean);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin />
      </div>
    );
  }

  // Màu progress bar countdown
  const countdownPercent = Math.round((countdown / PAY_WINDOW_SECONDS) * 100);
  const countdownColor =
    countdown <= 60 ? MAIN_RED : countdown <= 180 ? "#faad14" : "#52c41a";

  return (
    <Card title="Hóa đơn tiền phòng">
      <Tabs
        items={[
          {
            key: "unpaid",
            label: `Chưa thanh toán (${unpaidBills.length})`,
            children: (
              <>
                <Table
                  rowKey="bill_id"
                  columns={columns(true)}
                  dataSource={unpaidBills}
                  pagination={{ pageSize: 5 }}
                  rowClassName={(record) =>
                    isOverdue(record) ? "overdue-row" : ""
                  }
                />
                <div style={{ marginTop: 8 }}>
                  Tổng số bản ghi: {unpaidBills.length}
                </div>
              </>
            ),
          },
          {
            key: "paid",
            label: "Lịch sử thanh toán",
            children: (
              <>
                <Table
                  rowKey="bill_id"
                  columns={columns(false)}
                  dataSource={paidBills}
                  pagination={{ pageSize: 5 }}
                />
                <div style={{ marginTop: 8 }}>
                  Tổng số bản ghi: {paidBills.length}
                </div>
              </>
            ),
          },
        ]}
      />

      <Modal
        open={!!payModal}
        onCancel={closePayModal}
        footer={null}
        width={440}
        title="Thanh toán tiền phòng"
        destroyOnClose
      >
        {payModal && (
          <div style={{ textAlign: "center" }}>
            {/* Countdown */}
            <div style={{ marginBottom: 12 }}>
              <Progress
                type="circle"
                percent={countdownPercent}
                size={72}
                strokeColor={countdownColor}
                format={() => (
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: countdownColor,
                    }}
                  >
                    {fmtCountdown(countdown)}
                  </span>
                )}
              />
              <p style={{ marginTop: 6, fontSize: 12, color: "#888" }}>
                Phiên thanh toán sẽ hết hạn sau{" "}
                <strong style={{ color: countdownColor }}>
                  {fmtCountdown(countdown)}
                </strong>
              </p>
            </div>

            <p>
              <strong>Nội dung:</strong> {payModal.title}
            </p>
            <p>
              <strong>Phòng:</strong> {formatRoom(payModal)}
            </p>
            <p>
              <strong>Hạn thanh toán:</strong>{" "}
              {formatDate(payModal.deadline_date)}
            </p>
            <p>
              <strong>Tổng tiền:</strong>{" "}
              <span style={{ color: MAIN_RED }}>
                {formatMoney(payModal.total_amount)}
              </span>
            </p>

            <hr />

            <p style={{ fontWeight: 600 }}>Phương thức thanh toán</p>
            <p>Quét mã QR để thanh toán</p>

            <img
              src={qrImage}
              alt="QR thanh toán"
              style={{ width: 220, marginTop: 12 }}
            />

            <Button
              type="primary"
              danger
              block
              loading={paying}
              disabled={countdown === 0}
              onClick={handlePay}
              style={{ marginTop: 16 }}
            >
              Xác nhận đã thanh toán
            </Button>
          </div>
        )}
      </Modal>
    </Card>
  );
}
