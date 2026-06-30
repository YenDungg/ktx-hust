import { Form, Input, Button, message } from "antd";
import { MailOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import bgImage from "../assets/Cong_KTX.jpg";

export default function ForgotPassword() {
  const onFinish = ({ email }) => {
    console.log("Reset email:", email);
    message.success("Đã gửi email đặt lại mật khẩu (giả lập)");
  };

  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      {/* Background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(6px)",
          transform: "scale(1.05)",
          zIndex: 1,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.35)",
          zIndex: 2,
        }}
      />

      {/* Box */}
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
            width: 360,
            background: "#fff",
            borderRadius: 14,
            padding: 28,
            boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
            textAlign: "center",
          }}
        >
          <h2 style={{ marginBottom: 8 }}>Quên Mật Khẩu? 🤔</h2>

          <p style={{ color: "#666", marginBottom: 24, fontSize: 14 }}>
            Đừng lo lắng! Vui lòng nhập địa chỉ email đã đăng ký. Chúng tôi sẽ
            gửi cho bạn một liên kết để đặt lại mật khẩu.
          </p>

          <Form onFinish={onFinish}>
            <Form.Item
              name="email"
              rules={[
                { required: true, message: "Nhập email của bạn" },
                { type: "email", message: "Email không hợp lệ" },
              ]}
            >
              <Input
                size="large"
                prefix={<MailOutlined />}
                placeholder="Nhập email của bạn"
                style={{ borderRadius: 8 }}
              />
            </Form.Item>

            <Button
              htmlType="submit"
              block
              size="large"
              style={{
                background: "#e60023",
                borderColor: "#e60023",
                color: "#fff",
                borderRadius: 8,
                height: 44,
                marginBottom: 16,
              }}
            >
              Gửi Yêu Cầu
            </Button>
          </Form>

          <Link to="/login" style={{ fontSize: 14 }}>
            Quay lại trang Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
}
