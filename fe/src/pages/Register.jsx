import {
  Form,
  Input,
  Button,
  Select,
  DatePicker,
  message,
  Row,
  Col,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  LockOutlined,
  ManOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import api from "../api";
import bgImage from "../assets/Cong_KTX.jpg";

const { Option } = Select;

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await api.auth.register({
        username: values.username,
        full_name: values.fullName,
        birth_date: values.dob?.format("YYYY-MM-DD"),
        email: values.email,
        phone: values.phone,
        gender: values.gender,
        user_type: "student",
        password: values.password,
      });
      message.success("Đăng ký thành công");
      navigate("/login");
    } catch (err) {
      message.error(err.message || "Đăng ký thất bại");
    } finally {
      setLoading(false);
    }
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
          filter: "blur(3px)",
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

      {/* Register box */}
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
            width: 640, // 👈 rộng hơn để form vuông
            background: "#fff",
            borderRadius: 14,
            padding: 28,
            boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
          }}
        >
          <h2 style={{ textAlign: "center", marginBottom: 24 }}>Đăng ký</h2>

          <Form layout="vertical" onFinish={onFinish}>
            <Row gutter={16}>
              {/* CỘT TRÁI */}
              <Col span={12}>
                <Form.Item
                  name="username"
                  label="Tài khoản"
                  rules={[{ required: true, message: "Nhập tài khoản" }]}
                >
                  <Input prefix={<UserOutlined />} placeholder="Tài khoản" />
                </Form.Item>

                <Form.Item
                  name="fullName"
                  label="Họ và tên"
                  rules={[{ required: true, message: "Nhập họ và tên" }]}
                >
                  <Input prefix={<UserOutlined />} placeholder="Họ và tên" />
                </Form.Item>

                <Form.Item
                  name="dob"
                  label="Ngày sinh"
                  rules={[{ required: true, message: "Chọn ngày sinh" }]}
                >
                  <DatePicker
                    style={{ width: "100%" }}
                    placeholder="Ngày sinh"
                  />
                </Form.Item>

                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: "Nhập email" },
                    { type: "email", message: "Email không hợp lệ" },
                  ]}
                >
                  <Input prefix={<MailOutlined />} placeholder="Email" />
                </Form.Item>
              </Col>

              {/* CỘT PHẢI */}
              <Col span={12}>
                <Form.Item
                  name="gender"
                  label="Giới tính"
                  rules={[{ required: true, message: "Chọn giới tính" }]}
                >
                  <Select placeholder="Chọn giới tính">
                    <Option value="Nam">Nam</Option>
                    <Option value="Nữ">Nữ</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="password"
                  label="Mật khẩu"
                  rules={[
                    { required: true, message: "Nhập mật khẩu" },
                    { min: 6, message: "Tối thiểu 6 ký tự" },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                  />
                </Form.Item>

                <Form.Item
                  name="confirmPassword"
                  label="Xác nhận mật khẩu"
                  dependencies={["password"]}
                  rules={[
                    { required: true, message: "Xác nhận mật khẩu" },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("password") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error("Mật khẩu xác nhận không khớp"),
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Xác nhận mật khẩu"
                  />
                </Form.Item>

                <Form.Item
                  name="phone"
                  label="Số điện thoại"
                  rules={[{ required: true, message: "Nhập số điện thoại" }]}
                >
                  <Input
                    prefix={<PhoneOutlined />}
                    placeholder="Số điện thoại"
                  />
                </Form.Item>
              </Col>
            </Row>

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
                marginTop: 8,
              }}
            >
              ĐĂNG KÝ
            </Button>
          </Form>

          <div style={{ textAlign: "center", marginTop: 16 }}>
            Bạn đã có tài khoản? <Link to="/login">Đăng nhập</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
