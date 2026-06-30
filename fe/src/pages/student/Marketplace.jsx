import { useCallback, useEffect, useState } from "react";
import {
  Card, Button, Input, Select, Tag, Modal, Form, Upload,
  Typography, Row, Col, Badge, Tabs, message, Empty, Spin,
  InputNumber, Avatar, List, Divider, Carousel
} from "antd";
import {
  ShopOutlined, PlusOutlined, HeartOutlined,
  DeleteOutlined, CheckCircleOutlined, EyeOutlined, SendOutlined,
  PhoneOutlined, HomeOutlined, UserOutlined
} from "@ant-design/icons";
import { useSearchParams } from "react-router-dom";
import api from "../../api";

const { Title, Text, Paragraph } = Typography;
const { TextArea, Search } = Input;
const { Option } = Select;

const MAX_IMAGES = 3;
const MAX_IMAGE_BYTES = 1.2 * 1024 * 1024;
const MAX_TOTAL_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_MAX_EDGE = 1000;

const CATEGORIES = [
  { value: "electronics", label: "Điện tử" },
  { value: "furniture",   label: "Nội thất" },
  { value: "books",       label: "Sách vở" },
  { value: "clothing",    label: "Quần áo" },
  { value: "other",       label: "Khác" },
];

const CONDITIONS = [
  { value: "new",  label: "Mới", color: "green" },
  { value: "good", label: "Còn tốt", color: "blue" },
  { value: "used", label: "Đã dùng", color: "orange" },
  { value: "worn", label: "Cũ/mòn",  color: "red" },
];

const statusConfig = {
  pending:  { color: "orange", label: "Chờ duyệt" },
  approved: { color: "green",  label: "Đang bán" },
  rejected: { color: "red",    label: "Bị từ chối" },
  sold:     { color: "blue",   label: "Đã bán" },
  hidden:   { color: "gray",   label: "Đã ẩn" },
};

function parseImages(value) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function estimateDataUrlBytes(dataUrl) {
  const base64 = String(dataUrl || "").split(",")[1] || "";
  return Math.ceil((base64.length * 3) / 4);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target.result);
    reader.onerror = () => reject(new Error("Không đọc được ảnh"));
    reader.readAsDataURL(file);
  });
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("File ảnh không hợp lệ"));
    image.src = dataUrl;
  });
}

async function compressImageFile(file) {
  if (!file.type?.startsWith("image/")) throw new Error("Chỉ hỗ trợ file ảnh");
  const dataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(dataUrl);
  const attempts = [
    { maxEdge: IMAGE_MAX_EDGE, quality: 0.75 },
    { maxEdge: 850, quality: 0.68 },
    { maxEdge: 700, quality: 0.6 },
  ];

  for (const attempt of attempts) {
    const scale = Math.min(1, attempt.maxEdge / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const compressed = canvas.toDataURL("image/jpeg", attempt.quality);
    if (estimateDataUrlBytes(compressed) <= MAX_IMAGE_BYTES) return compressed;
  }
  throw new Error("Ảnh quá lớn. Vui lòng chọn ảnh nhỏ hơn hoặc crop lại ảnh.");
}

function ItemCard({ item, onClick, mine = false, onInterests, onDelete }) {
  const images = parseImages(item.images);
  return (
    <Card
      hoverable
      cover={
        <div onClick={() => onClick && onClick(item)} style={{ cursor: "pointer" }}>
          {images.length > 0 ? (
            <img alt={item.title} src={images[0]} style={{ height: 180, width: "100%", objectFit: "cover", borderRadius: "8px 8px 0 0" }} />
          ) : (
            <div style={{ height: 180, background: "#f0f2f5", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "8px 8px 0 0" }}>
              <ShopOutlined style={{ fontSize: 40, color: "#bbb" }} />
            </div>
          )}
        </div>
      }
      style={{ borderRadius: 8, overflow: "hidden" }}
      bodyStyle={{ padding: 12 }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
        <Text strong ellipsis style={{ maxWidth: "70%", fontSize: 14, cursor: "pointer" }} onClick={() => onClick && onClick(item)}>
          {item.title}
        </Text>
        {mine && <Tag color={statusConfig[item.status]?.color}>{statusConfig[item.status]?.label}</Tag>}
      </div>
      <div style={{ fontSize: 18, fontWeight: 700, color: item.price === 0 ? "#52c41a" : "#e60023", marginBottom: 4 }}>
        {item.price === 0 ? "Miễn phí" : `${Number(item.price).toLocaleString("vi-VN")} đ`}
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
        <Tag color={CONDITIONS.find(c => c.value === item.condition)?.color || "default"} style={{ fontSize: 11 }}>
          {CONDITIONS.find(c => c.value === item.condition)?.label}
        </Tag>
        <Tag style={{ fontSize: 11 }}>{CATEGORIES.find(c => c.value === item.category)?.label}</Tag>
      </div>

      {!mine && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, color: "#888", marginTop: 8 }}>
          <span><UserOutlined /> {item.seller_name}</span>
          {item.interest_count > 0 && <span>{item.interest_count} quan tâm</span>}
        </div>
      )}

      {mine && item.status === "rejected" && item.reject_reason && (
        <div style={{ fontSize: 12, color: "#cf1322", marginBottom: 8 }}>
          Lý do từ chối: {item.reject_reason}
        </div>
      )}

      {mine && (
        <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
          {item.status === "pending" && (
            <Button size="small" danger icon={<DeleteOutlined />} onClick={() => onDelete(item)}>Xóa</Button>
          )}
          {item.status === "approved" && (
            <Badge count={item.interest_count}>
              <Button size="small" icon={<EyeOutlined />} onClick={() => onInterests(item)}>Người quan tâm</Button>
            </Badge>
          )}
        </div>
      )}
    </Card>
  );
}

