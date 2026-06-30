import {
  Tabs,
  Table,
  Button,
  Tag,
  Modal,
  Input,
  Card,
  Select,
  Space,
  Descriptions,
  Spin,
  message,
  Alert,
  Tooltip,
  Dropdown,
} from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  MoreOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import api from "../../api";

const { TextArea } = Input;

const statusMap = {
  pending: { label: "Chờ xét duyệt", color: "orange" },
  approved: { label: "Đã duyệt", color: "green" },
  rejected: { label: "Từ chối", color: "red" },
  cancelled: { label: "Đã hủy", color: "default" },
};

const formatDate = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "-";

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);

  // Reject modal
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [currentRecord, setCurrentRecord] = useState(null);

  // Detail modal
  const [detailRecord, setDetailRecord] = useState(null);

  // Bulk approve modal
  const [bulkModal, setBulkModal] = useState(false);
  const [bulkNote, setBulkNote] = useState("");
  const [bulkResult, setBulkResult] = useState(null);

  // Row selection state per tab
  const [selectedKeys, setSelectedKeys] = useState({
    register: [],
    change: [],
    leave: [],
    extend: [],
  });

  const [statusFilter, setStatusFilter] = useState("all");

  // Active tab tracker – phải khai báo ở đây, TRƯỚC mọi early return
  const [activeTab, setActiveTab] = useState("register");


  // ── Fetch ──────────────────────────────────────────────────────
  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.waitlists.getAll({ limit: 200 });
      setRequests(res.data || []);
    } catch (err) {
      message.error(err.message || "Không tải được danh sách yêu cầu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // ── Derived data ────────────────────────────────────────────────
  const filteredRequests = useMemo(() => {
    if (statusFilter === "all") return requests;
    return requests.filter((item) => item.status === statusFilter);
  }, [requests, statusFilter]);

  const byType = (type) =>
    filteredRequests.filter((item) => item.request_type === type);

  // ── Pagination ──────────────────────────────────────────────────
  const paginationConfig = (dataLength) => ({
    showSizeChanger: true,
    pageSizeOptions: ["10", "20", "50"],
    defaultPageSize: 10,
    showTotal: () => `Tổng: ${dataLength} bản ghi`,
  });

  // ── Helpers ─────────────────────────────────────────────────────
  const renderStatus = (status) => {
    const item = statusMap[status] || { label: status, color: "default" };
    return <Tag color={item.color}>{item.label}</Tag>;
  };

  // ── Single approve ───────────────────────────────────────────────
  const approve = async (record) => {
    setProcessingId(record.waitlist_id);
    try {
      await api.waitlists.approve(record.waitlist_id, "Đã duyệt trên hệ thống");
      message.success("Đã duyệt đơn thành công");
      await fetchRequests();
    } catch (err) {
      message.error(err.message || "Không duyệt được đơn");
    } finally {
      setProcessingId(null);
    }
  };

  // ── Single reject ────────────────────────────────────────────────
  const openReject = (record) => {
    setCurrentRecord(record);
    setRejectModal(true);
  };

  const confirmReject = async () => {
    if (!currentRecord) return;
    if (!rejectReason.trim()) {
      message.warning("Vui lòng nhập lý do từ chối");
      return;
    }
    setProcessingId(currentRecord.waitlist_id);
    try {
      await api.waitlists.reject(currentRecord.waitlist_id, rejectReason.trim());
      message.success("Đã từ chối đơn");
      setRejectModal(false);
      setRejectReason("");
      setCurrentRecord(null);
      await fetchRequests();
    } catch (err) {
      message.error(err.message || "Không từ chối được đơn");
    } finally {
      setProcessingId(null);
    }
  };

  // ── Bulk approve ─────────────────────────────────────────────────
  const openBulkApprove = (type) => {
    const keys = selectedKeys[type];
    if (!keys || keys.length === 0) {
      message.warning("Vui lòng chọn ít nhất một đơn để duyệt hàng loạt");
      return;
    }
    setBulkModal(true);
    setBulkNote("");
    setBulkResult(null);
  };

  const confirmBulkApprove = async (type) => {
    const ids = selectedKeys[type];
    setBulkLoading(true);
    try {
      const res = await api.waitlists.bulkApprove(ids, bulkNote || "Duyệt hàng loạt");
      setBulkResult(res.data);
      message.success(res.message || "Hoàn tất duyệt hàng loạt");
      setSelectedKeys((prev) => ({ ...prev, [type]: [] }));
      await fetchRequests();
    } catch (err) {
      message.error(err.message || "Duyệt hàng loạt thất bại");
    } finally {
      setBulkLoading(false);
    }
  };

  // ── Toolbar mỗi tab ──────────────────────────────────────────────
  const Toolbar = ({ type }) => {
    const pendingSelected = (selectedKeys[type] || []).length;
    return (
      <Space style={{ marginBottom: 16 }} wrap>
        <span>Trạng thái:</span>
        <Select
          value={statusFilter}
          style={{ width: 180 }}
          onChange={setStatusFilter}
        >
          <Select.Option value="all">Tất cả</Select.Option>
          <Select.Option value="pending">Chờ xét duyệt</Select.Option>
          <Select.Option value="approved">Đã duyệt</Select.Option>
          <Select.Option value="rejected">Từ chối</Select.Option>
          <Select.Option value="cancelled">Đã hủy</Select.Option>
        </Select>

        <Tooltip title="Chọn các đơn đang chờ duyệt ở bảng rồi nhấn nút này">
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            disabled={pendingSelected === 0}
            onClick={() => openBulkApprove(type)}
            style={{ background: "#389e0d", border: "none" }}
          >
            Duyệt hàng loạt {pendingSelected > 0 ? `(${pendingSelected})` : ""}
          </Button>
        </Tooltip>
      </Space>
    );
  };

  // ── Action column – Dropdown menu ──────────────────────────────
  const actionColumn = {
    title: "Thao tác",
    width: 90,
    align: "center",
    render: (_, record) => {
      const menuItems = [
        {
          key: "detail",
          icon: <EyeOutlined />,
          label: "Chi tiết",
          onClick: () => setDetailRecord(record),
        },
        ...(record.status === "pending"
          ? [
              {
                key: "approve",
                icon: <CheckCircleOutlined style={{ color: "#389e0d" }} />,
                label: <span style={{ color: "#389e0d" }}>Duyệt</span>,
                onClick: () => approve(record),
              },
              {
                key: "reject",
                icon: <CloseCircleOutlined style={{ color: "#cf1322" }} />,
                label: <span style={{ color: "#cf1322" }}>Từ chối</span>,
                onClick: () => openReject(record),
              },
            ]
          : []),
      ];

      return (
        <Dropdown
          menu={{ items: menuItems }}
          trigger={["click"]}
          placement="bottomRight"
        >
          <Button
            size="small"
            icon={<MoreOutlined />}
            loading={processingId === record.waitlist_id}
          />
        </Dropdown>
      );
    },
  };

  const commonColumns = [
    { title: "Sinh viên", dataIndex: "student_name", ellipsis: true },
    { title: "MSSV", dataIndex: "student_code", width: 110 },
    {
      title: "Phòng mong muốn",
      width: 140,
      render: (_, r) =>
        r.desired_building_name && r.desired_room_number
          ? `${r.desired_building_name}-${r.desired_room_number}`
          : "-",
    },
    {
      title: "Lý do",
      dataIndex: "reason",
      ellipsis: true,
      render: (v) => v || "-",
    },
    {
      title: "Ngày gửi",
      dataIndex: "created_at",
      width: 150,
      render: formatDate,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      width: 130,
      render: renderStatus,
    },
    actionColumn,
  ];

  const rowSelectionFor = (type) => ({
    selectedRowKeys: selectedKeys[type],
    onChange: (keys, rows) => {
      // Giữ lại key được chọn mà thực sự pending
      const validKeys = keys.filter((k) =>
        rows.find((r) => r.waitlist_id === k && r.status === "pending")
      );
      setSelectedKeys((prev) => ({ ...prev, [type]: validKeys }));
    },
    getCheckboxProps: (record) => ({
      disabled: record.status !== "pending",
      title: record.status !== "pending" ? "Chỉ duyệt được đơn đang chờ" : "",
    }),
  });

  // ── Loading state ────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin />
      </div>
    );
  }

  const registerRequests = byType("register");
  const changeRequests = byType("change");
  const leaveRequests = byType("leave");
  const extendRequests = byType("extend");

  return (
    <>
      <Tabs
        defaultActiveKey="register"
        activeKey={activeTab}
        onChange={setActiveTab}
        type="card"
        destroyInactiveTabPane
        items={[
          {
            key: "register",
            label: `Đăng ký phòng (${registerRequests.filter((r) => r.status === "pending").length} chờ)`,
            children: (
              <Card title="Danh sách yêu cầu đăng ký phòng">
                <Toolbar type="register" />
                <Table
                  rowKey="waitlist_id"
                  dataSource={registerRequests}
                  columns={commonColumns}
                  rowSelection={rowSelectionFor("register")}
                  pagination={paginationConfig(registerRequests.length)}
                  scroll={{ x: 900 }}
                />
              </Card>
            ),
          },
          {
            key: "change",
            label: `Chuyển phòng (${changeRequests.filter((r) => r.status === "pending").length} chờ)`,
            children: (
              <Card title="Danh sách yêu cầu chuyển phòng">
                <Toolbar type="change" />
                <Table
                  rowKey="waitlist_id"
                  dataSource={changeRequests}
                  columns={commonColumns}
                  rowSelection={rowSelectionFor("change")}
                  pagination={paginationConfig(changeRequests.length)}
                  scroll={{ x: 900 }}
                />
              </Card>
            ),
          },
          {
            key: "leave",
            label: `Trả phòng (${leaveRequests.filter((r) => r.status === "pending").length} chờ)`,
            children: (
              <Card title="Danh sách yêu cầu trả phòng">
                <Toolbar type="leave" />
                <Table
                  rowKey="waitlist_id"
                  dataSource={leaveRequests}
                  columns={[
                    { title: "Sinh viên", dataIndex: "student_name", ellipsis: true },
                    { title: "MSSV", dataIndex: "student_code", width: 110 },
                    {
                      title: "Phòng hiện tại",
                      width: 130,
                      render: (_, r) =>
                        r.desired_building_name && r.desired_room_number
                          ? `${r.desired_building_name}-${r.desired_room_number}`
                          : "-",
                    },
                    {
                      title: "Ngày dự kiến trả",
                      width: 150,
                      render: (_, r) => {
                        if (!r.reason) return "-";
                        const match = r.reason.match(/Ng[aà]y d[uự] ki[eế]n tr[aả] ph[oò]ng[:\s]+([^\n]+)/i);
                        if (!match) return "-";
                        const raw = match[1].trim();
                        const d = new Date(raw);
                        return isNaN(d.getTime()) ? raw : d.toLocaleDateString("vi-VN");
                      },
                    },
                    {
                      title: "Lý do",
                      dataIndex: "reason",
                      ellipsis: true,
                      render: (v) => {
                        if (!v) return "-";
                        // Bỏ dòng "Ngày dự kiến trả phòng: ..." ra khỏi lý do
                        const cleaned = v
                          .replace(/Ng[aà]y d[uự] ki[eế]n tr[aả] ph[oò]ng[:\s]+[^\n]+\n?/i, "")
                          .trim();
                        return cleaned || "-";
                      },
                    },
                    { title: "Ngày gửi", dataIndex: "created_at", width: 130, render: formatDate },
                    { title: "Trạng thái", dataIndex: "status", width: 120, render: renderStatus },
                    actionColumn,
                  ]}
                  rowSelection={rowSelectionFor("leave")}
                  pagination={paginationConfig(leaveRequests.length)}
                  scroll={{ x: 1000 }}
                />
              </Card>
            ),
          },
          {
            key: "extend",
            label: `Gia hạn (${extendRequests.filter((r) => r.status === "pending").length} chờ)`,
            children: (
              <Card title="Danh sách yêu cầu gia hạn hợp đồng">
                <Toolbar type="extend" />
                <Table
                  rowKey="waitlist_id"
                  dataSource={extendRequests}
                  columns={[
                    { title: "Sinh viên", dataIndex: "student_name", ellipsis: true },
                    { title: "MSSV", dataIndex: "student_code", width: 110 },
                    { title: "Lý do", dataIndex: "reason", ellipsis: true, render: (v) => v || "-" },
                    { title: "Ngày gửi", dataIndex: "created_at", width: 150, render: formatDate },
                    { title: "Trạng thái", dataIndex: "status", width: 130, render: renderStatus },
                    actionColumn,
                  ]}
                  rowSelection={rowSelectionFor("extend")}
                  pagination={paginationConfig(extendRequests.length)}
                  scroll={{ x: 700 }}
                />
              </Card>
            ),
          },
        ]}
      />

      {/* Modal từ chối */}
      <Modal
        title="Từ chối yêu cầu"
        open={rejectModal}
        onCancel={() => { setRejectModal(false); setRejectReason(""); }}
        onOk={confirmReject}
        okText="Xác nhận từ chối"
        okButtonProps={{ danger: true, loading: !!processingId }}
      >
        <p><strong>Lý do từ chối</strong></p>
        <TextArea
          rows={4}
          placeholder="Nhập lý do từ chối..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </Modal>

      {/* Modal duyệt hàng loạt */}
      <Modal
        title={`Duyệt hàng loạt – ${selectedKeys[activeTab]?.length || 0} đơn đã chọn`}
        open={bulkModal}
        onCancel={() => { setBulkModal(false); setBulkResult(null); }}
        // Sau khi có kết quả: chỉ hiện nút Đóng, ẩn Cancel + Xác nhận
        {...(bulkResult
          ? {
              footer: (
                <Button onClick={() => { setBulkModal(false); setBulkResult(null); }}>
                  Đóng
                </Button>
              ),
            }
          : {
              okText: "Xác nhận duyệt tất cả",
              okButtonProps: {
                loading: bulkLoading,
                style: { background: "#389e0d", border: "none" },
              },
              onOk: () => confirmBulkApprove(activeTab),
            })}
        width={560}
      >
        {!bulkResult ? (
          <>
            <p>
              Bạn đang duyệt <strong>{selectedKeys[activeTab]?.length}</strong> đơn cùng lúc.
              Hệ thống sẽ cố gắng duyệt từng đơn; nếu đơn nào lỗi sẽ bỏ qua và thông báo.
            </p>
            <p><strong>Ghi chú duyệt (cho tất cả):</strong></p>
            <TextArea
              rows={3}
              placeholder='VD: "Đã xét duyệt theo đợt đầu tháng 9"'
              value={bulkNote}
              onChange={(e) => setBulkNote(e.target.value)}
            />
          </>
        ) : (
          <Space direction="vertical" style={{ width: "100%" }}>
            <Alert
              type="success"
              showIcon
              message={`Duyệt thành công: ${bulkResult.success.length} đơn`}
            />
            {bulkResult.failed.length > 0 && (
              <Alert
                type="warning"
                showIcon
                message={`Thất bại: ${bulkResult.failed.length} đơn`}
                description={
                  <ul style={{ margin: 0, paddingLeft: 16 }}>
                    {bulkResult.failed.map((f) => (
                      <li key={f.id}>
                        Đơn #{f.id}: {f.reason}
                      </li>
                    ))}
                  </ul>
                }
              />
            )}
          </Space>
        )}
      </Modal>

      {/* Modal chi tiết */}
      <Modal
        title="Chi tiết yêu cầu"
        open={!!detailRecord}
        onCancel={() => setDetailRecord(null)}
        footer={null}
        width={760}
      >
        {detailRecord && (
          <Descriptions bordered column={2} size="small">
            <Descriptions.Item label="Sinh viên">{detailRecord.student_name}</Descriptions.Item>
            <Descriptions.Item label="MSSV">{detailRecord.student_code}</Descriptions.Item>
            <Descriptions.Item label="Loại đơn">
              {{ register: "Đăng ký phòng", change: "Chuyển phòng", leave: "Trả phòng", extend: "Gia hạn" }[detailRecord.request_type] || detailRecord.request_type}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">{renderStatus(detailRecord.status)}</Descriptions.Item>
            <Descriptions.Item label="Phòng">
              {detailRecord.desired_building_name && detailRecord.desired_room_number
                ? `${detailRecord.desired_building_name}-${detailRecord.desired_room_number}`
                : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày gửi">{formatDate(detailRecord.created_at)}</Descriptions.Item>
            <Descriptions.Item label="Ngày xử lý">{formatDate(detailRecord.processed_at)}</Descriptions.Item>
            <Descriptions.Item label="Lý do" span={2}>
              <span style={{ whiteSpace: "pre-line" }}>{detailRecord.reason || "-"}</span>
            </Descriptions.Item>
            <Descriptions.Item label="Ghi chú quản lý" span={2}>{detailRecord.note || "-"}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </>
  );
}
