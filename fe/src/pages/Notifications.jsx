import { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Row,
  Space,
  Tag,
  Timeline,
  Typography,
} from "antd";
import {
  BellOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CreditCardOutlined,
  FileTextOutlined,
  SearchOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import PublicPageShell from "../components/PublicPageShell";

const { Title, Text, Paragraph } = Typography;
const MAIN_RED = "#cf0624";

const notices = [
  {
    id: 1,
    type: "Đăng ký",
    color: "red",
    icon: <CalendarOutlined />,
    title: "Mở đăng ký nội trú kỳ I năm học 2025-2026",
    date: "25/08/2025",
    priority: "Quan trọng",
    summary:
      "Sinh viên có nhu cầu ở ký túc xá đăng nhập hệ thống, hoàn thiện hồ sơ và chọn phòng còn trống trong thời gian mở cổng.",
    actions: ["Đăng ký tài khoản", "Chọn phòng", "Chờ xét duyệt"],
  },
  {
    id: 2,
    type: "Thanh toán",
    color: "gold",
    icon: <CreditCardOutlined />,
    title: "Hướng dẫn thanh toán tiền phòng sau khi được duyệt",
    date: "26/08/2025",
    priority: "Cần thực hiện",
    summary:
      "Đơn đăng ký được duyệt sẽ chuyển sang trạng thái chờ thanh toán. Sinh viên thanh toán đúng hạn để hợp đồng có hiệu lực.",
    actions: ["Xem hóa đơn", "Thanh toán", "Nhận hợp đồng"],
  },
  {
    id: 3,
    type: "Lưu trú",
    color: "blue",
    icon: <FileTextOutlined />,
    title: "Quy trình chuyển phòng và trả phòng trong kỳ",
    date: "01/09/2025",
    priority: "Nghiệp vụ",
    summary:
      "Các yêu cầu chuyển phòng, trả phòng trước hạn được gửi qua hệ thống và do ban quản lý xét duyệt theo tình trạng phòng, công nợ.",
    actions: ["Gửi yêu cầu", "Chờ xử lý", "Nhận phản hồi"],
  },
  {
    id: 4,
    type: "Sự cố",
    color: "orange",
    icon: <ToolOutlined />,
    title: "Tiếp nhận báo cáo sự cố cơ sở vật chất",
    date: "05/09/2025",
    priority: "Hỗ trợ",
    summary:
      "Sinh viên báo cáo hỏng hóc điện, nước, tài sản phòng ở kèm mô tả chi tiết. Trạng thái xử lý được cập nhật trực tiếp trên hệ thống.",
    actions: ["Tạo báo cáo", "Theo dõi", "Xác nhận xử lý"],
  },
  {
    id: 5,
    type: "Nhắc hạn",
    color: "green",
    icon: <CheckCircleOutlined />,
    title: "Kiểm tra hóa đơn điện nước hằng tháng",
    date: "10 hằng tháng",
    priority: "Định kỳ",
    summary:
      "Chỉ số điện nước được ban quản lý ghi nhận theo phòng. Sinh viên theo dõi hóa đơn và hoàn tất thanh toán trước hạn.",
    actions: ["Tra cứu", "Kiểm tra hạn", "Thanh toán"],
  },
];

const filters = ["Tất cả", "Đăng ký", "Thanh toán", "Lưu trú", "Sự cố", "Nhắc hạn"];

export default function Notifications() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("Tất cả");
  const [keyword, setKeyword] = useState("");

  const filteredNotices = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    return notices.filter((notice) => {
      const matchType =
        activeFilter === "Tất cả" || notice.type === activeFilter;
      const matchKeyword =
        !normalizedKeyword ||
        `${notice.title} ${notice.summary} ${notice.type}`
          .toLowerCase()
          .includes(normalizedKeyword);
      return matchType && matchKeyword;
    });
  }, [activeFilter, keyword]);

  const featuredNotice = notices[0];

  return (
    <PublicPageShell>
      <div className="ktx-public-container">
        <Row gutter={[24, 24]} align="middle" style={{ marginBottom: 24 }}>
          <Col xs={24} lg={15}>
            <Tag color="red" icon={<BellOutlined />}>
              Bảng tin ký túc xá
            </Tag>
            <Title level={1} style={{ margin: "12px 0 10px", color: "#202124" }}>
              Thông báo
            </Title>
            <Paragraph style={{ fontSize: 16, color: "#5f6368", maxWidth: 760 }}>
              Cập nhật các mốc đăng ký phòng, thanh toán, xử lý yêu cầu lưu trú
              và hỗ trợ sinh hoạt dành cho sinh viên nội trú.
            </Paragraph>
          </Col>
          <Col xs={24} lg={9}>
            <Card
              style={{
                borderRadius: 8,
                borderTop: `4px solid ${MAIN_RED}`,
                boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
              }}
            >
              <Text type="secondary">Thông báo nổi bật</Text>
              <Title level={4} style={{ margin: "8px 0" }}>
                {featuredNotice.title}
              </Title>
              <Text>{featuredNotice.date}</Text>
              <div style={{ marginTop: 16 }}>
                <Button
                  type="primary"
                  style={{ background: MAIN_RED }}
                  onClick={() => navigate("/register")}
                >
                  Đăng ký ngay
                </Button>
              </div>
            </Card>
          </Col>
        </Row>

        <Alert
          showIcon
          type="info"
          style={{ marginBottom: 24 }}
          message="Sinh viên đã có tài khoản nên đăng nhập để xem trạng thái đơn, hóa đơn và phản hồi cá nhân từ ban quản lý."
        />

        <Card style={{ borderRadius: 8, marginBottom: 24 }}>
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} lg={10}>
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder="Tìm theo tiêu đề hoặc nội dung..."
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
              />
            </Col>
            <Col xs={24} lg={14}>
              <Space wrap>
                {filters.map((filter) => (
                  <Button
                    key={filter}
                    type={activeFilter === filter ? "primary" : "default"}
                    style={{
                      background: activeFilter === filter ? MAIN_RED : undefined,
                      borderColor: activeFilter === filter ? MAIN_RED : undefined,
                    }}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </Button>
                ))}
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={16}>
            <Space direction="vertical" size={16} style={{ width: "100%" }}>
              {filteredNotices.length === 0 ? (
                <Card>
                  <Empty description="Không có thông báo phù hợp." />
                </Card>
              ) : (
                filteredNotices.map((notice) => (
                  <Card
                    key={notice.id}
                    hoverable
                    style={{
                      borderRadius: 8,
                      borderLeft: `4px solid ${MAIN_RED}`,
                    }}
                  >
                    <Row gutter={[16, 16]}>
                      <Col flex="44px">
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 8,
                            background: "rgba(207,6,36,0.08)",
                            color: MAIN_RED,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 20,
                          }}
                        >
                          {notice.icon}
                        </div>
                      </Col>
                      <Col flex="auto">
                        <Space wrap style={{ marginBottom: 8 }}>
                          <Tag color={notice.color}>{notice.type}</Tag>
                          <Tag>{notice.priority}</Tag>
                          <Text type="secondary">{notice.date}</Text>
                        </Space>
                        <Title level={4} style={{ margin: "0 0 8px" }}>
                          {notice.title}
                        </Title>
                        <Paragraph style={{ marginBottom: 12, color: "#4b5563" }}>
                          {notice.summary}
                        </Paragraph>
                        <Space wrap>
                          {notice.actions.map((action) => (
                            <Tag key={action} color="default">
                              {action}
                            </Tag>
                          ))}
                        </Space>
                      </Col>
                    </Row>
                  </Card>
                ))
              )}
            </Space>
          </Col>

          <Col xs={24} lg={8}>
            <Card title="Mốc xử lý chính" style={{ borderRadius: 8 }}>
              <Timeline
                items={[
                  {
                    color: "red",
                    children: "Mở cổng đăng ký và tiếp nhận hồ sơ sinh viên.",
                  },
                  {
                    color: "orange",
                    children:
                      "Ban quản lý xét duyệt đơn đăng ký, chuyển phòng, trả phòng.",
                  },
                  {
                    color: "blue",
                    children:
                      "Sinh viên thanh toán hóa đơn được tạo sau khi đơn được duyệt.",
                  },
                  {
                    color: "green",
                    children:
                      "Hợp đồng lưu trú có hiệu lực và thông tin phòng được cập nhật.",
                  },
                ]}
              />
            </Card>

            <Card title="Kênh hỗ trợ" style={{ borderRadius: 8, marginTop: 16 }}>
              <Paragraph>
                Các vấn đề về hồ sơ, hóa đơn, sự cố phòng ở và nội quy có thể
                trao đổi qua kênh chat sau khi đăng nhập.
              </Paragraph>
              <Space wrap>
                <Button onClick={() => navigate("/login")}>Đăng nhập</Button>
                <Button
                  type="primary"
                  style={{ background: MAIN_RED }}
                  onClick={() => navigate("/guide")}
                >
                  Xem hướng dẫn
                </Button>
              </Space>
            </Card>
          </Col>
        </Row>
      </div>
    </PublicPageShell>
  );
}
