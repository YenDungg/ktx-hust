import { Button, Col, Divider, Layout, Row, Space } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";
import KTXChatbot from "./KTXChatbot";
import hustLogo from "../assets/hust-logo.png";

const { Header, Content, Footer } = Layout;
const MAIN_RED = "#cf0624";

export default function PublicPageShell({ children }) {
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
      <style>{`
        .ktx-public-header {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .ktx-public-nav {
          flex: 1;
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .ktx-public-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .ktx-public-content {
          background: #f5f6f8;
          min-height: calc(100vh - 64px);
        }
        .ktx-public-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 32px 24px 48px;
        }
        @media (max-width: 900px) {
          .ktx-public-header {
            height: auto !important;
            line-height: normal !important;
            padding: 14px 16px !important;
            align-items: flex-start;
            flex-wrap: wrap;
          }
          .ktx-public-nav {
            order: 3;
            flex-basis: 100%;
            justify-content: flex-start;
          }
          .ktx-public-actions {
            margin-left: auto;
          }
        }
        @media (max-width: 560px) {
          .ktx-public-actions .hide-mobile {
            display: none;
          }
          .ktx-public-container {
            padding: 24px 14px 36px;
          }
        }
      `}</style>

      <Layout>
        <Header
          className="ktx-public-header"
          style={{
            background: "#fff",
            padding: "0 32px",
            position: "sticky",
            top: 0,
            zIndex: 1000,
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          }}
        >
          <div
            onClick={() => navigate("/")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
            }}
          >
            <img src={hustLogo} alt="HUST" style={{ height: 34 }} />
            <span style={{ fontSize: 20, fontWeight: 700, color: MAIN_RED }}>
              KTX
            </span>
          </div>

          <div className="ktx-public-nav">
            {menuConfig.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  style={{
                    borderRadius: 20,
                    padding: "0 18px",
                    fontWeight: 700,
                    background: isActive ? MAIN_RED : "transparent",
                    color: isActive ? "#fff" : "#333",
                    border: isActive ? `1px solid ${MAIN_RED}` : "none",
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </div>

          <div className="ktx-public-actions">
            <Button
              shape="circle"
              icon={<SearchOutlined />}
              style={{ border: `1px solid ${MAIN_RED}`, color: MAIN_RED }}
            />
            <Button
              type="text"
              className="hide-mobile"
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

        <Content className="ktx-public-content">{children}</Content>

        <Footer
          style={{
            background: "#9e0720",
            color: "#fff",
            padding: "40px 80px",
          }}
        >
          <Row gutter={[32, 24]}>
            <Col xs={24} md={8}>
              <Space align="center">
                <img src={hustLogo} alt="HUST" style={{ height: 40 }} />
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>KTX</div>
                  <div style={{ fontSize: 13, opacity: 0.9 }}>
                    Hệ thống quản lý ký túc xá
                  </div>
                </div>
              </Space>
            </Col>

            <Col xs={24} md={8}>
              <h4 style={{ color: "#fff", marginTop: 0 }}>Thông tin liên hệ</h4>
              <p>Đại học Bách khoa Hà Nội</p>
              <p>ktx@hust.edu.vn</p>
              <p>(024) 3869 2000</p>
            </Col>

            <Col xs={24} md={8}>
              <h4 style={{ color: "#fff", marginTop: 0 }}>Bản quyền</h4>
              <p>
                © {new Date().getFullYear()} Trung tâm Dịch vụ & Hỗ trợ Bách khoa
              </p>
              <p>Phát triển bởi hệ thống KTX</p>
            </Col>
          </Row>

          <Divider style={{ borderColor: "rgba(255,255,255,0.2)" }} />
          <div style={{ textAlign: "center", fontSize: 13, opacity: 0.65 }}>
            Hệ thống phục vụ sinh viên nội trú - An toàn - Minh bạch - Hiệu quả
          </div>
        </Footer>
      </Layout>

      <KTXChatbot />
    </>
  );
}
