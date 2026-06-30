import { useRef } from "react";
import { Layout, Button, Card, Divider, Row, Col, Table, Tag } from "antd";
import KTXChatbot from "../components/KTXChatbot";
import {
  SearchOutlined,
  UserOutlined,
  HomeOutlined,
  DashboardOutlined,
  CloudOutlined,
} from "@ant-design/icons";
import hustLogo from "../assets/hust-logo.png";
import bgImage from "../assets/anhdemktx.jpg";
import roomImage from "../assets/roomktx.jpg";
import { useNavigate, useLocation } from "react-router-dom";

const { Header, Content, Footer } = Layout;

const MAIN_RED = "#cf0624ff"; // đỏ đô
const YELLOW = "#fadb14";

export default function Home() {
  const infoRef = useRef(null);
  const handleScrollToInfo = () => {
    infoRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // const roomConfigs = [
  //   {
  //     key: 1,
  //     people: 8,
  //     toilet: 1,
  //     heater: 1,
  //     aircon: 1,
  //   },
  //   {
  //     key: 2,
  //     people: 10,
  //     toilet: 1,
  //     heater: 1,
  //     aircon: 1,
  //   },
  //   {
  //     key: 3,
  //     people: 12,
  //     toilet: 2,
  //     heater: 1,
  //     aircon: 1,
  //   },
  // ];
  const feeTableData = [
    {
      key: 1,
      building: "Phòng 6 người",
      setupFee: 0,
      roomFee: 6540000,
      waterFee: 25000,
      total6Months: 6540000,
      people: 6,
      toilet: 1,
      heater: 1,
      aircon: 1,
    },
    {
      key: 2,
      building: "Phòng 8 người",
      setupFee: 0,
      roomFee: 4620000,
      waterFee: 25000,
      total6Months: 4620000,
      people: 8,
      toilet: 1,
      heater: 1,
      aircon: 1,
    },
    {
      key: 3,
      building: "Phòng 10 người",
      setupFee: 0,
      roomFee: 3540000,
      waterFee: 25000,
      total6Months: 3540000,
      people: 10,
      toilet: 2,
      heater: 1,
      aircon: 1,
    },
    {
      key: 4,
      building: "Phòng 12 người",
      setupFee: 0,
      roomFee: 3200000,
      waterFee: 25000,
      total6Months: 3200000,
      people: 12,
      toilet: 2,
      heater: 1,
      aircon: 1,
    },
  ];

  const columns = [
    {
      title: "Loại phòng",
      dataIndex: "building",
      align: "center",
    },
    {
      title: "Trang bị ban đầu",
      dataIndex: "setupFee",
      align: "right",
      render: (v) => v.toLocaleString(),
    },
    {
      title: "Tiền phòng/kỳ/SV",
      dataIndex: "roomFee",
      align: "right",
      render: (v) => v.toLocaleString(),
    },
    {
      title: "Đơn giá nước/m³",
      dataIndex: "waterFee",
      align: "right",
      render: (v) => v.toLocaleString(),
    },
    {
      title: "Tổng/kỳ",
      dataIndex: "total6Months",
      align: "right",
      render: (v) => (
        <span style={{ color: "#cf0624", fontWeight: 600 }}>
          {v.toLocaleString()}
        </span>
      ),
    },
    {
      title: "Số người/phòng",
      align: "center",
      render: (r) => (
        <>
          <UserOutlined /> {r.people}
        </>
      ),
    },
    {
      title: "Vệ sinh khép kín",
      align: "center",
      render: (r) => (
        <>
          <HomeOutlined /> {r.toilet}
        </>
      ),
    },
    {
      title: "Bình nóng lạnh",
      align: "center",
      render: (r) => (
        <>
          <DashboardOutlined /> {r.heater}
        </>
      ),
    },
    {
      title: "Điều hòa",
      align: "center",
      render: (r) => (
        <>
          <CloudOutlined /> {r.aircon}
        </>
      ),
    },
  ];

  const currentPeriod = {
    code: "2025.1",
    title: "THÔNG TIN XẾP PHÒNG KỲ I - NĂM HỌC 2025–2026",
    buildings: ["B1", "B3", "B5", "B6", "B7", "B8", "B9", "B10", "B13"],
    stayTime: "03/09/2025 – 26/02/2026",
    openTime: "25/08/2025 cho đến khi hết chỗ",
    status: "Đang mở",
    fees: [
      { building: "Phòng 6 người", init: 0, monthly: 6540000 },
      { building: "Phòng 8 người", init: 0, monthly: 4620000 },
      { building: "Phòng 10 người", init: 0, monthly: 3540000 },
      { building: "Phòng 12 người", init: 0, monthly: 3200000 },
    ],
  };

  // const [activeMenu, setActiveMenu] = useState("Trang chủ");

  // const menus = ["Trang chủ", "Thông báo", "Thông tin chung", "Hướng dẫn"];

  const navigate = useNavigate();
  const location = useLocation();

  const menuConfig = [
    { label: "Trang chủ", path: "/" },
    { label: "Thông báo", path: "/notifications" },
    { label: "Thông tin chung", path: "/info" },
    { label: "Hướng dẫn", path: "/guide" },
  ];

  return (
    <>
    <Layout>
      {/* HEADER */}
      <Header
        style={{
          background: "#fff",
          display: "flex",
          alignItems: "center",
          padding: "0 32px",
          position: "sticky", // 👈 QUAN TRỌNG
          top: 0,
          zIndex: 1000,
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <img src={hustLogo} alt="HUST" style={{ height: 34 }} />
          <span style={{ fontSize: 20, fontWeight: 700, color: MAIN_RED }}>
            KTX
          </span>
        </div>

        {/* Menu center */}
        {/* <div
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            gap: 16,
          }}
        >
          {menus.map((item) => {
            const isActive = activeMenu === item;

            return (
              <Button
                key={item}
                onClick={() => setActiveMenu(item)}
                style={{
                  borderRadius: 20,
                  padding: "0 18px",
                  fontWeight: 700,
                  background: isActive ? MAIN_RED : "transparent",
                  color: isActive ? "#fff" : "#333",
                  border: isActive ? `1px solid ${MAIN_RED}` : "none",
                  transition: "all 0.25s ease",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = MAIN_RED;
                    e.currentTarget.style.color = "#fff";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "#333";
                  }
                }}
              >
                {item}
              </Button>
            );
          })}
        </div> */}

        <div
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            gap: 16,
          }}
        >
          {menuConfig.map((item) => {
            const isActive = location.pathname === item.path;

            return (
              <Button
                key={item.path}
                onClick={() => {
                  if (item.label === "Thông tin chung") {
                    handleScrollToInfo(); // 👈 CUỘN
                  } else {
                    navigate(item.path);
                  }
                }}
                style={{
                  borderRadius: 20,
                  padding: "0 18px",
                  fontWeight: 700,
                  background: isActive ? MAIN_RED : "transparent",
                  color: isActive ? "#fff" : "#333",
                  border: isActive ? `1px solid ${MAIN_RED}` : "none",
                  transition: "all 0.25s ease",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = MAIN_RED;
                    e.currentTarget.style.color = "#fff";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "#333";
                  }
                }}
              >
                {item.label}
              </Button>
            );
          })}
        </div>

        {/* Right actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Button
            type="text"
            style={{ fontWeight: 700 }}
            onClick={() => navigate("/login")}
          >
            Đăng nhập
          </Button>

          <Button
            style={{
              background: MAIN_RED,
              color: "#fff",
              borderRadius: 20,
              padding: "0 18px",
              fontWeight: 700,
            }}
            onClick={() => navigate("/register")}
          >
            Đăng ký
          </Button>
        </div>
      </Header>

      {/* HERO */}
      <Content>
        <div
          style={{
            position: "relative",
            minHeight: 440,
            backgroundImage: `linear-gradient(
              rgba(139,28,45,0.45),
              rgba(139,28,45,0.45)
            ), url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            padding: "60px 80px",
            color: "#fff",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {/* Text */}
            <div style={{ maxWidth: 520 }}>
              <h1 style={{ fontSize: 42, marginBottom: 16 }}>
                Hệ thống <span style={{ color: YELLOW }}>vững vàng</span>
                <br />
                Ký túc <span style={{ color: YELLOW }}>an toàn</span>
              </h1>

              <p style={{ fontSize: 16, lineHeight: 1.6 }}>
                Cổng thông tin quản lý ký túc xá hỗ trợ sinh viên đăng ký nội
                trú, theo dõi thông báo và quản lý sinh hoạt một cách an toàn và
                hiệu quả.
              </p>
            </div>

            {/* Image + glass */}
            <div style={{ position: "relative" }}>
              {/* Glass dưới ảnh */}
              <div
                style={{
                  position: "absolute",
                  top: -20,
                  left: -20,
                  width: 460,
                  height: 320,
                  borderRadius: 18,
                  background: "rgba(255,255,255,0.12)",
                  backdropFilter: "blur(10px)",
                }}
              />

              <img
                src={roomImage}
                alt="KTX Room"
                style={{
                  position: "relative",
                  width: 420,
                  borderRadius: 16,
                  boxShadow: "0 20px 40px rgba(0,0,0,0.35)",
                }}
              />

              {/* Box 4k+ */}
              <div
                style={{
                  position: "absolute",
                  top: -20,
                  right: -20,
                  background: "#fff",
                  padding: "12px 18px",
                  borderRadius: 12,
                  textAlign: "center",
                  fontWeight: 800,
                  color: MAIN_RED,
                  boxShadow: "0 10px 20px rgba(0,0,0,0.15)",
                }}
              >
                4k+
                <div style={{ fontWeight: 450, color: "#333" }}>
                  Sinh viên nội trú
                </div>
              </div>

              {/* Box 400+ */}
              <div
                style={{
                  position: "absolute",
                  bottom: -20,
                  left: -20,
                  background: "#fff",
                  padding: "12px 18px",
                  borderRadius: 12,
                  textAlign: "center",
                  fontWeight: 800,
                  color: MAIN_RED,
                  boxShadow: "0 10px 20px rgba(0,0,0,0.15)",
                }}
              >
                400+
                <div style={{ fontWeight: 450, color: "#333" }}>
                  Phòng ký túc
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section dưới */}
        <div
          style={{
            padding: "80px 80px 40px",
            textAlign: "center",
            background: "#fff",
          }}
        >
          <h2 style={{ fontSize: 32, marginBottom: 12 }}>
            Dành cho tất cả sinh viên
          </h2>

          <p style={{ maxWidth: 720, margin: "0 auto", color: "#555" }}>
            Hệ thống quản lý ký túc xá giúp sinh viên tiếp cận thông tin nhanh
            chóng, đăng ký nội trú thuận tiện và xây dựng môi trường sống an
            toàn, kỷ luật và văn minh.
          </p>
        </div>
      </Content>
      <Card
        ref={infoRef}
        title={
          <span style={{ color: "#fff", fontWeight: 600 }}>
            Thông tin chung
          </span>
        }
        headStyle={{
          background: "#cf0624",
          borderRadius: "8px 8px 0 0",
        }}
        bodyStyle={{ padding: 24 }}
        style={{
          borderRadius: 8,
          marginTop: 24,
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        }}
      >
        <h2 style={{ color: "#cf0624", textAlign: "center" }}>
          {currentPeriod.title}
        </h2>

        <Divider />

        <Row gutter={16}>
          <Col span={12}>
            <p>
              <strong>Nhà xếp ở:</strong> {currentPeriod.buildings.join(", ")}
            </p>
            <p>
              <strong>Thời gian tính ở:</strong> {currentPeriod.stayTime}
            </p>
          </Col>

          <Col span={12}>
            <p>
              <strong>Thời gian mở đăng ký:</strong> {currentPeriod.openTime}
            </p>
            <p>
              <strong>Trạng thái:</strong>{" "}
              <Tag color="green">{currentPeriod.status}</Tag>
            </p>
          </Col>
        </Row>

        <Divider orientation="left">Mức lệ phí các tòa</Divider>

        <Table
          // pagination={false}
          // rowKey="building"
          // columns={columns}
          // dataSource={currentPeriod.fees}
          columns={columns}
          dataSource={feeTableData}
          pagination={false}
          bordered={false}
          size="middle"
        />
      </Card>
      <Footer
        style={{
          background: "#9e0720ff",
          color: "#fff",
          padding: "40px 80px",
          marginTop: 40,
        }}
      >
        <Row gutter={32}>
          {/* Cột 1: Logo + tên */}
          <Col span={8}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <img src={hustLogo} alt="HUST" style={{ height: 40 }} />
              <div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>KTX</div>
                <div style={{ fontSize: 13, opacity: 0.9 }}>
                  Hệ thống quản lý ký túc xá
                </div>
              </div>
            </div>
          </Col>

          {/* Cột 2: Thông tin */}
          <Col span={8}>
            <h4 style={{ color: "#fff" }}>Thông tin liên hệ</h4>
            <p>📍 Đại học Bách khoa Hà Nội</p>
            <p>📧 ktx@hust.edu.vn</p>
            <p>📞 (024) 3869 2000</p>
          </Col>

          {/* Cột 3: Bản quyền */}
          <Col span={8}>
            <h4 style={{ color: "#fff" }}>Bản quyền</h4>
            <p>
              © {new Date().getFullYear()} Trung tâm Dịch vụ & Hỗ trợ Bách khoa
            </p>
            <p>Phát triển bởi hệ thống KTX</p>
          </Col>
        </Row>

        <Divider style={{ borderColor: "rgba(255,255,255,0.2)" }} />

        <div style={{ textAlign: "center", fontSize: 13, opacity: 0.65 }}>
          Hệ thống phục vụ sinh viên nội trú – An toàn – Minh bạch – Hiệu quả
        </div>
      </Footer>
    </Layout>

    <KTXChatbot />
    </>
  );
}
