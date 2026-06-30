import { useEffect, useState } from "react";
import {
  Table, Button, Tag, Modal, Form, InputNumber, Input, Descriptions,
  Card, Typography, Space, message, Tabs, Badge
} from "antd";
import {
  CreditCardOutlined, CheckOutlined, CloseOutlined, EyeOutlined
} from "@ant-design/icons";
import api from "../../api";

const { Title, Text } = Typography;
const { TextArea } = Input;

const requestStatus = (record) => {
  if (record.status === "pending") return { color: "orange", label: "Chờ duyệt" };
  if (record.status === "rejected") return { color: "red", label: "Từ chối" };
  if (record.fee_amount > 0 && record.bill_payment_status !== "paid") {
    return { color: "volcano", label: "Đã duyệt - Chờ thanh toán" };
  }
  return { color: "green", label: "Đã thanh toán/Đã cấp thẻ" };
};

export default function AdminCards() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailModal, setDetailModal] = useState({ open: false, record: null });
  const [approveModal, setApproveModal] = useState({ open: false, record: null });
  const [rejectModal, setRejectModal] = useState({ open: false, record: null });
  const [form] = Form.useForm();
  const [rejectForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState("pending");
  const [submitting, setSubmitting] = useState(false);

  const load = async (status) => {
    setLoading(true);
    try {
      const res = await api.cards.getAllRequests(status !== "all" ? status : undefined);
      setRequests(res?.data || []);
    } catch { setRequests([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(activeTab); }, [activeTab]);

  const handleApprove = async (values) => {
    setSubmitting(true);
    try {
      await api.cards.approveRequest(approveModal.record.request_id, {
        fee_amount: values.fee_amount || 0,
        manager_note: values.manager_note,
      });
      message.success("Đã duyệt yêu cầu cấp lại thẻ");
      setApproveModal({ open: false, record: null });
      form.resetFields();
      load(activeTab);
    } catch (e) {
      message.error(e.message || "Duyệt thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (values) => {
    setSubmitting(true);
    try {
      await api.cards.rejectRequest(rejectModal.record.request_id, { manager_note: values.manager_note });
      message.success("Đã từ chối yêu cầu");
      setRejectModal({ open: false, record: null });
      rejectForm.resetFields();
      load(activeTab);
    } catch (e) {
      message.error(e.message || "Thao tác thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { title: "Sinh viên", dataIndex: "full_name", ellipsis: true },
    { title: "MSSV", dataIndex: "student_code", width: 120 },
    {
      title: "Thẻ hiện tại",
      dataIndex: "current_card_number",
      width: 160,
      render: (v, r) => v ? (
        <span>
          <code style={{ fontSize: 12 }}>{v}</code>{" "}
          <Tag color={r.card_status === "active" ? "green" : "red"} style={{ marginLeft: 4, fontSize: 11 }}>
            {r.card_status === "active" ? "Hoạt động" : "Đã khóa"}
          </Tag>
        </span>
      ) : <Text type="secondary">—</Text>,
    },
    { title: "Lý do", dataIndex: "reason", ellipsis: true },
    {
      title: "Ngày gửi", dataIndex: "created_at", width: 130,
      render: (v) => new Date(v).toLocaleDateString("vi-VN"),
    },
    {
      title: "Phí",
      dataIndex: "fee_amount",
      width: 110,
      render: (v, r) => r.status === "approved" && v > 0 ? (
        <span>
          {Number(v).toLocaleString("vi-VN")}đ{" "}
          <Tag color={r.bill_payment_status === "paid" ? "green" : "volcano"} style={{ fontSize: 11 }}>
            {r.bill_payment_status === "paid" ? "Đã TT" : "Chưa TT"}
          </Tag>
        </span>
      ) : v > 0 ? `${Number(v).toLocaleString("vi-VN")}đ` : "Miễn phí",
    },
    {
      title: "Trạng thái", dataIndex: "status", width: 120,
      render: (_, r) => <Tag color={requestStatus(r).color}>{requestStatus(r).label}</Tag>,
    },
    {
      title: "Thao tác", width: 200,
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
        </Space>
      ),
    },
  ];

  const tabItems = [
    { key: "pending",  label: <Badge count={requests.filter(r => r.status === "pending").length} offset={[8, 0]}>Chờ duyệt</Badge> },
    { key: "approved", label: "Đã duyệt" },
    { key: "rejected", label: "Từ chối" },
    { key: "all",      label: "Tất cả" },
  ];

  return (
    <div>
      <Title level={4}><CreditCardOutlined /> Quản lý thẻ nội trú</Title>

      <Card>
        <Tabs
          activeKey={activeTab}
          items={tabItems}
          onChange={(k) => { setActiveTab(k); }}
        />
        <Table
          rowKey="request_id"
          dataSource={requests}
          columns={columns}
          loading={loading}
          scroll={{ x: 900 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Tổng ${t}` }}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        open={detailModal.open}
        title="Chi tiết yêu cầu cấp lại thẻ"
        onCancel={() => setDetailModal({ open: false, record: null })}
        footer={<Button onClick={() => setDetailModal({ open: false, record: null })}>Đóng</Button>}
      >
        {detailModal.record && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Sinh viên">{detailModal.record.full_name}</Descriptions.Item>
            <Descriptions.Item label="MSSV">{detailModal.record.student_code}</Descriptions.Item>
            <Descriptions.Item label="Thẻ hiện tại">{detailModal.record.current_card_number || "—"}</Descriptions.Item>
            <Descriptions.Item label="Lý do">{detailModal.record.reason}</Descriptions.Item>
            <Descriptions.Item label="Ghi chú quản lý">{detailModal.record.manager_note || "—"}</Descriptions.Item>
            <Descriptions.Item label="Phí">{detailModal.record.fee_amount > 0 ? `${Number(detailModal.record.fee_amount).toLocaleString("vi-VN")} VND` : "Miễn phí"}</Descriptions.Item>
            <Descriptions.Item label="Ngày gửi">{new Date(detailModal.record.created_at).toLocaleString("vi-VN")}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* Approve Modal */}
      <Modal
        open={approveModal.open}
        title={<><CheckOutlined style={{ color: "#52c41a" }} /> Duyệt yêu cầu cấp lại thẻ</>}
        onCancel={() => { setApproveModal({ open: false, record: null }); form.resetFields(); }}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleApprove}>
          <Form.Item name="fee_amount" label="Phí cấp lại thẻ (VND)" initialValue={0}>
            <InputNumber
              min={0} step={1000}
              formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              parser={(v) => v.replace(/,/g, "")}
              style={{ width: "100%" }}
              placeholder="0 = miễn phí"
            />
          </Form.Item>
          <Form.Item name="manager_note" label="Ghi chú">
            <TextArea rows={3} placeholder="Ghi chú gửi sinh viên..." maxLength={200} showCount />
          </Form.Item>
          <div style={{ textAlign: "right", display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => { setApproveModal({ open: false, record: null }); form.resetFields(); }}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>Xác nhận duyệt</Button>
          </div>
        </Form>
      </Modal>

      {/* Reject Modal */}
      <Modal
        open={rejectModal.open}
        title={<><CloseOutlined style={{ color: "#e60023" }} /> Từ chối yêu cầu</>}
        onCancel={() => { setRejectModal({ open: false, record: null }); rejectForm.resetFields(); }}
        footer={null}
        destroyOnClose
      >
        <Form form={rejectForm} layout="vertical" onFinish={handleReject}>
          <Form.Item name="manager_note" label="Lý do từ chối" rules={[{ required: true, message: "Vui lòng nhập lý do" }]}>
            <TextArea rows={4} placeholder="Nhập lý do từ chối..." maxLength={300} showCount />
          </Form.Item>
          <div style={{ textAlign: "right", display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => { setRejectModal({ open: false, record: null }); rejectForm.resetFields(); }}>Hủy</Button>
            <Button danger htmlType="submit" loading={submitting}>Xác nhận từ chối</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
