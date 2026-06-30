import { useEffect, useState } from "react";
import {
  Card, Button, Tag, Table, Modal, Form, Input, Select,
  Typography, Space, message, Alert
} from "antd";
import { CarOutlined, PlusOutlined } from "@ant-design/icons";
import api from "../../api";
import qrImage from "../../assets/qr-thanhtoan.jpg";

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const MAIN_RED = "#cf0624";

const formatMoney = (value) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;

const statusConfig = {
  pending:   { color: "orange", label: "Chờ duyệt" },
  pending_payment: { color: "volcano", label: "Chờ thanh toán" },
  active:    { color: "green",  label: "Đang hoạt động" },
  expired:   { color: "gray",   label: "Hết hạn" },
  rejected:  { color: "red",    label: "Từ chối" },
  cancelled: { color: "default",label: "Đã hủy" },
};

export default function StudentParking() {
  const [parkings, setParkings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registerModal, setRegisterModal] = useState(false);
  const [extendModal, setExtendModal] = useState({ open: false, record: null });
  const [payModal, setPayModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [form] = Form.useForm();
  const [extendForm] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.parking.getMyParking();
      setParkings(res?.data || []);
    } catch { setParkings([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleRegister = async (values) => {
    setSubmitting(true);
    try {
      await api.parking.register(values);
      message.success("Đăng ký gửi xe thành công! Chờ ban quản lý duyệt.");
      setRegisterModal(false);
      form.resetFields();
      load();
    } catch (e) {
      message.error(e.message || "Đăng ký thất bại");
    } finally { setSubmitting(false); }
  };

  const handleExtend = async (values) => {
    setSubmitting(true);
    try {
      await api.parking.extend(extendModal.record.parking_id, values);
      message.success("Hóa đơn gia hạn đã được tạo. Vui lòng thanh toán để cập nhật hạn vé.");
      setExtendModal({ open: false, record: null });
      extendForm.resetFields();
      load();
    } catch (e) {
      message.error(e.message || "Gia hạn thất bại");
    } finally { setSubmitting(false); }
  };

  const handleCancel = (record) => {
    Modal.confirm({
      title: "Hủy đăng ký gửi xe?",
      content: record.bill_id && record.bill_payment_status !== "paid"
        ? `Biển số ${record.license_plate}: hóa đơn chưa thanh toán sẽ bị xóa. Hành động này không thể hoàn tác.`
        : `Biển số ${record.license_plate}: đăng ký sẽ bị hủy. Hành động này không thể hoàn tác.`,
      okText: "Hủy đăng ký",
      okButtonProps: { danger: true },
      cancelText: "Đóng",
      onOk: async () => {
        try {
          await api.parking.cancel(record.parking_id);
          message.success("Đã hủy đăng ký");
          load();
        } catch (e) {
          message.error(e.message || "Hủy thất bại");
        }
      },
    });
  };

  const handlePay = async () => {
    if (!payModal) return;
    setPaying(true);
    try {
      await api.bills.pay(payModal.bill_id, "transfer");
      message.success("Thanh toán phí gửi xe thành công");
      setPayModal(null);
      await load();
    } catch (e) {
      message.error(e.message || "Thanh toán thất bại");
    } finally {
      setPaying(false);
    }
  };

  const hasActiveOrPending = parkings.some((p) => ["pending","pending_payment","active"].includes(p.status));

  const columns = [
    { title: "Biển số", dataIndex: "license_plate", render: (v) => <code style={{ fontWeight: 700 }}>{v}</code> },
    { title: "Loại xe", dataIndex: "vehicle_type" },
    { title: "Màu", dataIndex: "color", render: (v) => v || "—" },
    {
      title: "Hiệu lực đến",
      dataIndex: "valid_until",
      render: (v) => v ? new Date(v).toLocaleDateString("vi-VN") : "—",
    },
    {
      title: "Trạng thái", dataIndex: "status", width: 130,
      render: (v) => <Tag color={statusConfig[v]?.color}>{statusConfig[v]?.label || v}</Tag>,
    },
    {
      title: "Phí gửi xe", dataIndex: "bill_payment_status",
      render: (v, r) => r.bill_amount ? (
        <span>
          {Number(r.bill_amount).toLocaleString("vi-VN")}đ{" "}
          <Tag color={v === "paid" ? "green" : "volcano"} style={{ fontSize: 11 }}>
            {v === "paid" ? "Đã TT" : "Chưa TT"}
          </Tag>
        </span>
      ) : "—",
    },
    {
      title: "Thao tác", width: 160,
      render: (_, r) => (
        <Space>
          {r.status === "active" && (
            <Button size="small" type="primary" onClick={() => { setExtendModal({ open: true, record: r }); extendForm.resetFields(); }}>
              Gia hạn
            </Button>
          )}
          {r.bill_id && r.bill_payment_status !== "paid" && ["pending_payment", "active"].includes(r.status) && (
            <Button size="small" danger onClick={() => setPayModal(r)}>Thanh toán</Button>
          )}
          {["pending", "pending_payment"].includes(r.status) && (
            <Button size="small" danger onClick={() => handleCancel(r)}>Hủy</Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <Title level={3} style={{ margin: 0 }}><CarOutlined /> Quản lý gửi xe</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => { setRegisterModal(true); form.resetFields(); }}
          disabled={hasActiveOrPending}
        >
          Đăng ký gửi xe
        </Button>
      </div>

      {hasActiveOrPending && (
        <Alert type="info" message="Bạn đang có vé xe đang hoạt động, chờ duyệt hoặc chờ thanh toán." style={{ marginBottom: 16 }} showIcon />
      )}

      {/* Active card */}
      {parkings.filter(p => p.status === "active").map(p => (
        <Card
          key={p.parking_id}
          style={{
            background: "linear-gradient(135deg, #134e5e, #71b280)",
            borderRadius: 12, color: "#fff", marginBottom: 20,
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          }}
          bordered={false}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div>
              <Text style={{ color: "rgba(255,255,255,0.7)", fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>Vé gửi xe đang hoạt động</Text>
              <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 3, color: "#fff", fontFamily: "monospace", marginTop: 6 }}>
                {p.license_plate}
              </div>
              <div style={{ color: "rgba(255,255,255,0.8)", marginTop: 4 }}>{p.vehicle_type} {p.color ? `– ${p.color}` : ""}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 11 }}>HIỆU LỰC ĐẾN</div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>
                {p.valid_until ? new Date(p.valid_until).toLocaleDateString("vi-VN") : "—"}
              </div>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 11, marginTop: 8 }}>PHÍ THÁNG</div>
              <div style={{ color: "#fff", fontWeight: 600 }}>{Number(p.monthly_fee).toLocaleString("vi-VN")} VND</div>
            </div>
          </div>
        </Card>
      ))}

      <Card>
        <Table rowKey="parking_id" dataSource={parkings} columns={columns} loading={loading} pagination={false} scroll={{ x: 700 }} />
      </Card>

      <Modal
        open={!!payModal}
        title="Thanh toán phí gửi xe"
        onCancel={() => setPayModal(null)}
        footer={null}
        width={420}
        destroyOnClose
      >
        {payModal && (
          <div style={{ textAlign: "center" }}>
            <p><strong>Biển số:</strong> {payModal.license_plate}</p>
            <p><strong>Nội dung:</strong> Phí gửi xe</p>
            <p>
              <strong>Tổng tiền:</strong>{" "}
              <span style={{ color: MAIN_RED }}>{formatMoney(payModal.bill_amount)}</span>
            </p>
            <hr />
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

      {/* Register Modal */}
      <Modal
        open={registerModal}
        title={<><CarOutlined /> Đăng ký gửi xe</>}
        onCancel={() => { setRegisterModal(false); form.resetFields(); }}
        footer={null} destroyOnClose
      >
        <Alert type="info" message={`Phí gửi xe: 50.000 VND/tháng. Hóa đơn sẽ được tạo sau khi được duyệt.`} style={{ marginBottom: 16 }} showIcon />
        <Form form={form} layout="vertical" onFinish={handleRegister}>
          <Form.Item name="license_plate" label="Biển số xe" rules={[{ required: true, message: "Nhập biển số" }]}>
            <Input placeholder="VD: 51A-12345" style={{ textTransform: "uppercase" }} />
          </Form.Item>
          <Form.Item name="vehicle_type" label="Loại xe" rules={[{ required: true, message: "Chọn loại xe" }]}>
            <Select placeholder="Chọn loại xe">
              <Option value="Xe máy">Xe máy</Option>
              <Option value="Xe đạp">Xe đạp</Option>
              <Option value="Xe điện">Xe điện</Option>
            </Select>
          </Form.Item>
          <Form.Item name="color" label="Màu xe">
            <Input placeholder="VD: Đỏ, Trắng..." />
          </Form.Item>
          <Form.Item name="brand" label="Hãng xe">
            <Input placeholder="VD: Honda, Yamaha, Giant..." />
          </Form.Item>
          <Form.Item name="reason" label="Lý do đăng ký">
            <TextArea rows={3} placeholder="Lý do cần gửi xe tại KTX..." maxLength={200} showCount />
          </Form.Item>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => { setRegisterModal(false); form.resetFields(); }}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>Gửi đăng ký</Button>
          </div>
        </Form>
      </Modal>

      {/* Extend Modal */}
      <Modal
        open={extendModal.open}
        title="Gia hạn vé xe"
        onCancel={() => { setExtendModal({ open: false, record: null }); extendForm.resetFields(); }}
        footer={null} destroyOnClose
      >
        {extendModal.record && (
          <Alert
            type="info"
            message={`Phí gia hạn: 50.000 VND/tháng × số tháng chọn`}
            style={{ marginBottom: 16 }} showIcon
          />
        )}
        <Form form={extendForm} layout="vertical" onFinish={handleExtend} initialValues={{ months: 1 }}>
          <Form.Item name="months" label="Số tháng gia hạn" rules={[{ required: true }]}>
            <Select>
              {[1,2,3,4,5,6].map(n => (
                <Option key={n} value={n}>{n} tháng – {(50000 * n).toLocaleString("vi-VN")} VND</Option>
              ))}
            </Select>
          </Form.Item>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => { setExtendModal({ open: false, record: null }); extendForm.resetFields(); }}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>Xác nhận gia hạn</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
