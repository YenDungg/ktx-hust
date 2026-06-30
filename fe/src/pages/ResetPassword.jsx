import { Form, Input, Button, message } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/Cong_KTX.jpg";

export default function ResetPassword() {
  const navigate = useNavigate();

  const onFinish = ({ password }) => {
    console.log("New password:", password);
    message.success("Cập nhật mật khẩu thành công (giả lập)");
    navigate("/login");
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
          <h2 style={{ marginBottom: 8 }}>Đặt lại mật khẩu</h2>

          <p style={{ color: "#666", marginBottom: 24, fontSize: 14 }}>
            Vui lòng tạo mật khẩu mới mạnh và dễ nhớ.
          </p>

          <Form onFinish={onFinish}>
            <Form.Item
              name="password"
              rules={[
                { required: true, message: "Nhập mật khẩu mới" },
                { min: 6, message: "Mật khẩu tối thiểu 6 ký tự" },
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder="Nhập mật khẩu mới"
                style={{ borderRadius: 8 }}
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={["password"]}
              rules={[
                { required: true, message: "Xác nhận mật khẩu mới" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error("Mật khẩu xác nhận không khớp")
                    );
                  },
                }),
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder="Nhập lại mật khẩu mới"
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
                marginTop: 8,
              }}
            >
              Cập nhật mật khẩu
            </Button>
          </Form>
        </div>
      </div>
    </div>
  );
}
