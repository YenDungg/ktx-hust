import { useEffect, useState } from "react";
import {
  Row,
  Col,
  Avatar,
  Button,
  Divider,
  Spin,
  Alert,
  Empty,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Tag,
} from "antd";
import { UserOutlined, EditOutlined, SaveOutlined, CloseOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import api from "../../api";

const MAIN_RED = "#cf0624";

const display = (value) => value || "—";
const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";

export default function StudentProfile() {
  const [form] = Form.useForm();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      const res = await api.students.getMyProfile();
      setStudent(res.data);
      setError("");
    } catch (err) {
      setError(err.message || "Không tải được hồ sơ sinh viên");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Mở form chỉnh sửa và điền giá trị hiện tại
  const handleOpenEdit = () => {
    form.setFieldsValue({
      full_name: student.full_name,
      phone: student.phone,
      email: student.email,
      birth_date: student.birth_date ? dayjs(student.birth_date) : null,
      gender: student.gender,
      ethnicity: student.ethnicity,
      nationality: student.nationality,
      permanent_address: student.permanent_address,
      personal_email: student.personal_email,
    });
    setEditMode(true);
  };

  const handleCancel = () => {
    setEditMode(false);
    form.resetFields();
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      // Chuyển DatePicker → string ISO
      if (values.birth_date) {
        values.birth_date = values.birth_date.format("YYYY-MM-DD");
      }

      const res = await api.students.updateMyProfile(values);
      setStudent(res.data);
      setEditMode(false);
      message.success(res.message || "Cập nhật hồ sơ thành công");
    } catch (err) {
      if (err?.errorFields) return; // validation error – Ant Design tự hiện
      message.error(err.message || "Không cập nhật được hồ sơ");
    } finally {
      setSaving(false);
    }
  };

  /* ── Loading / Error states ── */
  if (loading)
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin />
      </div>
    );
  if (error) return <Alert type="error" showIcon message={error} />;
  if (!student) return <Empty description="Không có dữ liệu hồ sơ" />;

  const relatives = student.relatives || [];

  /* ── View mode ── */
  const viewContent = (
    <>
      {/* Header */}
      <Row gutter={24} style={{ marginBottom: 8 }}>
        <Col span={6} style={{ textAlign: "center" }}>
          <Avatar size={110} src={student.avatar} icon={<UserOutlined />} />
          <p style={{ marginTop: 12, fontWeight: 700, fontSize: 16 }}>
            {display(student.full_name)}
          </p>
          <p style={{ color: "#888", marginTop: -8 }}>MSSV: {display(student.student_code)}</p>
        </Col>

        <Col span={18}>
          <Divider orientation="left">Thông tin cá nhân</Divider>
          <Row gutter={[16, 10]}>
            <Col span={12}>
              <span style={{ color: "#888" }}>Ngày sinh:</span>{" "}
              <strong>{formatDate(student.birth_date)}</strong>
            </Col>
            <Col span={12}>
              <span style={{ color: "#888" }}>Giới tính:</span>{" "}
              <strong>{display(student.gender)}</strong>
            </Col>
            <Col span={12}>
              <span style={{ color: "#888" }}>CCCD:</span>{" "}
              <strong>{display(student.cccd)}</strong>
            </Col>
            <Col span={12}>
              <span style={{ color: "#888" }}>Dân tộc:</span>{" "}
              <strong>{display(student.ethnicity)}</strong>
            </Col>
            <Col span={12}>
              <span style={{ color: "#888" }}>Quốc tịch:</span>{" "}
              <strong>{display(student.nationality)}</strong>
            </Col>
            <Col span={12}>
              <span style={{ color: "#888" }}>Đối tượng ưu tiên:</span>{" "}
              {student.priority_group ? (
                <Tag color="orange">{student.priority_group}</Tag>
              ) : (
                "—"
              )}
            </Col>
          </Row>

          <Divider orientation="left">Liên hệ</Divider>
          <Row gutter={[16, 10]}>
            <Col span={12}>
              <span style={{ color: "#888" }}>Số điện thoại:</span>{" "}
              <strong>{display(student.phone)}</strong>
            </Col>
            <Col span={12}>
              <span style={{ color: "#888" }}>Email hệ thống:</span>{" "}
              <strong>{display(student.email)}</strong>
            </Col>
            <Col span={12}>
              <span style={{ color: "#888" }}>Email cá nhân:</span>{" "}
              <strong>{display(student.personal_email)}</strong>
            </Col>
            <Col span={24}>
              <span style={{ color: "#888" }}>Địa chỉ thường trú:</span>{" "}
              <strong>{display(student.permanent_address)}</strong>
            </Col>
          </Row>

          <Divider orientation="left">Học vấn</Divider>
          <Row gutter={[16, 10]}>
            <Col span={12}>
              <span style={{ color: "#888" }}>Ngành/Khoa:</span>{" "}
              <strong>{display(student.department)}</strong>
            </Col>
            <Col span={12}>
              <span style={{ color: "#888" }}>Lớp:</span>{" "}
              <strong>{display(student.class_name)}</strong>
            </Col>
            <Col span={12}>
              <span style={{ color: "#888" }}>Khóa:</span>{" "}
              <strong>{display(student.intake)}</strong>
            </Col>
          </Row>

          <Divider orientation="left">Thông tin lưu trú</Divider>
          <Row gutter={[16, 10]}>
            <Col span={12}>
              <span style={{ color: "#888" }}>Phòng hiện tại:</span>{" "}
              <strong>
                {student.current_contract
                  ? `${student.current_contract.building_name} – Phòng ${student.current_contract.room_number}`
                  : "—"}
              </strong>
            </Col>
            <Col span={12}>
              <span style={{ color: "#888" }}>Trạng thái hợp đồng:</span>{" "}
              {student.current_contract?.status ? (
                <Tag
                  color={
                    student.current_contract.status === "active"
                      ? "green"
                      : student.current_contract.status === "pending_payment"
                      ? "gold"
                      : "default"
                  }
                >
                  {student.current_contract.status}
                </Tag>
              ) : (
                "—"
              )}
            </Col>
          </Row>
        </Col>
      </Row>

      {/* Thân nhân */}
      <Divider orientation="left">Thông tin thân nhân</Divider>
      {relatives.length === 0 ? (
        <p style={{ color: "#aaa" }}>Chưa có thông tin thân nhân.</p>
      ) : (
        <Row gutter={[0, 12]}>
          {relatives.map((r) => (
            <Col span={24} key={r.relative_id}>
              <Row gutter={[16, 8]}
                style={{
                  background: "#fafafa",
                  borderRadius: 8,
                  padding: "10px 16px",
                  border: "1px solid #f0f0f0",
                }}
              >
                <Col span={12}>
                  <span style={{ color: "#888" }}>Họ tên:</span>{" "}
                  <strong>{display(r.full_name)}</strong>
                </Col>
                <Col span={12}>
                  <span style={{ color: "#888" }}>Quan hệ:</span>{" "}
                  <strong>{display(r.relationship)}</strong>
                </Col>
                <Col span={12}>
                  <span style={{ color: "#888" }}>SĐT:</span>{" "}
                  <strong>{display(r.phone)}</strong>
                </Col>
                <Col span={12}>
                  <span style={{ color: "#888" }}>Địa chỉ:</span>{" "}
                  <strong>{display(r.address)}</strong>
                </Col>
              </Row>
            </Col>
          ))}
        </Row>
      )}

      {/* Action */}
      <div style={{ textAlign: "right", marginTop: 24 }}>
        <Button
          type="primary"
          icon={<EditOutlined />}
          onClick={handleOpenEdit}
          style={{ background: MAIN_RED, border: "none" }}
        >
          Chỉnh sửa hồ sơ
        </Button>
      </div>
    </>
  );

  /* ── Edit mode ── */
  const editContent = (
    <Form form={form} layout="vertical">
      <Divider orientation="left">Thông tin cá nhân</Divider>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Họ và tên"
            name="full_name"
            rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
          >
            <Input placeholder="Họ và tên" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Ngày sinh" name="birth_date">
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" placeholder="Chọn ngày sinh" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Giới tính" name="gender">
            <Select placeholder="Chọn giới tính">
              <Select.Option value="Nam">Nam</Select.Option>
              <Select.Option value="Nữ">Nữ</Select.Option>
              <Select.Option value="Khác">Khác</Select.Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Dân tộc" name="ethnicity">
            <Input placeholder="VD: Kinh, Tày, Mường..." />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Quốc tịch" name="nationality">
            <Input placeholder="VD: Việt Nam" />
          </Form.Item>
        </Col>
      </Row>

      <Divider orientation="left">Liên hệ</Divider>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[{ required: true, message: "Vui lòng nhập số điện thoại" }]}
          >
            <Input placeholder="Số điện thoại" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Email hệ thống"
            name="email"
            rules={[{ type: "email", message: "Email không hợp lệ" }]}
          >
            <Input placeholder="Email đăng nhập hệ thống" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Email cá nhân"
            name="personal_email"
            rules={[{ type: "email", message: "Email không hợp lệ" }]}
          >
            <Input placeholder="Email cá nhân" />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label="Địa chỉ thường trú" name="permanent_address">
            <Input.TextArea rows={3} placeholder="Địa chỉ thường trú" />
          </Form.Item>
        </Col>
      </Row>

      <Divider />
      <p style={{ color: "#888", fontSize: 13, marginBottom: 16 }}>
        <strong>Lưu ý:</strong> Các thông tin như MSSV, CCCD, lớp học, ngành học chỉ có thể
        chỉnh sửa bởi Ban quản lý.
      </p>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <Button icon={<CloseOutlined />} onClick={handleCancel} disabled={saving}>
          Hủy
        </Button>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          loading={saving}
          onClick={handleSave}
          style={{ background: MAIN_RED, border: "none" }}
        >
          Lưu thay đổi
        </Button>
      </div>
    </Form>
  );

  return editMode ? editContent : viewContent;
}
