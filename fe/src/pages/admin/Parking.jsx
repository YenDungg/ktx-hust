import { useEffect, useState } from "react";
import {
  Table, Button, Tag, Modal, Form, Input, Select, InputNumber,
  Card, Typography, Space, message, Tabs, Badge, Descriptions
} from "antd";
import { CarOutlined, CheckOutlined, CloseOutlined, EyeOutlined } from "@ant-design/icons";
import api from "../../api";

const { Title } = Typography;
const { TextArea } = Input;

const statusColors = { pending:"orange", pending_payment:"volcano", active:"green", expired:"gray", rejected:"red", cancelled:"default" };
const statusLabels = { pending:"Chờ duyệt", pending_payment:"Chờ thanh toán", active:"Hoạt động", expired:"Hết hạn", rejected:"Từ chối", cancelled:"Đã hủy" };

export default function AdminParking() {
  const [data, setData] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");
  const [detailModal, setDetailModal] = useState({ open: false, record: null });
  const [approveModal, setApproveModal] = useState({ open: false, record: null });
  const [rejectModal, setRejectModal] = useState({ open: false, record: null });
  const [logModal, setLogModal] = useState({ open: false, record: null });
  const [form] = Form.useForm();
  const [rejectForm] = Form.useForm();
  const [logForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const load = async (tab) => {
    setLoading(true);
    try {
      if (tab === "logs") {
        const res = await api.parking.getLogs();
        setLogs(res?.data || []);
      } else {
        const res = await api.parking.getAll(tab !== "all" ? tab : undefined);
        setData(res?.data || []);
      }
    } catch {
      setData([]);
      setLogs([]);
    }
    finally { setLoading(false); }
  };

  useEffect(() => { load(activeTab); }, [activeTab]);

  const handleApprove = async (values) => {
    setSubmitting(true);
    try {
      await api.parking.approve(approveModal.record.parking_id, values);
      message.success("Đã duyệt đăng ký gửi xe");
      setApproveModal({ open: false, record: null }); form.resetFields(); load(activeTab);
    } catch (e) { message.error(e.message || "Duyệt thất bại"); }
    finally { setSubmitting(false); }
  };

  const handleReject = async (values) => {
    setSubmitting(true);
    try {
      await api.parking.reject(rejectModal.record.parking_id, values);
      message.success("Đã từ chối"); setRejectModal({ open: false, record: null }); rejectForm.resetFields(); load(activeTab);
    } catch (e) { message.error(e.message || "Thất bại"); }
    finally { setSubmitting(false); }
  };

  const handleLog = async (values) => {
    setSubmitting(true);
    try {
      await api.parking.logAction(logModal.record.parking_id, values);
      message.success("Đã ghi nhận lịch sử ra/vào");
      setLogModal({ open: false, record: null });
      logForm.resetFields();
      load(activeTab);
    } catch (e) {
      message.error(e.message || "Ghi nhận thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { title: "Sinh viên", dataIndex: "full_name", ellipsis: true },
    { title: "MSSV", dataIndex: "student_code", width: 110 },
    { title: "Biển số", dataIndex: "license_plate", render: v => <code style={{ fontWeight: 700 }}>{v}</code> },
    { title: "Loại xe", dataIndex: "vehicle_type", width: 100 },
    {
      title: "Hiệu lực đến", dataIndex: "valid_until", width: 130,
      render: v => v ? new Date(v).toLocaleDateString("vi-VN") : "—",
    },
    {
      title: "Phí / Thanh toán", width: 150,
      render: (_, r) => r.bill_amount ? (
        <span>
          {Number(r.bill_amount).toLocaleString("vi-VN")}đ{" "}
          <Tag color={r.bill_payment_status === "paid" ? "green" : "volcano"} style={{ fontSize: 11 }}>
            {r.bill_payment_status === "paid" ? "Đã TT" : "Chưa TT"}
          </Tag>
        </span>
      ) : "—",
    },
    {
      title: "Trạng thái", dataIndex: "status", width: 110,
      render: v => <Tag color={statusColors[v]}>{statusLabels[v] || v}</Tag>,
    },
    {
      title: "Thao tác", width: 180,
      render: (_, r) => (
        <Space size={6}>
          <Button size="small" icon={<EyeOutlined />} onClick={() => setDetailModal({ open: true, record: r })} />
          {r.status === "pending" && (
            <>
              <Button size="small" type="primary" icon={<CheckOutlined />}
                onClick={() => { setApproveModal({ open: true, record: r }); form.resetFields(); }}>Duyệt</Button>
              <Button size="small" danger icon={<CloseOutlined />}
                onClick={() => { setRejectModal({ open: true, record: r }); rejectForm.resetFields(); }}>Từ chối</Button>
            </>
          )}
          {r.status === "active" && (
            <Button size="small" onClick={() => { setLogModal({ open: true, record: r }); logForm.resetFields(); }}>
              Ra/vào
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const logColumns = [
    { title: "Thời gian", dataIndex: "logged_at", width: 170, render: v => new Date(v).toLocaleString("vi-VN") },
    { title: "Sinh viên", dataIndex: "full_name", ellipsis: true },
    { title: "MSSV", dataIndex: "student_code", width: 110 },
    { title: "Biển số", dataIndex: "license_plate", width: 130, render: v => <code style={{ fontWeight: 700 }}>{v}</code> },
    { title: "Loại xe", dataIndex: "vehicle_type", width: 100 },
    { title: "Hành động", dataIndex: "action", width: 110, render: v => <Tag color={v === "enter" ? "green" : "blue"}>{v === "enter" ? "Vào bãi" : "Ra bãi"}</Tag> },
    { title: "Ghi chú", dataIndex: "note", ellipsis: true, render: v => v || "—" },
  ];

  const tabItems = [
    { key: "pending",  label: <Badge count={data.filter(d=>d.status==="pending").length} offset={[8,0]}>Chờ duyệt</Badge> },
    { key: "pending_payment", label: "Chờ thanh toán" },
    { key: "active",   label: "Đang hoạt động" },
    { key: "rejected", label: "Từ chối" },
    { key: "logs",     label: "Lịch sử ra/vào" },
    { key: "all",      label: "Tất cả" },
  ];

  return (
    <div>
      <Title level={4}><CarOutlined /> Quản lý đăng ký gửi xe</Title>
      <Card>
        <Tabs activeKey={activeTab} items={tabItems} onChange={k => setActiveTab(k)} />
        {activeTab === "logs" ? (
          <Table rowKey="log_id" dataSource={logs} columns={logColumns} loading={loading}
            scroll={{ x: 900 }} pagination={{ pageSize: 10, showTotal: t => `Tổng ${t}` }} />
        ) : (
          <Table rowKey="parking_id" dataSource={data} columns={columns} loading={loading}
            scroll={{ x: 900 }} pagination={{ pageSize: 10, showTotal: t => `Tổng ${t}` }} />
        )}
      </Card>

      {/* Detail */}
      <Modal open={detailModal.open} title="Chi tiết đăng ký gửi xe"
        onCancel={() => setDetailModal({ open: false, record: null })}
        footer={<Button onClick={() => setDetailModal({ open: false, record: null })}>Đóng</Button>}>
        {detailModal.record && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Sinh viên">{detailModal.record.full_name}</Descriptions.Item>
            <Descriptions.Item label="MSSV">{detailModal.record.student_code}</Descriptions.Item>
            <Descriptions.Item label="Biển số">{detailModal.record.license_plate}</Descriptions.Item>
            <Descriptions.Item label="Loại xe">{detailModal.record.vehicle_type}</Descriptions.Item>
            <Descriptions.Item label="Màu">{detailModal.record.color || "—"}</Descriptions.Item>
            <Descriptions.Item label="Hãng">{detailModal.record.brand || "—"}</Descriptions.Item>
            <Descriptions.Item label="Lý do">{detailModal.record.reason || "—"}</Descriptions.Item>
            <Descriptions.Item label="Ghi chú quản lý">{detailModal.record.note || "—"}</Descriptions.Item>
            <Descriptions.Item label="Ngày đăng ký">{new Date(detailModal.record.created_at).toLocaleString("vi-VN")}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* Approve Modal */}
      <Modal open={approveModal.open}
        title={<><CheckOutlined style={{ color: "#52c41a" }} /> Duyệt đăng ký gửi xe</>}
        onCancel={() => { setApproveModal({ open: false, record: null }); form.resetFields(); }}
        footer={null} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={handleApprove} initialValues={{ months: 1 }}>
          <Form.Item name="months" label="Số tháng cấp vé" rules={[{ required: true }]}>
            <Select>
              {[1,2,3,4,5,6].map(n => (
                <Select.Option key={n} value={n}>{n} tháng – {(50000*n).toLocaleString("vi-VN")} VND</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="note" label="Ghi chú">
            <TextArea rows={3} maxLength={200} showCount />
          </Form.Item>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => { setApproveModal({ open: false, record: null }); form.resetFields(); }}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>Xác nhận duyệt</Button>
          </div>
        </Form>
      </Modal>

      {/* Reject Modal */}
      <Modal open={rejectModal.open}
        title={<><CloseOutlined style={{ color: "#e60023" }} /> Từ chối đăng ký</>}
        onCancel={() => { setRejectModal({ open: false, record: null }); rejectForm.resetFields(); }}
        footer={null} destroyOnClose>
        <Form form={rejectForm} layout="vertical" onFinish={handleReject}>
          <Form.Item name="note" label="Lý do từ chối" rules={[{ required: true, message: "Nhập lý do" }]}>
            <TextArea rows={4} maxLength={300} showCount />
          </Form.Item>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => { setRejectModal({ open: false, record: null }); rejectForm.resetFields(); }}>Hủy</Button>
            <Button danger htmlType="submit" loading={submitting}>Xác nhận từ chối</Button>
          </div>
        </Form>
      </Modal>

      {/* Log Modal */}
      <Modal open={logModal.open}
        title="Ghi nhận ra/vào bãi xe"
        onCancel={() => { setLogModal({ open: false, record: null }); logForm.resetFields(); }}
        footer={null} destroyOnClose>
        <Form form={logForm} layout="vertical" onFinish={handleLog} initialValues={{ action: "enter" }}>
          <Form.Item label="Biển số">
            <Input value={logModal.record?.license_plate || ""} disabled />
          </Form.Item>
          <Form.Item name="action" label="Hành động" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="enter">Vào bãi</Select.Option>
              <Select.Option value="exit">Ra bãi</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="note" label="Ghi chú">
            <TextArea rows={3} maxLength={200} showCount />
          </Form.Item>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => { setLogModal({ open: false, record: null }); logForm.resetFields(); }}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>Ghi nhận</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
