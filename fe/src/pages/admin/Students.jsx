import {
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Spin,
  Table,
  Tabs,
  Tag,
  message,
} from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import api from "../../api";

const formatMoney = (value) => Number(value || 0).toLocaleString("vi-VN") + " VND";

export default function Students() {
  const [form] = Form.useForm();
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchStudents = async (keyword = search) => {
    setLoading(true);
    try {
      const res = await api.students.getAll({ search: keyword, limit: 100 });
      setStudents(res.data || []);
    } catch (err) {
      message.error(err.message || "Không tải được sinh viên");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setSelectedStudent(null);
    form.resetFields();
    setModalMode("create");
  };

  const openEdit = async (record, mode = "edit") => {
    setLoading(true);
    try {
      const res = await api.students.getById(record.student_id);
      setSelectedStudent(res.data);
      form.setFieldsValue({
        ...res.data,
        birth_date: res.data.birth_date ? dayjs(res.data.birth_date) : undefined,
      });
      setModalMode(mode);
    } catch (err) {
      message.error(err.message || "Không tải được chi tiết sinh viên");
    } finally {
      setLoading(false);
    }
  };

  const submitStudent = async (values) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        birth_date: values.birth_date?.format("YYYY-MM-DD"),
      };
      if (modalMode === "create") {
        await api.students.create(payload);
        message.success("Đã thêm sinh viên");
      } else {
        await api.students.update(selectedStudent.student_id, payload);
        message.success("Đã cập nhật sinh viên");
      }
      setModalMode(null);
      await fetchStudents();
    } catch (err) {
      message.error(err.message || "Không lưu được sinh viên");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { title: "MSSV", dataIndex: "student_code" },
    { title: "Họ tên", dataIndex: "full_name" },
    { title: "Lớp", dataIndex: "class_name" },
    { title: "Khoa/Viện", dataIndex: "department" },
    { title: "Giới tính", dataIndex: "gender" },
    { title: "SĐT", dataIndex: "phone" },
    {
      title: "Trạng thái",
      dataIndex: "is_active",
      render: (value) => Number(value) === 1 ? <Tag color="green">Hoạt động</Tag> : <Tag>Khóa</Tag>,
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => openEdit(record, "view")}>Xem</Button>
          <Button size="small" type="primary" onClick={() => openEdit(record)}>Sửa</Button>
        </Space>
      ),
    },
  ];

  return (
    <Card title="Quản lý sinh viên">
      <Space style={{ marginBottom: 16 }} wrap>
        <Input.Search
          allowClear
          placeholder="Tìm MSSV hoặc họ tên"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onSearch={fetchStudents}
          style={{ width: 320 }}
        />
        <Button type="primary" danger onClick={openCreate}>Thêm sinh viên</Button>
      </Space>

      {loading && !modalMode ? (
        <div style={{ textAlign: "center", padding: 48 }}><Spin /></div>
      ) : (
        <Table rowKey="student_id" columns={columns} dataSource={students} pagination={{ pageSize: 10 }} />
      )}

      <Modal
        open={!!modalMode}
        onCancel={() => setModalMode(null)}
        footer={null}
        width={980}
        title={modalMode === "create" ? "Thêm sinh viên" : modalMode === "view" ? "Chi tiết sinh viên" : "Chỉnh sửa sinh viên"}
      >
        {modalMode === "view" && selectedStudent ? (
          <Tabs
            items={[
              {
                key: "info",
                label: "Hồ sơ",
                children: (
                  <Descriptions bordered column={2}>
                    <Descriptions.Item label="MSSV">{selectedStudent.student_code}</Descriptions.Item>
                    <Descriptions.Item label="Họ tên">{selectedStudent.full_name}</Descriptions.Item>
                    <Descriptions.Item label="Email">{selectedStudent.email}</Descriptions.Item>
                    <Descriptions.Item label="SĐT">{selectedStudent.phone}</Descriptions.Item>
                    <Descriptions.Item label="Lớp">{selectedStudent.class_name}</Descriptions.Item>
                    <Descriptions.Item label="Khoa/Viện">{selectedStudent.department}</Descriptions.Item>
                    <Descriptions.Item label="CCCD">{selectedStudent.cccd}</Descriptions.Item>
                    <Descriptions.Item label="Địa chỉ">{selectedStudent.permanent_address}</Descriptions.Item>
                    <Descriptions.Item label="Đối tượng ưu tiên">{selectedStudent.priority_group || "-"}</Descriptions.Item>
                    <Descriptions.Item label="Phòng hiện tại">
                      {selectedStudent.current_contract
                        ? `${selectedStudent.current_contract.building_name}-${selectedStudent.current_contract.room_number}`
                        : "-"}
                    </Descriptions.Item>
                  </Descriptions>
                ),
              },
              {
                key: "requests",
                label: "Đơn đăng ký",
                children: (
                  <Table
                    rowKey="waitlist_id"
                    dataSource={selectedStudent.requests || []}
                    pagination={false}
                    columns={[
                      { title: "Loại", dataIndex: "request_type" },
                      { title: "Trạng thái", dataIndex: "status" },
                      { title: "Phòng", render: (_, r) => r.desired_building_name ? `${r.desired_building_name}-${r.desired_room_number}` : "-" },
                      { title: "Ghi chú", dataIndex: "note", render: (v) => v || "-" },
                    ]}
                  />
                ),
              },
              {
                key: "bills",
                label: "Hóa đơn",
                children: (
                  <Table
                    rowKey="bill_id"
                    dataSource={selectedStudent.bills || []}
                    pagination={false}
                    columns={[
                      { title: "Nội dung", dataIndex: "title" },
                      { title: "Loại", dataIndex: "type" },
                      { title: "Số tiền", dataIndex: "total_amount", render: formatMoney },
                      { title: "Trạng thái", dataIndex: "payment_status" },
                    ]}
                  />
                ),
              },
            ]}
          />
        ) : (
          <Form form={form} layout="vertical" onFinish={submitStudent}>
            <Row gutter={16}>
              <Col span={8}><Form.Item name="username" label="Tài khoản" rules={[{ required: modalMode === "create" }]}><Input disabled={modalMode !== "create"} /></Form.Item></Col>
              <Col span={8}><Form.Item name="password" label="Mật khẩu"><Input.Password placeholder="Mặc định password123" disabled={modalMode !== "create"} /></Form.Item></Col>
              <Col span={8}><Form.Item name="student_code" label="MSSV" rules={[{ required: modalMode === "create" }]}><Input disabled={modalMode !== "create"} /></Form.Item></Col>
              <Col span={8}><Form.Item name="full_name" label="Họ tên" rules={[{ required: true }]}><Input /></Form.Item></Col>
              <Col span={8}><Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}><Input /></Form.Item></Col>
              <Col span={8}><Form.Item name="phone" label="SĐT"><Input /></Form.Item></Col>
              <Col span={8}><Form.Item name="birth_date" label="Ngày sinh"><DatePicker style={{ width: "100%" }} /></Form.Item></Col>
              <Col span={8}><Form.Item name="gender" label="Giới tính" rules={[{ required: true }]}><Select options={[{ value: "Nam" }, { value: "Nữ" }]} /></Form.Item></Col>
              <Col span={8}><Form.Item name="class_name" label="Lớp"><Input /></Form.Item></Col>
              <Col span={8}><Form.Item name="department" label="Khoa/Viện"><Input /></Form.Item></Col>
              <Col span={8}><Form.Item name="intake" label="Khóa"><Input /></Form.Item></Col>
              <Col span={8}><Form.Item name="cccd" label="CCCD"><Input /></Form.Item></Col>
              <Col span={12}><Form.Item name="permanent_address" label="Địa chỉ thường trú"><Input /></Form.Item></Col>
              <Col span={12}><Form.Item name="priority_group" label="Đối tượng ưu tiên"><Input /></Form.Item></Col>
            </Row>
            <Button type="primary" danger htmlType="submit" loading={saving}>Lưu</Button>
          </Form>
        )}
      </Modal>
    </Card>
  );
}
