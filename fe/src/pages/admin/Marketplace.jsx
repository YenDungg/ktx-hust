import { useCallback, useEffect, useState } from "react";
import {
  Table, Button, Tag, Modal, Form, Input, Card, Typography,
  Space, message, Tabs, Badge, Image, Descriptions, Row, Col
} from "antd";
import { ShopOutlined, CheckOutlined, CloseOutlined, EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import api from "../../api";

const { Title, Text } = Typography;
const { TextArea } = Input;

const statusConfig = {
  pending:  { color: "orange", label: "Chờ duyệt" },
  approved: { color: "green",  label: "Đang bán" },
  rejected: { color: "red",    label: "Bị từ chối" },
  sold:     { color: "blue",   label: "Đã bán" },
  hidden:   { color: "gray",   label: "Đã ẩn" },
};

const CATEGORIES = { electronics:"Điện tử", furniture:"Nội thất", books:"Sách vở", clothing:"Quần áo", other:"Khác" };
const CONDITIONS = { new:"Mới", good:"Còn tốt", used:"Đã dùng", worn:"Cũ/mòn" };

function parseImages(value) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function AdminMarketplace() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");
  const [detailModal, setDetailModal] = useState({ open: false, record: null });
  const [rejectModal, setRejectModal] = useState({ open: false, record: null });
  const [actingId, setActingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [rejectForm] = Form.useForm();

  const load = useCallback(async (tab) => {
    setLoading(true);
    try {
      const res = await api.marketplace.getAllAdmin(tab !== "all" ? { status: tab } : {});
      setData(res?.data || []);
    } catch (e) {
      setData([]);
      message.error(e.message || "Không tải được bài đăng");
    }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(activeTab); }, [activeTab, load]);

  const handleApprove = async (id) => {
    if (actingId) return;
    setActingId(id);
    try {
      await api.marketplace.approve(id);
      message.success("Đã duyệt bài đăng");
      load(activeTab);
    } catch (e) { message.error(e.message || "Duyệt thất bại"); }
    finally { setActingId(null); }
  };

  const handleReject = async (values) => {
    setSubmitting(true);
    try {
      await api.marketplace.reject(rejectModal.record.item_id, values);
      message.success("Đã từ chối bài đăng");
      setRejectModal({ open: false, record: null }); rejectForm.resetFields(); load(activeTab);
    } catch (e) { message.error(e.message || "Thất bại"); }
    finally { setSubmitting(false); }
  };

  const handleHide = async (id) => {
    if (actingId) return;
    setActingId(id);
    try {
      await api.marketplace.hide(id);
      message.success("Đã ẩn bài đăng");
      load(activeTab);
    } catch (e) { message.error(e.message || "Thất bại"); }
    finally { setActingId(null); }
  };

  const columns = [
    {
      title: "Ảnh", width: 70,
      render: (_, r) => {
        const imgs = parseImages(r.images);
        return imgs.length > 0
          ? <Image src={imgs[0]} width={48} height={48} style={{ objectFit: "cover", borderRadius: 6 }} />
          : <div style={{ width: 48, height: 48, background: "#f0f0f0", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}><ShopOutlined /></div>;
      },
    },
    { title: "Tiêu đề", dataIndex: "title", ellipsis: true },
    { title: "Người bán", dataIndex: "seller_name", width: 130, ellipsis: true },
    { title: "MSSV", dataIndex: "seller_code", width: 110 },
    {
      title: "Giá", dataIndex: "price", width: 110,
      render: v => <Text strong style={{ color: v === 0 ? "#52c41a" : "#e60023" }}>
        {v === 0 ? "Miễn phí" : `${Number(v).toLocaleString("vi-VN")}đ`}
      </Text>,
    },
    { title: "Danh mục", dataIndex: "category", width: 110, render: v => CATEGORIES[v] || v },
    { title: "Tình trạng", dataIndex: "condition", width: 100, render: v => CONDITIONS[v] || v },
    {
      title: "Ngày đăng", dataIndex: "created_at", width: 110,
      render: v => new Date(v).toLocaleDateString("vi-VN"),
    },
    {
      title: "Trạng thái", dataIndex: "status", width: 110,
      render: v => <Tag color={statusConfig[v]?.color}>{statusConfig[v]?.label}</Tag>,
    },
    {
      title: "Thao tác", width: 200,
      render: (_, r) => (
        <Space size={6}>
          <Button size="small" icon={<EyeOutlined />} onClick={() => setDetailModal({ open: true, record: r })} />
          {r.status === "pending" && (
            <>
              <Button size="small" type="primary" icon={<CheckOutlined />} loading={actingId === r.item_id} disabled={actingId !== null && actingId !== r.item_id} onClick={() => handleApprove(r.item_id)}>Duyệt</Button>
              <Button size="small" danger icon={<CloseOutlined />} onClick={() => { setRejectModal({ open: true, record: r }); rejectForm.resetFields(); }}>Từ chối</Button>
            </>
          )}
          {r.status === "approved" && (
            <Button size="small" icon={<EyeInvisibleOutlined />} loading={actingId === r.item_id} disabled={actingId !== null && actingId !== r.item_id} onClick={() => handleHide(r.item_id)}>Ẩn</Button>
          )}
        </Space>
      ),
    },
  ];

  const pending = data.filter(d => d.status === "pending").length;

  const tabItems = [
    { key: "pending",  label: <Badge count={pending} offset={[8,0]}>Chờ duyệt</Badge> },
    { key: "approved", label: "Đang bán" },
    { key: "rejected", label: "Từ chối" },
    { key: "sold",     label: "Đã bán" },
    { key: "all",      label: "Tất cả" },
  ];

  return (
    <div>
      <Title level={4}><ShopOutlined /> Kiểm duyệt Siêu thị KTX</Title>
      <Card>
        <Tabs activeKey={activeTab} items={tabItems} onChange={k => setActiveTab(k)} />
        <Table rowKey="item_id" dataSource={data} columns={columns} loading={loading}
          scroll={{ x: 1000 }} pagination={{ pageSize: 10, showTotal: t => `Tổng ${t}` }} />
      </Card>

      {/* Detail Modal */}
      <Modal open={detailModal.open} title="Chi tiết bài đăng"
        onCancel={() => setDetailModal({ open: false, record: null })}
        footer={
          detailModal.record?.status === "pending" ? (
            <Space>
              <Button type="primary" icon={<CheckOutlined />} loading={actingId === detailModal.record.item_id} onClick={() => { handleApprove(detailModal.record.item_id); setDetailModal({ open: false, record: null }); }}>Duyệt</Button>
              <Button danger icon={<CloseOutlined />} onClick={() => { setRejectModal({ open: true, record: detailModal.record }); setDetailModal({ open: false, record: null }); rejectForm.resetFields(); }}>Từ chối</Button>
              <Button onClick={() => setDetailModal({ open: false, record: null })}>Đóng</Button>
            </Space>
          ) : (
            <Button onClick={() => setDetailModal({ open: false, record: null })}>Đóng</Button>
          )
        }
        width={640}
      >
        {detailModal.record && (() => {
          const images = parseImages(detailModal.record.images);
          return (
            <>
              {images.length > 0 && (
                <Row gutter={8} style={{ marginBottom: 16 }}>
                  {images.map((img, i) => (
                    <Col key={i}><Image src={img} width={100} height={100} style={{ objectFit: "cover", borderRadius: 6 }} /></Col>
                  ))}
                </Row>
              )}
              <Descriptions column={1} bordered size="small">
                <Descriptions.Item label="Tiêu đề">{detailModal.record.title}</Descriptions.Item>
                <Descriptions.Item label="Mô tả">{detailModal.record.description || "—"}</Descriptions.Item>
                <Descriptions.Item label="Giá">{detailModal.record.price === 0 ? "Miễn phí" : `${Number(detailModal.record.price).toLocaleString("vi-VN")} VND`}</Descriptions.Item>
                <Descriptions.Item label="Tình trạng">{CONDITIONS[detailModal.record.condition]}</Descriptions.Item>
                <Descriptions.Item label="Danh mục">{CATEGORIES[detailModal.record.category]}</Descriptions.Item>
                <Descriptions.Item label="Người bán">{detailModal.record.seller_name} ({detailModal.record.seller_code})</Descriptions.Item>
                <Descriptions.Item label="Ngày đăng">{new Date(detailModal.record.created_at).toLocaleString("vi-VN")}</Descriptions.Item>
                {detailModal.record.reject_reason && <Descriptions.Item label="Lý do từ chối">{detailModal.record.reject_reason}</Descriptions.Item>}
              </Descriptions>
            </>
          );
        })()}
      </Modal>

      {/* Reject Modal */}
      <Modal open={rejectModal.open}
        title={<><CloseOutlined style={{ color: "#e60023" }} /> Từ chối bài đăng</>}
        onCancel={() => { setRejectModal({ open: false, record: null }); rejectForm.resetFields(); }}
        footer={null} destroyOnClose>
        <Form form={rejectForm} layout="vertical" onFinish={handleReject}>
          <Form.Item name="reject_reason" label="Lý do từ chối" rules={[{ required: true, message: "Nhập lý do" }]}>
            <TextArea rows={4} placeholder="VD: Hình ảnh không phù hợp, sản phẩm vi phạm nội quy..." maxLength={300} showCount />
          </Form.Item>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => { setRejectModal({ open: false, record: null }); rejectForm.resetFields(); }}>Hủy</Button>
            <Button danger htmlType="submit" loading={submitting}>Xác nhận từ chối</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
