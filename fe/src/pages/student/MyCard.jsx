import { useEffect, useState } from "react";
import {
  Card, Button, Tag, Modal, Input, Form,
  Empty, Spin, Typography, Alert, message, Divider, Space
} from "antd";
import {
  CreditCardOutlined, ExclamationCircleOutlined,
  CheckCircleOutlined, LockOutlined
} from "@ant-design/icons";
import api from "../../api";
import qrImage from "../../assets/qr-thanhtoan.jpg";

const { Title, Text } = Typography;
const { TextArea } = Input;

const MAIN_RED = "#cf0624";

const formatMoney = (value) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;

const statusConfig = {
  active:   { color: "green",  label: "Đang hoạt động", icon: <CheckCircleOutlined /> },
  locked:   { color: "red",    label: "Đã bị khóa",     icon: <LockOutlined /> },
  expired:  { color: "gray",   label: "Hết hạn",         icon: null },
  replaced: { color: "blue",   label: "Đã thay thế",     icon: null },
};

export default function MyCard() {
  const [card, setCard] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [form] = Form.useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      const [cardRes, reqRes] = await Promise.all([
        api.cards.getMyCard(),
        api.cards.getMyRequests(),
      ]);
      setCard(cardRes?.data || null);
      setRequests(reqRes?.data || []);
    } catch {
      // không có thẻ là bình thường
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      await api.cards.requestReissue({ reason: values.reason });
      message.success("Đã gửi yêu cầu cấp lại thẻ thành công!");
      setModalOpen(false);
      form.resetFields();
      loadData();
    } catch (e) {
      message.error(e.message || "Gửi yêu cầu thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePay = async () => {
    if (!payModal) return;
    setPaying(true);
    try {
      await api.bills.pay(payModal.bill_id, "transfer");
      message.success("Thanh toán phí cấp lại thẻ thành công");
      setPayModal(null);
      await loadData();
    } catch (e) {
      message.error(e.message || "Thanh toán thất bại");
    } finally {
      setPaying(false);
    }
  };

  const requestStatus = (request) => {
    if (request.status === "pending") return { color: "orange", label: "Chờ duyệt" };
    if (request.status === "rejected") return { color: "red", label: "Từ chối" };
    if (request.fee_amount > 0 && request.bill_payment_status !== "paid") {
      return { color: "volcano", label: "Đã duyệt - Chờ thanh toán" };
    }
    return { color: "green", label: "Đã thanh toán/Đã cấp thẻ" };
  };

  const hasPendingRequest = requests.some((r) => r.status === "pending");

  if (loading) return <Spin size="large" style={{ display: "block", margin: "80px auto" }} />;

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px 0" }}>
      <Title level={3}><CreditCardOutlined /> Thẻ nội trú</Title>

      {/* ── Thông tin thẻ hiện tại ── */}
      {card ? (
        <Card
          style={{
            borderRadius: 12,
            background: card.status === "active"
              ? "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)"
              : "#f5f5f5",
            color: card.status === "active" ? "#fff" : "#333",
            marginBottom: 24,
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
          }}
          bordered={false}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <Text style={{ color: card.status === "active" ? "rgba(255,255,255,0.6)" : "#888", fontSize: 12, textTransform: "uppercase", letterSpacing: 1 }}>
                Thẻ nội trú KTX
              </Text>
              <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 3, marginTop: 8, color: card.status === "active" ? "#fff" : "#333", fontFamily: "monospace" }}>
                {card.card_number}
              </div>
            </div>
            <Tag color={statusConfig[card.status]?.color || "default"} style={{ fontSize: 13, padding: "4px 12px" }}>
              {statusConfig[card.status]?.icon} {statusConfig[card.status]?.label || card.status}
            </Tag>
          </div>
          <Divider style={{ borderColor: card.status === "active" ? "rgba(255,255,255,0.2)" : "#ddd", margin: "16px 0" }} />
          <div style={{ display: "flex", gap: 32 }}>
            <div>
              <Text style={{ color: card.status === "active" ? "rgba(255,255,255,0.6)" : "#888", fontSize: 11 }}>NGÀY CẤP</Text>
              <div style={{ color: card.status === "active" ? "#fff" : "#333", fontWeight: 600 }}>
                {card.issued_date ? new Date(card.issued_date).toLocaleDateString("vi-VN") : "—"}
              </div>
            </div>
            <div>
              <Text style={{ color: card.status === "active" ? "rgba(255,255,255,0.6)" : "#888", fontSize: 11 }}>NGÀY HẾT HẠN</Text>
              <div style={{ color: card.status === "active" ? "#fff" : "#333", fontWeight: 600 }}>
                {card.expiry_date ? new Date(card.expiry_date).toLocaleDateString("vi-VN") : "—"}
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Alert
          type="warning"
          message="Bạn chưa được cấp thẻ nội trú"
          description="Sau khi đăng ký phòng được duyệt, thẻ nội trú sẽ được cấp phát."
          showIcon
          style={{ marginBottom: 24 }}
        />
      )}

      {/* ── Nút gửi yêu cầu ── */}
      {card?.status === "active" && (
        <Button
          type="primary"
          danger
          icon={<ExclamationCircleOutlined />}
          onClick={() => setModalOpen(true)}
          disabled={hasPendingRequest}
          style={{ marginBottom: 24 }}
        >
          {hasPendingRequest ? "Đang có yêu cầu chờ xử lý" : "Yêu cầu cấp lại thẻ"}
        </Button>
      )}

      {/* ── Lịch sử yêu cầu ── */}
      <Title level={5} style={{ marginBottom: 12 }}>Lịch sử yêu cầu cấp lại</Title>
      {requests.length === 0 ? (
        <Empty description="Chưa có yêu cầu nào" />
      ) : (
        <Space direction="vertical" style={{ width: "100%" }} size={12}>
          {requests.map((r) => (
            <Card key={r.request_id} size="small" style={{ borderRadius: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <Text strong>Yêu cầu #{r.request_id}</Text>
                  <div style={{ color: "#666", fontSize: 13 }}>{r.reason}</div>
                  <div style={{ color: "#aaa", fontSize: 12 }}>
                    {new Date(r.created_at).toLocaleString("vi-VN")}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <Tag color={requestStatus(r).color}>{requestStatus(r).label}</Tag>
                  {r.fee_amount > 0 && (
                    <div style={{ fontSize: 12, marginTop: 4 }}>
                      Phí: <Text strong>{formatMoney(r.fee_amount)}</Text>
                      {" – "}
                      <Tag color={r.bill_payment_status === "paid" ? "green" : "volcano"} style={{ marginLeft: 0 }}>
                        {r.bill_payment_status === "paid" ? "Đã TT" : "Chưa TT"}
                      </Tag>
                    </div>
                  )}
                  {r.manager_note && <div style={{ color: "#888", fontSize: 12, marginTop: 4 }}>Ghi chú: {r.manager_note}</div>}
                  {r.status === "approved" && r.bill_id && r.bill_payment_status !== "paid" && (
                    <Button
                      size="small"
                      type="primary"
                      danger
                      style={{ marginTop: 8 }}
                      onClick={() => setPayModal(r)}
                    >
                      Thanh toán
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </Space>
      )}

      {/* ── Modal gửi yêu cầu ── */}
      <Modal
        open={modalOpen}
        title={<><ExclamationCircleOutlined style={{ color: "#e60023" }} /> Yêu cầu cấp lại thẻ nội trú</>}
        onCancel={() => { setModalOpen(false); form.resetFields(); }}
        footer={null}
        destroyOnClose
      >
        <Alert
          type="warning"
          message="Thẻ cũ sẽ bị khóa ngay khi yêu cầu được duyệt. Có thể phát sinh phí cấp lại thẻ."
          style={{ marginBottom: 16 }}
          showIcon
        />
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="reason"
            label="Lý do cấp lại thẻ"
            rules={[{ required: true, message: "Vui lòng nhập lý do" }]}
          >
            <TextArea rows={4} placeholder="VD: Mất thẻ trong quá trình đi lại, thẻ bị hỏng..." maxLength={300} showCount />
          </Form.Item>
          <div style={{ textAlign: "right", gap: 8, display: "flex", justifyContent: "flex-end" }}>
            <Button onClick={() => { setModalOpen(false); form.resetFields(); }}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={submitting} danger>Gửi yêu cầu</Button>
          </div>
        </Form>
      </Modal>

      <Modal
        open={!!payModal}
        title="Thanh toán phí cấp lại thẻ"
        onCancel={() => setPayModal(null)}
        footer={null}
        width={420}
        destroyOnClose
      >
        {payModal && (
          <div style={{ textAlign: "center" }}>
            <p><strong>Nội dung:</strong> Phí cấp lại thẻ nội trú</p>
            <p>
              <strong>Tổng tiền:</strong>{" "}
              <span style={{ color: MAIN_RED }}>{formatMoney(payModal.bill_amount || payModal.fee_amount)}</span>
            </p>
            <Divider />
            <p style={{ fontWeight: 600 }}>Phương thức thanh toán</p>
            <p>Quét mã QR để thanh toán</p>
            <img src={qrImage} alt="QR thanh toán" style={{ width: 220, marginTop: 12 }} />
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
    </div>
  );
}
