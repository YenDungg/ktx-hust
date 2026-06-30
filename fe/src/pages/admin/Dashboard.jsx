import { useEffect, useState } from "react";
import { Card, Col, Row, Spin, Statistic, Table, Tag, message } from "antd";
import {
  HomeOutlined,
  UserOutlined,
  FileDoneOutlined,
  DollarOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import api from "../../api";

const MAIN_RED = "#cf0624";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " VND";

const formatDate = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "-";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.dashboard.getStats();
        setStats(res.data);
      } catch (err) {
        message.error(err.message || "Không tải được thống kê");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin />
      </div>
    );
  }

  const cards = [
    {
      title: "Tổng sinh viên",
      value: stats?.students?.total || 0,
      icon: <UserOutlined />,
    },
    {
      title: "Phòng đầy",
      value: stats?.rooms?.full || 0,
      icon: <HomeOutlined />,
    },
    {
      title: "Phòng trống",
      value: stats?.rooms?.available || 0,
      icon: <HomeOutlined />,
    },
    {
      title: "Đơn chờ duyệt",
      value: stats?.requests?.pending || 0,
      icon: <FileDoneOutlined />,
    },
    {
      title: "Hóa đơn chưa thanh toán",
      value: stats?.bills?.unpaid_count || 0,
      icon: <DollarOutlined />,
    },
    {
      title: "Sự cố đang mở",
      value: (stats?.incidents?.open || 0) + (stats?.incidents?.processing || 0),
      icon: <ToolOutlined />,
    },
  ];

  return (
    <>
      <Row gutter={[16, 16]}>
        {cards.map((item) => (
          <Col span={8} key={item.title}>
            <Card>
              <Statistic
                title={item.title}
                value={item.value}
                prefix={<span style={{ color: MAIN_RED }}>{item.icon}</span>}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card
            title="Hóa đơn gần nhất"
            extra={
              <strong style={{ color: MAIN_RED }}>
                {formatMoney(stats?.bills?.unpaid_amount)}
              </strong>
            }
          >
            <Table
              rowKey="bill_id"
              size="small"
              pagination={false}
              dataSource={stats?.recent_bills || []}
              columns={[
                { title: "Sinh viên", dataIndex: "full_name" },
                { title: "Nội dung", dataIndex: "title" },
                {
                  title: "Số tiền",
                  dataIndex: "total_amount",
                  render: formatMoney,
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
              ]}
            />
          </Card>
        </Col>

        <Col span={12}>
          <Card title="Đơn đăng ký gần nhất">
            <Table
              rowKey="waitlist_id"
              size="small"
              pagination={false}
              dataSource={stats?.recent_requests || []}
              columns={[
                { title: "Sinh viên", dataIndex: "full_name" },
                { title: "MSSV", dataIndex: "student_code" },
                {
                  title: "Loại đơn",
                  dataIndex: "request_type",
                  render: (value) =>
                    ({
                      register: "Đăng ký",
                      change: "Chuyển phòng",
                      leave: "Trả phòng",
                      extend: "Gia hạn",
                    }[value] || value),
                },
                {
                  title: "Ngày gửi",
                  dataIndex: "created_at",
                  render: formatDate,
                },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
}
