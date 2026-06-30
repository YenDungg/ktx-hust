import {
  Tabs,
  Card,
  Table,
  Tag,
  Form,
  Input,
  Select,
  Button,
  message,
  Spin,
} from "antd";
import { useEffect, useMemo, useState } from "react";
import api from "../../api";

const statusMap = {
  new: { label: "Chờ xử lý", color: "orange" },
  processing: { label: "Đang xử lý", color: "blue" },
  resolved: { label: "Đã xử lý", color: "green" },
};

const formatDate = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "-";

export default function Issues() {
  const [form] = Form.useForm();
  const [issues, setIssues] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedBuildingId, setSelectedBuildingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [issueRes, buildingRes, roomRes] = await Promise.all([
        api.incidents.getMy(),
        api.rooms.getBuildings(),
        api.rooms.getAll(),
      ]);

      setIssues(issueRes.data || []);
      setBuildings(buildingRes.data || []);
      setRooms(roomRes.data || []);
    } catch (err) {
      message.error(err.message || "Không tải được danh sách sự cố");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredRooms = useMemo(() => {
    return rooms.filter(
      (room) => !selectedBuildingId || room.building_id === selectedBuildingId
    );
  }, [rooms, selectedBuildingId]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await api.incidents.create({
        room_id: values.room_id,
        title: values.type,
        description: values.description,
        image_url: values.image_url,
      });
      message.success("Đã gửi báo cáo sự cố");
      form.resetFields();
      setSelectedBuildingId(null);
      await fetchData();
    } catch (err) {
      message.error(err.message || "Không gửi được báo cáo sự cố");
    } finally {
      setSubmitting(false);
    }
  };

  const paginationConfig = (total) => ({
    showSizeChanger: true,
    pageSizeOptions: ["10", "20", "50"],
    showTotal: () => `Tổng số bản ghi: ${total}`,
  });

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin />
      </div>
    );
  }

  return (
    <Tabs
      type="card"
      defaultActiveKey="list"
      items={[
        {
          key: "list",
          label: "Sự cố đã báo",
          children: (
            <Card title="Danh sách sự cố đã báo">
              <Table
                rowKey="report_id"
                dataSource={issues}
                pagination={paginationConfig(issues.length)}
                columns={[
                  {
                    title: "Phòng",
                    render: (_, record) =>
                      record.building_name && record.room_number
                        ? `${record.building_name}-${record.room_number}`
                        : "-",
                  },
                  { title: "Loại sự cố", dataIndex: "title" },
                  { title: "Mô tả", dataIndex: "description" },
                  {
                    title: "Ngày báo",
                    dataIndex: "created_at",
                    render: formatDate,
                  },
                  {
                    title: "Trạng thái",
                    dataIndex: "status",
                    render: (value) => {
                      const status = statusMap[value] || {
                        label: value,
                        color: "default",
                      };
                      return <Tag color={status.color}>{status.label}</Tag>;
                    },
                  },
                  {
                    title: "Ngày xử lý",
                    dataIndex: "resolved_at",
                    render: formatDate,
                  },
                  {
                    title: "Chi phí",
                    dataIndex: "cost",
                    render: (value) =>
                      value ? `${Number(value).toLocaleString("vi-VN")} VND` : "-",
                  },
                  {
                    title: "Ghi chú xử lý",
                    dataIndex: "manager_note",
                    render: (value) => value || "-",
                  },
                ]}
              />
            </Card>
          ),
        },
        {
          key: "create",
          label: "Đơn báo cáo sự cố",
          children: (
            <Card title="Đơn báo cáo sự cố">
              <Form form={form} layout="vertical" onFinish={onSubmit}>
                <Form.Item
                  label="Tòa"
                  name="building_id"
                  rules={[{ required: true, message: "Vui lòng chọn tòa" }]}
                >
                  <Select
                    placeholder="Chọn tòa"
                    onChange={(value) => {
                      setSelectedBuildingId(value);
                      form.setFieldsValue({ room_id: null });
                    }}
                  >
                    {buildings.map((building) => (
                      <Select.Option
                        key={building.building_id}
                        value={building.building_id}
                      >
                        {building.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item
                  label="Phòng"
                  name="room_id"
                  rules={[{ required: true, message: "Vui lòng chọn phòng" }]}
                >
                  <Select
                    placeholder="Chọn phòng"
                    disabled={!selectedBuildingId}
                  >
                    {filteredRooms.map((room) => (
                      <Select.Option key={room.room_id} value={room.room_id}>
                        {room.building_name}-{room.room_number}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item
                  label="Loại sự cố"
                  name="type"
                  rules={[
                    { required: true, message: "Vui lòng chọn loại sự cố" },
                  ]}
                >
                  <Select placeholder="Chọn loại sự cố">
                    <Select.Option value="Điện">Điện</Select.Option>
                    <Select.Option value="Nước">Nước</Select.Option>
                    <Select.Option value="Cơ sở vật chất">
                      Cơ sở vật chất
                    </Select.Option>
                    <Select.Option value="Khác">Khác</Select.Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  label="Mô tả chi tiết"
                  name="description"
                  rules={[{ required: true, message: "Vui lòng nhập mô tả" }]}
                >
                  <Input.TextArea
                    rows={4}
                    placeholder="Mô tả chi tiết sự cố..."
                  />
                </Form.Item>

                <Form.Item label="Ảnh minh họa (URL)" name="image_url">
                  <Input placeholder="https://..." />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    danger
                    htmlType="submit"
                    loading={submitting}
                  >
                    Gửi báo cáo
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          ),
        },
      ]}
    />
  );
}
