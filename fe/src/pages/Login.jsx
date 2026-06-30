import { Form, Input, Button, Divider, message } from "antd";
import {
  UserOutlined,
  LockOutlined,
  GoogleOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import api, { saveAuth } from "../api";
import bgImage from "../assets/Cong_KTX.jpg";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async ({ username, password }) => {
    setLoading(true);
    try {
      const res = await api.auth.login(username, password);
      saveAuth(res.data);
      message.success(res.message || "Đăng nhập thành công");

      const userType = res.data?.user?.user_type;
      navigate(userType === "student" ? "/student" : "/admin");
    } catch (err) {
      message.error(err.message || "Sai tài khoản hoặc mật khẩu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      {/* Background image */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(3px)",
          transform: "scale(1.05)",
          zIndex: 1,
        }}
      />

      {/* Overlay tối nhẹ */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.35)",
          zIndex: 2,
        }}
      />

      {/* Nút quay về trang chủ */}
      <div style={{ position: "absolute", top: 20, left: 24, zIndex: 10 }}>
        <Link to="/">
          <Button
            icon={<ArrowLeftOutlined />}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.5)",
              color: "#fff",
              borderRadius: 8,
              backdropFilter: "blur(6px)",
              fontWeight: 500,
            }}
          >
            Về trang chủ
          </Button>
        </Link>
      </div>

      {/* Login box */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 380,
            background: "#fff",
            borderRadius: 12,
            padding: 24,
            boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
          }}
        >
          <h2 style={{ textAlign: "center", marginBottom: 24 }}>Đăng nhập</h2>


          <Form onFinish={onFinish}>
            <Form.Item
              name="username"
              rules={[{ required: true, message: "Nhập tài khoản đăng nhập" }]}
            >
              <Input
                size="large"
                prefix={<UserOutlined />}
                placeholder="Tài khoản đăng nhập"
                style={{ borderRadius: 8 }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: "Nhập mật khẩu" }]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder="Mật khẩu"
                style={{ borderRadius: 8 }}
              />
            </Form.Item>

            <div style={{ marginBottom: 16 }}>
              <Link to="/forgot-password">Quên mật khẩu?</Link>
            </div>

            <Button
              htmlType="submit"
              block
              size="large"
              loading={loading}
              style={{
                background: "#e60023",
                borderColor: "#e60023",
                color: "#fff",
                borderRadius: 8,
                height: 44,
              }}
            >
              Đăng nhập
            </Button>
          </Form>

          <Divider plain>HOẶC</Divider>

          <Button
            block
            size="large"
            icon={<GoogleOutlined />}
            style={{ borderRadius: 8, height: 44 }}
          >
            Đăng nhập với Google
          </Button>

          <div style={{ textAlign: "center", marginTop: 16 }}>
            Bạn không có tài khoản? <Link to="/register">Đăng ký ngay</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
