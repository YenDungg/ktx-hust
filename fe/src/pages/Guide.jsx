import {
  Alert,
  Button,
  Card,
  Col,
  Collapse,
  Divider,
  Row,
  Space,
  Steps,
  Tabs,
  Tag,
  Typography,
} from "antd";
import {
  BankOutlined,
  CheckCircleOutlined,
  CreditCardOutlined,
  FileDoneOutlined,
  HomeOutlined,
  LoginOutlined,
  MessageOutlined,
  ProfileOutlined,
  SwapOutlined,
  ToolOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import PublicPageShell from "../components/PublicPageShell";

const { Title, Text, Paragraph } = Typography;
const MAIN_RED = "#cf0624";

const studentSteps = [
  {
    title: "Tạo tài khoản",
    description: "Đăng ký tài khoản sinh viên và đăng nhập vào hệ thống.",
    icon: <UserAddOutlined />,
  },
  {
    title: "Hoàn thiện hồ sơ",
    description:
      "Cập nhật MSSV, thông tin cá nhân, liên hệ và đối tượng ưu tiên nếu có.",
    icon: <ProfileOutlined />,
  },
  {
    title: "Chọn phòng",
    description: "Xem tòa nhà, phòng còn chỗ, giá phòng và gửi đơn đăng ký.",
    icon: <HomeOutlined />,
  },
  {
    title: "Chờ xét duyệt",
    description: "Ban quản lý kiểm tra hồ sơ, tình trạng phòng và phản hồi kết quả.",
    icon: <FileDoneOutlined />,
  },
  {
    title: "Thanh toán",
    description:
      "Thanh toán hóa đơn tiền phòng sau khi đơn được duyệt để hợp đồng có hiệu lực.",
    icon: <CreditCardOutlined />,
  },
];

const adminFlow = [
  "Quản lý danh mục tòa nhà, phòng, vật tư và hồ sơ sinh viên.",
  "Tạo kỳ đăng ký, mở cổng đăng ký và theo dõi số chỗ còn trống.",
  "Duyệt hoặc từ chối yêu cầu đăng ký, chuyển phòng, trả phòng, gia hạn.",
  "Tạo hóa đơn tiền phòng, điện nước và theo dõi trạng thái thanh toán.",
  "Tiếp nhận báo cáo sự cố, cập nhật quá trình xử lý và phản hồi sinh viên.",
];

const quickGuides = [
  {
    title: "Đăng ký phòng",
    icon: <HomeOutlined />,
    color: "red",
    items: [
      "Vào Dashboard sinh viên, chọn Đăng ký phòng.",
      "Lọc theo khu nhà hoặc nhập số phòng cần tìm.",
      "Chọn phòng còn chỗ và xác nhận gửi đơn.",
      "Theo dõi trạng thái tại tab Đơn đã đăng ký.",
    ],
  },
  {
    title: "Chuyển hoặc trả phòng",
    icon: <SwapOutlined />,
    color: "blue",
    items: [
      "Chỉ gửi yêu cầu khi đang có hợp đồng lưu trú hiệu lực.",
      "Nhập lý do chuyển hoặc trả phòng rõ ràng.",
      "Ban quản lý kiểm tra tình trạng phòng và công nợ.",
      "Kết quả được cập nhật vào đơn và thông báo qua hệ thống.",
    ],
  },
  {
    title: "Thanh toán hóa đơn",
    icon: <CreditCardOutlined />,
    color: "gold",
    items: [
      "Vào mục Hóa đơn phòng hoặc Hóa đơn điện nước.",
      "Kiểm tra số tiền, hạn thanh toán và nội dung hóa đơn.",
      "Thực hiện thanh toán theo hướng dẫn trên hệ thống.",
      "Sau khi thanh toán, trạng thái hóa đơn chuyển sang Đã thanh toán.",
    ],
  },
  {
    title: "Báo cáo sự cố",
    icon: <ToolOutlined />,
    color: "orange",
    items: [
      "Vào Báo cáo sự cố trong menu sinh viên.",
      "Nhập tiêu đề, mô tả, phòng liên quan và ảnh minh họa nếu có.",
      "Theo dõi trạng thái Chờ xử lý, Đang xử lý, Đã xử lý.",
      "Trao đổi thêm qua kênh chat khi cần bổ sung thông tin.",
    ],
  },
];

const faqItems = [
  {
    key: "1",
    label: "Khi nào đơn đăng ký phòng được tính là hoàn tất?",
    children:
      "Đơn hoàn tất khi ban quản lý duyệt yêu cầu, sinh viên thanh toán hóa đơn tiền phòng đúng hạn và hệ thống tạo hợp đồng lưu trú hiệu lực.",
  },
  {
    key: "2",
    label: "Nếu đơn bị từ chối thì xem lý do ở đâu?",
    children:
      "Sinh viên xem lý do tại danh sách đơn đã đăng ký. Ban quản lý nhập ghi chú khi từ chối để sinh viên biết cần bổ sung hoặc điều chỉnh gì.",
  },
  {
    key: "3",
    label: "Có thể gửi nhiều đơn cùng lúc không?",
    children:
      "Không nên gửi trùng nghiệp vụ. Khi có đơn đang chờ xử lý hoặc chờ thanh toán, hệ thống sẽ hạn chế gửi đơn mới để tránh giữ chỗ sai lệch.",
  },
  {
    key: "4",
    label: "Trả phòng trước hạn cần điều kiện gì?",
    children:
      "Sinh viên cần gửi yêu cầu trả phòng, hoàn tất các khoản công nợ, bàn giao phòng và chờ ban quản lý xác nhận kết thúc hợp đồng.",
  },
];

export default function Guide() {
  const navigate = useNavigate();

  return (
    <PublicPageShell>
      <div className="ktx-public-container">
        <Row gutter={[24, 24]} align="middle" style={{ marginBottom: 24 }}>
          <Col xs={24} lg={15}>
            <Tag color="red" icon={<CheckCircleOutlined />}>
              Hướng dẫn sử dụng
            </Tag>
            <Title level={1} style={{ margin: "12px 0 10px", color: "#202124" }}>
              Hướng dẫn hệ thống KTX
            </Title>
            <Paragraph style={{ fontSize: 16, color: "#5f6368", maxWidth: 780 }}>
              Các bước thao tác chính cho sinh viên và ban quản lý, bám theo
              luồng nghiệp vụ đăng ký nội trú, thanh toán, xử lý yêu cầu và hỗ
              trợ sinh hoạt trong ký túc xá.
            </Paragraph>
            <Space wrap>
              <Button
                type="primary"
                icon={<LoginOutlined />}
                style={{ background: MAIN_RED }}
                onClick={() => navigate("/login")}
              >
                Đăng nhập
              </Button>
              <Button icon={<UserAddOutlined />} onClick={() => navigate("/register")}>
                Tạo tài khoản
              </Button>
            </Space>
          </Col>
          <Col xs={24} lg={9}>
            <Card
              style={{
                borderRadius: 8,
                background: "#111827",
                color: "#fff",
                boxShadow: "0 12px 30px rgba(15,23,42,0.18)",
              }}
            >
              <Text style={{ color: "rgba(255,255,255,0.72)" }}>Luồng chuẩn</Text>
              <Title level={3} style={{ color: "#fff", margin: "8px 0" }}>
                Hồ sơ - Đơn - Duyệt - Thanh toán - Lưu trú
              </Title>
              <Paragraph style={{ color: "rgba(255,255,255,0.78)", marginBottom: 0 }}>
                Mọi trạng thái quan trọng đều được theo dõi trong tài khoản sinh viên.
              </Paragraph>
            </Card>
          </Col>
        </Row>

        <Alert
          showIcon
          type="warning"
          style={{ marginBottom: 24 }}
          message="Trước khi đăng ký phòng, sinh viên cần kiểm tra kỹ thông tin cá nhân và chọn đúng giới tính, phòng mong muốn, kỳ đăng ký."
        />

        <Card style={{ borderRadius: 8, marginBottom: 24 }}>
          <Steps
            responsive
            current={4}
            items={studentSteps.map((step) => ({
              title: step.title,
              description: step.description,
              icon: step.icon,
            }))}
          />
        </Card>

        <Tabs
          type="card"
          items={[
            {
              key: "student",
              label: "Sinh viên",
              children: (
                <Row gutter={[16, 16]}>
                  {quickGuides.map((guide) => (
                    <Col xs={24} md={12} key={guide.title}>
                      <Card
                        title={
                          <Space>
                            <span style={{ color: MAIN_RED }}>{guide.icon}</span>
                            {guide.title}
                          </Space>
                        }
                        extra={<Tag color={guide.color}>Quy trình</Tag>}
                        style={{ borderRadius: 8, height: "100%" }}
                      >
                        <ol style={{ paddingLeft: 20, margin: 0 }}>
                          {guide.items.map((item) => (
                            <li key={item} style={{ marginBottom: 8 }}>
                              {item}
                            </li>
                          ))}
                        </ol>
                      </Card>
                    </Col>
                  ))}
                </Row>
              ),
            },
            {
              key: "admin",
              label: "Ban quản lý",
              children: (
                <Card style={{ borderRadius: 8 }}>
                  <Row gutter={[24, 24]}>
                    <Col xs={24} lg={10}>
                      <Title level={3} style={{ marginTop: 0 }}>
                        Nghiệp vụ quản lý
                      </Title>
                      <Paragraph>
                        Tài khoản quản lý sử dụng dashboard riêng để vận hành
                        danh mục, kỳ đăng ký, yêu cầu, hóa đơn, sự cố và kênh chat.
                      </Paragraph>
                      <Button
                        type="primary"
                        style={{ background: MAIN_RED }}
                        onClick={() => navigate("/login")}
                      >
                        Vào hệ thống
                      </Button>
                    </Col>
                    <Col xs={24} lg={14}>
                      <Space direction="vertical" size={12} style={{ width: "100%" }}>
                        {adminFlow.map((item, index) => (
                          <Card key={item} size="small" style={{ borderRadius: 8 }}>
                            <Space align="start">
                              <Tag color="red">{index + 1}</Tag>
                              <Text>{item}</Text>
                            </Space>
                          </Card>
                        ))}
                      </Space>
                    </Col>
                  </Row>
                </Card>
              ),
            },
            {
              key: "support",
              label: "Hỗ trợ",
              children: (
                <Row gutter={[16, 16]}>
                  <Col xs={24} md={8}>
                    <Card style={{ borderRadius: 8, height: "100%" }}>
                      <BankOutlined style={{ fontSize: 26, color: MAIN_RED }} />
                      <Title level={4}>Văn phòng KTX</Title>
                      <Paragraph>
                        Tiếp nhận hồ sơ, xử lý trường hợp đặc biệt và hỗ trợ
                        xác minh thông tin sinh viên.
                      </Paragraph>
                    </Card>
                  </Col>
                  <Col xs={24} md={8}>
                    <Card style={{ borderRadius: 8, height: "100%" }}>
                      <MessageOutlined style={{ fontSize: 26, color: MAIN_RED }} />
                      <Title level={4}>Kênh chat</Title>
                      <Paragraph>
                        Sinh viên nội trú trao đổi với ban quản lý hoặc nhóm
                        phòng, tầng, tòa khi cần hỗ trợ nhanh.
                      </Paragraph>
                    </Card>
                  </Col>
                  <Col xs={24} md={8}>
                    <Card style={{ borderRadius: 8, height: "100%" }}>
                      <ToolOutlined style={{ fontSize: 26, color: MAIN_RED }} />
                      <Title level={4}>Sự cố phòng ở</Title>
                      <Paragraph>
                        Gửi báo cáo kèm mô tả chi tiết để ban quản lý phân công
                        xử lý và cập nhật trạng thái.
                      </Paragraph>
                    </Card>
                  </Col>
                </Row>
              ),
            },
          ]}
        />

        <Divider />

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={14}>
            <Card title="Câu hỏi thường gặp" style={{ borderRadius: 8 }}>
              <Collapse ghost items={faqItems} />
            </Card>
          </Col>
          <Col xs={24} lg={10}>
            <Card title="Gợi ý thao tác nhanh" style={{ borderRadius: 8 }}>
              <Space direction="vertical" size={12} style={{ width: "100%" }}>
                <Button block onClick={() => navigate("/notifications")}>
                  Xem thông báo mới
                </Button>
                <Button block onClick={() => navigate("/login")}>
                  Theo dõi đơn và hóa đơn
                </Button>
                <Button
                  block
                  type="primary"
                  style={{ background: MAIN_RED }}
                  onClick={() => navigate("/register")}
                >
                  Đăng ký tài khoản
                </Button>
              </Space>
            </Card>
          </Col>
        </Row>
      </div>
    </PublicPageShell>
  );
}
