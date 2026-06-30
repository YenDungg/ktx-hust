import { Card, Tabs, Table, Button, Modal, Tag, Spin, message } from "antd";
import { useEffect, useMemo, useState } from "react";
import api from "../../api";
import qrImage from "../../assets/qr-thanhtoan.jpg";

const MAIN_RED = "#cf0624";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " VND";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "-";

export default function StudentBills() {
  const [bills, setBills] = useState([]);
  const [payModal, setPayModal] = useState(null);
  const [detailBill, setDetailBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await api.bills.getMy();
      setBills((res.data || []).filter((bill) => bill.type === "utility"));
    } catch (err) {
      message.error(err.message || "Không tải được hóa đơn");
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

  const handlePay = async () => {
    if (!payModal) return;

    setPaying(true);
    try {
      await api.bills.pay(payModal.bill_id, "transfer");
      message.success("Thanh toán thành công");
      setPayModal(null);
      await fetchBills();
    } catch (err) {
      message.error(err.message || "Không cập nhật được thanh toán");
    } finally {
      setPaying(false);
    }
  };

  const columns = (isUnpaid = false) =>
    [
      {
        title: "STT",
        render: (_, __, index) => index + 1,
        width: 70,
      },
      {
        title: "Nội dung",
        dataIndex: "title",
      },
      {
        title: "Ngày tạo",
        dataIndex: "created_date",
        render: formatDate,
      },
      {
        title: "Hạn thanh toán",
        dataIndex: "deadline_date",
        render: formatDate,
      },
      {
        title: "Tổng tiền",
        dataIndex: "total_amount",
        render: (value) => (
          <strong style={{ color: MAIN_RED }}>{formatMoney(value)}</strong>
        ),
      },
      {
        title: "Chi tiết",
        render: (_, record) => (
          <Button
            size="small"
            onClick={async () => {
              try {
                const res = await api.bills.getById(record.bill_id);
                setDetailBill(res.data);
              } catch (err) {
                message.error(err.message || "Không tải được chi tiết hóa đơn");
              }
            }}
          >
            Xem
          </Button>
        ),
      },
      {
        title: "Trạng thái",
        dataIndex: "payment_status",
        render: (status) =>
          status === "paid" ? (
            <Tag color="green">Đã thanh toán</Tag>
          ) : (
            <Tag color="red">Chưa thanh toán</Tag>
          ),
      },
      isUnpaid && {
        title: "Thanh toán",
        render: (_, record) => (
          <Button
            type="primary"
            danger
            size="small"
            onClick={() => setPayModal(record)}
          >
            Thanh toán
          </Button>
        ),
      },
    ].filter(Boolean);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin />
      </div>
    );
  }

  return (
    <Card title="Hóa đơn điện nước">
      <Tabs
        items={[
          {
            key: "unpaid",
            label: "Hóa đơn chưa thanh toán",
            children: (
              <>
                <Table
                  rowKey="bill_id"
                  columns={columns(true)}
                  dataSource={unpaidBills}
                  pagination={{ pageSize: 5 }}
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
        onCancel={() => setPayModal(null)}
        footer={null}
        width={420}
        title="Thanh toán hóa đơn"
      >
        {payModal && (
          <div style={{ textAlign: "center" }}>
            <p>
              <strong>Nội dung:</strong> {payModal.title}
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
              onClick={handlePay}
              style={{ marginTop: 16 }}
            >
              Xác nhận đã thanh toán
            </Button>
          </div>
        )}
      </Modal>

      <Modal
        open={!!detailBill}
        onCancel={() => setDetailBill(null)}
        footer={null}
        title="Chi tiết hóa đơn điện nước"
      >
        {detailBill && (
          <>
            <p><strong>Nội dung:</strong> {detailBill.title}</p>
            <p><strong>Phòng:</strong> {detailBill.building_name}-{detailBill.room_number}</p>
            <p><strong>Hạn thanh toán:</strong> {formatDate(detailBill.deadline_date)}</p>
            {detailBill.utility_reading && (
              <>
                <p><strong>Điện:</strong> {detailBill.utility_reading.electric_old} → {detailBill.utility_reading.electric_new} kWh, đơn giá {formatMoney(detailBill.utility_reading.electric_unit_price)}</p>
                <p><strong>Nước:</strong> {detailBill.utility_reading.water_old} → {detailBill.utility_reading.water_new} m3, đơn giá {formatMoney(detailBill.utility_reading.water_unit_price)}</p>
              </>
            )}
            <p><strong>Tổng tiền phần của bạn:</strong> <span style={{ color: MAIN_RED }}>{formatMoney(detailBill.total_amount)}</span></p>
          </>
        )}
      </Modal>
    </Card>
  );
}