export default function Marketplace() {
  const [items, setItems] = useState([]);
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("browse");
  const [filters, setFilters] = useState({ search: "", category: "" });
  const [searchParams, setSearchParams] = useSearchParams();
  const itemQuery = searchParams.get("item");
  const tabQuery = searchParams.get("tab");

  const [postModal, setPostModal] = useState(false);
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();
  const [interestForm] = Form.useForm();

  // Xem chi tiết
  const [detailModal, setDetailModal] = useState({ open: false, data: null, loading: false });
  const [showInterestInput, setShowInterestInput] = useState(false);

  // Xem người quan tâm (seller)
  const [interestsList, setInterestsList] = useState({ open: false, item: null, data: [] });
  const [confirmingId, setConfirmingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      const [browseRes, myRes] = await Promise.all([
        api.marketplace.getAll(params),
        api.marketplace.getMyItems(),
      ]);
      setItems(browseRes?.data || []);
      setMyItems(myRes?.data || []);
    } catch (e) {
      message.error(e.message || "Không tải được dữ liệu siêu thị");
    } finally { setLoading(false); }
  }, [filters.category, filters.search]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (tabQuery === "mine") setActiveTab("mine");
    if (!itemQuery) return undefined;

    let cancelled = false;
    setDetailModal({ open: true, data: null, loading: true });
    setShowInterestInput(false);
    interestForm.resetFields();

    api.marketplace.getItemDetail(itemQuery)
      .then((res) => {
        if (!cancelled) setDetailModal({ open: true, data: res.data, loading: false });
      })
      .catch((e) => {
        if (!cancelled) {
          message.error(e.message || "Lỗi tải chi tiết");
          setDetailModal({ open: false, data: null, loading: false });
        }
      })
      .finally(() => {
        if (!cancelled) setSearchParams({}, { replace: true });
      });

    return () => { cancelled = true; };
  }, [interestForm, itemQuery, setSearchParams, tabQuery]);

  const handleImageUpload = async (file) => {
    if (images.length >= MAX_IMAGES) {
      message.warning(`Tối đa ${MAX_IMAGES} ảnh`);
      return Upload.LIST_IGNORE;
    }
    try {
      const compressed = await compressImageFile(file);
      const currentTotal = images.reduce((sum, img) => sum + estimateDataUrlBytes(img), 0);
      if (currentTotal + estimateDataUrlBytes(compressed) > MAX_TOTAL_IMAGE_BYTES) {
        message.error("Tổng dung lượng ảnh quá lớn. Vui lòng xóa bớt ảnh hoặc chọn ảnh nhỏ hơn.");
        return Upload.LIST_IGNORE;
      }
      setImages(prev => [...prev, compressed]);
    } catch (e) { message.error(e.message); }
    return Upload.LIST_IGNORE;
  };

  const handlePost = async (values) => {
    setSubmitting(true);
    try {
      await api.marketplace.create({ ...values, images });
      message.success("Đã đăng bài! Chờ duyệt.");
      setPostModal(false); form.resetFields(); setImages([]);
      load();
    } catch (e) { message.error(e.message || "Đăng bài thất bại"); }
    finally { setSubmitting(false); }
  };

  const openDetail = async (item) => {
    setDetailModal({ open: true, data: item, loading: true });
    setShowInterestInput(false);
    interestForm.resetFields();
    try {
      const res = await api.marketplace.getItemDetail(item.item_id);
      setDetailModal({ open: true, data: res.data, loading: false });
    } catch (e) {
      message.error(e.message || "Lỗi tải chi tiết");
      setDetailModal({ open: false, data: null, loading: false });
    }
  };

  const handleSendInterest = async (values) => {
    if (!detailModal.data) return;
    setSubmitting(true);
    try {
      await api.marketplace.expressInterest(detailModal.data.item_id, values);
      message.success("Đã gửi quan tâm! Người bán sẽ nhận được thông báo.");
      await openDetail(detailModal.data);
      await load();
    } catch (e) { message.error(e.message || "Thất bại"); }
    finally { setSubmitting(false); }
  };

  const handleViewInterests = async (item) => {
    try {
      const res = await api.marketplace.getInterests(item.item_id);
      setInterestsList({ open: true, item, data: res?.data || [] });
    } catch (e) { message.error(e.message || "Không tải được danh sách"); }
  };

  const handleConfirmSale = (itemId, interest) => {
    Modal.confirm({
      title: "Xác nhận bán?",
      content: `Xác nhận bán cho ${interest.full_name}. Các người quan tâm khác sẽ bị từ chối.`,
      okText: "Xác nhận",
      onOk: async () => {
        setConfirmingId(interest.interest_id);
        try {
          await api.marketplace.confirmSale(itemId, { buyer_interest_id: interest.interest_id });
          message.success("Xác nhận bán thành công!");
          setInterestsList({ open: false, item: null, data: [] });
          load();
        } catch (e) { message.error(e.message || "Thất bại"); }
        finally { setConfirmingId(null); }
      },
    });
  };

  const handleDelete = (item) => {
    Modal.confirm({
      title: "Xóa bài đăng?",
      content: "Không thể hoàn tác.",
      okText: "Xóa", okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await api.marketplace.deleteItem(item.item_id);
          message.success("Đã xóa");
          load();
        } catch (e) { message.error(e.message); }
      },
    });
  };

  const myItemIds = new Set(myItems.map(i => i.item_id));
  const filteredItems = items.filter(i => {
    if (myItemIds.has(i.item_id)) return false;
    return true;
  });

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <Title level={3} style={{ margin: 0 }}><ShopOutlined /> Siêu thị KTX</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setPostModal(true); form.resetFields(); setImages([]); }}>
          Đăng bán đồ
        </Button>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab} items={[
        { key: "browse", label: "Mua đồ" },
        { key: "mine",   label: <Badge count={myItems.filter(i=>i.status==="pending").length} offset={[8,0]}>Đăng của tôi</Badge> },
      ]} />

      {activeTab === "browse" && (
        <>
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            <Search placeholder="Tìm kiếm..." style={{ width: 280 }} value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} allowClear />
            <Select placeholder="Danh mục" allowClear style={{ width: 160 }} value={filters.category || undefined} onChange={v => setFilters(f => ({ ...f, category: v || "" }))}>
              {CATEGORIES.map(c => <Option key={c.value} value={c.value}>{c.label}</Option>)}
            </Select>
          </div>
          {loading ? <Spin size="large" style={{ display: "block", margin: "60px auto" }} /> : filteredItems.length === 0 ? <Empty /> : (
            <Row gutter={[16, 16]}>
              {filteredItems.map(item => (
                <Col key={item.item_id} xs={24} sm={12} md={8} lg={6}>
                  <ItemCard item={item} onClick={openDetail} />
                </Col>
              ))}
            </Row>
          )}
        </>
      )}

      {activeTab === "mine" && (
        myItems.length === 0 ? <Empty description="Bạn chưa đăng bán đồ nào" /> : (
          <Row gutter={[16, 16]}>
            {myItems.map(item => (
              <Col key={item.item_id} xs={24} sm={12} md={8} lg={6}>
                <ItemCard item={item} mine onInterests={handleViewInterests} onDelete={handleDelete} />
              </Col>
            ))}
          </Row>
        )
      )}

      {/* Post Modal */}
      <Modal
        open={postModal}
        title="Đăng bán đồ dùng"
        onCancel={() => { setPostModal(false); form.resetFields(); setImages([]); }}
        footer={null}
        width={560}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handlePost}>
          <Form.Item name="title" label="Tên đồ dùng" rules={[{ required: true }]}><Input /></Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="price" label="Giá (VND, 0 = miễn phí)" initialValue={0}>
                <InputNumber min={0} style={{ width: "100%" }} step={5000} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} parser={v => v.replace(/,/g, "")} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="condition" label="Tình trạng" initialValue="good">
                <Select>{CONDITIONS.map(c => <Option key={c.value} value={c.value}>{c.label}</Option>)}</Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="category" label="Danh mục" initialValue="other">
            <Select>{CATEGORIES.map(c => <Option key={c.value} value={c.value}>{c.label}</Option>)}</Select>
          </Form.Item>
          <Form.Item name="description" label="Mô tả chi tiết"><TextArea rows={3} maxLength={500} showCount /></Form.Item>
          <Form.Item label="Hình ảnh (tối đa 3)">
            <div style={{ display: "flex", gap: 8 }}>
              {images.map((img, idx) => (
                <div key={idx} style={{ position: "relative" }}>
                  <img src={img} alt="" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 6 }} />
                  <Button size="small" danger style={{ position: "absolute", top: -6, right: -6, borderRadius: "50%", padding: 0, width: 20, height: 20 }} onClick={() => setImages(p => p.filter((_, i) => i !== idx))}>x</Button>
                </div>
              ))}
              {images.length < 3 && (
                <Upload showUploadList={false} beforeUpload={handleImageUpload} accept="image/*">
                  <div style={{ width: 80, height: 80, border: "1px dashed #d9d9d9", borderRadius: 6, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                    <PlusOutlined />
                  </div>
                </Upload>
              )}
            </div>
          </Form.Item>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => { setPostModal(false); form.resetFields(); setImages([]); }}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>Đăng bài</Button>
          </div>
        </Form>
      </Modal>

      {/* Detail Modal */}
      <Modal open={detailModal.open} onCancel={() => setDetailModal({ open: false, data: null })} footer={null} width={600} destroyOnClose>
        {detailModal.loading ? <div style={{ textAlign: "center", padding: 40 }}><Spin /></div> : detailModal.data && (
          <div>
            <Title level={4} style={{ marginTop: 0 }}>{detailModal.data.title}</Title>

            {parseImages(detailModal.data.images).length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <Carousel autoplay>
                  {parseImages(detailModal.data.images).map((img, i) => (
                    <div key={i}>
                      <img src={img} alt="" style={{ width: "100%", height: 300, objectFit: "contain", background: "#f0f2f5", borderRadius: 8 }} />
                    </div>
                  ))}
                </Carousel>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 24, fontWeight: "bold", color: detailModal.data.price === 0 ? "#52c41a" : "#e60023" }}>
                {detailModal.data.price === 0 ? "Miễn phí" : `${Number(detailModal.data.price).toLocaleString("vi-VN")} đ`}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Tag color={CONDITIONS.find(c => c.value === detailModal.data.condition)?.color}>{CONDITIONS.find(c => c.value === detailModal.data.condition)?.label}</Tag>
                <Tag>{CATEGORIES.find(c => c.value === detailModal.data.category)?.label}</Tag>
              </div>
            </div>

            <Paragraph style={{ whiteSpace: "pre-wrap", background: "#fafafa", padding: 12, borderRadius: 8 }}>
              {detailModal.data.description || "Không có mô tả chi tiết."}
            </Paragraph>

            <Divider />

            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <Avatar size={48} icon={<UserOutlined />} />
              <div>
                <Text strong>{detailModal.data.seller_name}</Text>
                {detailModal.data.seller_room && (
                  <div style={{ color: "#555", marginTop: 4 }}>
                    <HomeOutlined /> Phòng {detailModal.data.seller_building}-{detailModal.data.seller_room}
                  </div>
                )}
                {detailModal.data.seller_phone && (
                  <div style={{ color: "#1890ff", marginTop: 4 }}>
                    <PhoneOutlined /> {detailModal.data.seller_phone}
                  </div>
                )}
                {!detailModal.data.seller_phone && !detailModal.data.is_mine && !detailModal.data.my_interest && (
                  <div style={{ color: "#888", fontSize: 13, marginTop: 4 }}>
                    Thông tin liên hệ sẽ mở sau khi gửi yêu cầu.
                  </div>
                )}
              </div>
            </div>

            {!detailModal.data.is_mine && detailModal.data.status === "approved" && (
              <>
                {detailModal.data.my_interest ? (
                  <div style={{ background: "#e6f7ff", border: "1px solid #91d5ff", padding: 16, borderRadius: 8, textAlign: "center" }}>
                    <CheckCircleOutlined style={{ color: "#1890ff", fontSize: 24, marginBottom: 8 }} />
                    <div style={{ fontWeight: 500, color: "#1890ff" }}>Bạn đã gửi yêu cầu mua!</div>
                    <div style={{ fontSize: 13, color: "#555", marginTop: 4 }}>
                      Người bán đã nhận được thông báo kèm SĐT của bạn. Vui lòng đợi người bán liên hệ hoặc chủ động liên hệ qua SĐT ở trên.
                    </div>
                  </div>
                ) : (
                  showInterestInput ? (
                    <Form form={interestForm} layout="vertical" onFinish={handleSendInterest}>
                      <Form.Item name="message" label="Lời nhắn cho người bán">
                        <TextArea rows={3} placeholder="Ví dụ: Mình ở B3-201, bạn có thể mang qua cho mình không?" maxLength={200} showCount />
                      </Form.Item>
                      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                        <Button onClick={() => setShowInterestInput(false)}>Hủy</Button>
                        <Button type="primary" htmlType="submit" loading={submitting} icon={<SendOutlined />}>Gửi yêu cầu</Button>
                      </div>
                    </Form>
                  ) : (
                    <Button type="primary" block size="large" icon={<HeartOutlined />} onClick={() => setShowInterestInput(true)}>
                      Liên hệ người bán
                    </Button>
                  )
                )}
              </>
            )}
          </div>
        )}
      </Modal>

      {/* Seller: Interests List */}
      <Modal open={interestsList.open} title="Người muốn mua đồ của bạn" onCancel={() => setInterestsList({ open: false, item: null, data: [] })} footer={null} width={600}>
        {interestsList.data.length === 0 ? <Empty description="Chưa có ai liên hệ" /> : (
          <List
            dataSource={interestsList.data}
            renderItem={item => (
              <List.Item
                style={{ background: "#fafafa", marginBottom: 8, borderRadius: 8, padding: 12, border: "1px solid #f0f0f0" }}
                actions={interestsList.item?.status === "approved" ? [
                  <Button size="small" type="primary" onClick={() => handleConfirmSale(interestsList.item.item_id, item)} loading={confirmingId === item.interest_id} disabled={item.status !== "pending"}>
                    {item.status === "accepted" ? "Đã chốt người này" : "Chốt người này"}
                  </Button>
                ] : []}
              >
                <List.Item.Meta
                  avatar={<Avatar>{item.full_name?.[0]}</Avatar>}
                  title={
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <Text strong>{item.full_name}</Text>
                      <Tag color={item.status === "accepted" ? "green" : item.status === "rejected" ? "default" : "orange"}>
                        {item.status === "accepted" ? "Đã chọn" : item.status === "rejected" ? "Từ chối" : "Đang chờ"}
                      </Tag>
                    </div>
                  }
                  description={
                    <div style={{ marginTop: 6 }}>
                      <div style={{ color: "#1890ff", marginBottom: 4 }}>
                        <PhoneOutlined /> {item.phone || "Chưa có SĐT"}
                        {item.room_number && ` • Phòng ${item.building_name}-${item.room_number}`}
                      </div>
                      {item.message && <div style={{ background: "#fff", padding: "4px 8px", borderRadius: 4, border: "1px dashed #d9d9d9", fontSize: 13 }}>"{item.message}"</div>}
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Modal>
    </div>
  );
}
