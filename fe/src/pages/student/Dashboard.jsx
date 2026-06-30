import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Row,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import {
  DollarOutlined,
  FileDoneOutlined,
  HomeOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import api from "../../api";

const { Text } = Typography;
const MAIN_RED = "#cf0624";

const requestStatusMap = {
  pending: { label: "Chờ xét duyệt", color: "orange" },
  approved: { label: "Đã duyệt", color: "green" },
  rejected: { label: "Từ chối", color: "red" },
  cancelled: { label: "Đã hủy", color: "default" },
};

const issueStatusMap = {
  new: { label: "Chờ xử lý", color: "orange" },
  processing: { label: "Đang xử lý", color: "blue" },
  resolved: { label: "Đã xử lý", color: "green" },
};

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " VND";

const formatDate = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "-";

const formatRoom = (contract) =>
  contract?.building_name && contract?.room_number
    ? `${contract.building_name}-${contract.room_number}`
    : "-";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [bills, setBills] = useState([]);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [profileRes, requestRes, billRes, issueRes] = await Promise.all([
          api.students.getMyProfile(),
          api.waitlists.getMy(),
          api.bills.getMy(),
          api.incidents.getMy(),
        ]);

        setProfile(profileRes.data);
        setRequests(requestRes.data || []);
        setBills(billRes.data || []);
        setIssues(issueRes.data || []);
      } catch (err) {
        message.error(err.message || "Không tải được dashboard sinh viên");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const currentContract = profile?.current_contract || null;

  const unpaidBills = useMemo(
    () => bills.filter((bill) => bill.payment_status !== "paid"),
    [bills]
  );
  const pendingRoomBill = unpaidBills.find((bill) => bill.type === "room");
  const pendingRequests = requests.filter((request) => request.status === "pending");
  const openIssues = issues.filter((issue) =>
    ["new", "processing"].includes(issue.status)
  );

  const quickActions = [
    pendingRoomBill && {
      label: "Thanh toán tiền phòng",
      path: "/student/bill-room",
      danger: true,
    },
    !currentContract &&
      !pendingRoomBill && {
        label: "Đăng ký phòng",
        path: "/student/register-room",
        danger: true,
      },
    currentContract && {
      label: "Thông tin lưu trú",
      path: "/student/residence",
    },
    unpaidBills.some((bill) => bill.type === "utility") && {
      label: "Thanh toán điện nước",
      path: "/student/bill-service",
    },
    {
      label: "Báo cáo sự cố",
      path: "/student/issues",
    },
  ].filter(Boolean);

  const requestColumns = [
    {
      title: "Loại đơn",
      dataIndex: "request_type",
      render: (value) =>
        ({
          register: "Đăng ký phòng",
          change: "Chuyển phòng",
          leave: "Trả phòng",
          extend: "Gia hạn",
        }[value] || value),
    },
    {
      title: "Phòng",
      render: (_, record) =>
        record.desired_building_name && record.desired_room_number
          ? `${record.desired_building_name}-${record.desired_room_number}`
          : "-",
    },
    {
      title: "Ngày gửi",
      dataIndex: "created_at",
      render: formatDate,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (value) => {
        const status = requestStatusMap[value] || {
          label: value,
          color: "default",
        };
        return <Tag color={status.color}>{status.label}</Tag>;
      },
    },
  ];

  const billColumns = [
    {
      title: "Nội dung",
      dataIndex: "title",
    },
    {
      title: "Loại",
      dataIndex: "type",
      render: (value) => (value === "room" ? "Tiền phòng" : "Điện nước"),
    },
    {
      title: "Số tiền",
      dataIndex: "total_amount",
      render: (value) => (
        <strong style={{ color: MAIN_RED }}>{formatMoney(value)}</strong>
      ),
    },
    {
      title: "Hạn thanh toán",
      dataIndex: "deadline_date",
      render: formatDate,
    },
  ];

  const issueColumns = [
    {
      title: "Sự cố",
      dataIndex: "title",
    },
    {
      title: "Phòng",
      render: (_, record) =>
        record.building_name && record.room_number
          ? `${record.building_name}-${record.room_number}`
          : "-",
    },
    {
      title: "Ngày báo",
      dataIndex: "created_at",
      render: formatDate,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (value) => {
        const status = issueStatusMap[value] || { label: value, color: "default" };
        return <Tag color={status.color}>{status.label}</Tag>;
      },
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin />
      </div>
    );
  }

  return (
    <>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Phòng hiện tại"
              value={currentContract ? formatRoom(currentContract) : "Chưa có"}
              prefix={<HomeOutlined style={{ color: MAIN_RED }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Đơn chờ xử lý"
              value={pendingRequests.length}
              prefix={<FileDoneOutlined style={{ color: MAIN_RED }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Hóa đơn chưa thanh toán"
              value={unpaidBills.length}
              prefix={<DollarOutlined style={{ color: MAIN_RED }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Sự cố đang mở"
              value={openIssues.length}
              prefix={<ToolOutlined style={{ color: MAIN_RED }} />}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} lg={14}>
            <Text strong>{profile?.full_name || "Sinh viên"}</Text>
            <div style={{ marginTop: 8 }}>
              {currentContract ? (
                <Space wrap>
                  <Tag color="green">Đang lưu trú</Tag>
                  <span>{formatRoom(currentContract)}</span>
                  <span>
                    {formatDate(currentContract.started_date)} -{" "}
                    {formatDate(currentContract.end_date)}
                  </span>
                </Space>
              ) : pendingRoomBill ? (
                <Alert
                  type="warning"
                  showIcon
                  message="Đơn đăng ký phòng đã được duyệt và đang chờ thanh toán tiền phòng."
                />
              ) : (
                <Alert
                  type="info"
                  showIcon
                  message="Bạn chưa có phòng ở đang hiệu lực."
                />
              )}
            </div>
          </Col>
          <Col xs={24} lg={10}>
            <Space wrap style={{ justifyContent: "flex-end", width: "100%" }}>
              {quickActions.map((action) => (
                <Button
                  key={action.path}
                  type={action.danger ? "primary" : "default"}
                  danger={action.danger}
                  onClick={() => navigate(action.path)}
                >
                  {action.label}
                </Button>
              ))}
            </Space>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <Card title="Đơn đăng ký gần đây">
            {requests.length === 0 ? (
              <Empty description="Chưa có đơn đăng ký nào." />
            ) : (
              <Table
                rowKey="waitlist_id"
                size="small"
                pagination={false}
                dataSource={requests.slice(0, 5)}
                columns={requestColumns}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} xl={12}>
          <Card
            title="Hóa đơn cần thanh toán"
            extra={
              unpaidBills.length > 0 && (
                <Button type="link" onClick={() => navigate("/student/bill-room")}>
                  Xem tất cả
                </Button>
              )
            }
          >
            {unpaidBills.length === 0 ? (
              <Empty description="Không có hóa đơn chưa thanh toán." />
            ) : (
              <Table
                rowKey="bill_id"
                size="small"
                pagination={false}
                dataSource={unpaidBills.slice(0, 5)}
                columns={billColumns}
              />
            )}
          </Card>
        </Col>

        <Col span={24}>
          <Card title="Sự cố gần đây">
            {issues.length === 0 ? (
              <Empty description="Chưa có báo cáo sự cố nào." />
            ) : (
              <Table
                rowKey="report_id"
                size="small"
                pagination={false}
                dataSource={issues.slice(0, 5)}
                columns={issueColumns}
              />
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
}
