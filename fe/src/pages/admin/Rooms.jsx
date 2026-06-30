import { useEffect, useState } from "react";
import {
  Card,
  Button,
  Table,
  Space,
  Tag,
  Spin,
  message,
  Form,
  Input,
  InputNumber,
  Select,
} from "antd";
import api from "../../api";
import EditModal from "../../components/EditModal";

const MAIN_RED = "#cf0624";

const statusMap = {
  available: { label: "Còn chỗ", color: "green" },
  full: { label: "Đã đầy", color: "red" },
  maintenance: { label: "Bảo trì", color: "orange" },
};

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " VND";

export default function AdminRooms() {
  const [form] = Form.useForm();
  const [buildings, setBuildings] = useState([]);
  const [activeBuildingId, setActiveBuildingId] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [creatingBuilding, setCreatingBuilding] = useState(false);

  const fetchBuildings = async () => {
    const res = await api.rooms.getBuildings();
    const data = res.data || [];
    setBuildings(data);
    if (!activeBuildingId && data.length) {
      setActiveBuildingId(data[0].building_id);
    }
    return data;
  };

  const fetchRooms = async (buildingId) => {
    const res = await api.rooms.getAll(
      buildingId ? { building_id: buildingId } : {}
    );
    setRooms(res.data || []);
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const data = await fetchBuildings();
        await fetchRooms(data[0]?.building_id);
      } catch (err) {
        message.error(err.message || "Không tải được danh sách phòng");
      } finally {
        setLoading(false);
      }
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectBuilding = async (buildingId) => {
    setActiveBuildingId(buildingId);
    setLoading(true);
    try {
      await fetchRooms(buildingId);
    } catch (err) {
      message.error(err.message || "Không tải được danh sách phòng");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRoom = async (values) => {
    if (!editingRoom) return;

    setSaving(true);
    try {
      await api.rooms.update(editingRoom.room_id, values);
      message.success("Cập nhật phòng thành công");
      setEditingRoom(null);
      await fetchRooms(activeBuildingId);
    } catch (err) {
      message.error(err.message || "Không cập nhật được phòng");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRoom = async (values) => {
    setSaving(true);
    try {
      await api.rooms.create(values);
      message.success("Thêm phòng thành công");
      setCreatingRoom(false);
      await fetchBuildings();
      await fetchRooms(values.building_id || activeBuildingId);
    } catch (err) {
      message.error(err.message || "Không thêm được phòng");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateBuilding = async (values) => {
    setSaving(true);
    try {
      const res = await api.rooms.createBuilding(values);
      message.success("Thêm tòa nhà thành công");
      setCreatingBuilding(false);
      await fetchBuildings();
      setActiveBuildingId(res.data?.building_id || activeBuildingId);
    } catch (err) {
      message.error(err.message || "Không thêm được tòa nhà");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
      width: 60,
    },
    {
      title: "Tòa",
      dataIndex: "building_name",
    },
    {
      title: "Phòng",
      dataIndex: "room_number",
    },
    {
      title: "Loại phòng",
      dataIndex: "kind_of_room",
    },
    {
      title: "Giới tính",
      dataIndex: "gender",
    },
    {
      title: "VSKK",
      dataIndex: "toilet_count",
      render: (value) => `${value || 0}`,
    },
    {
      title: "Điều hòa",
      dataIndex: "has_aircon",
      render: (value) => (value ? <Tag color="blue">Có</Tag> : <Tag>Không</Tag>),
    },
    {
      title: "Nóng lạnh",
      dataIndex: "has_water_heater",
      render: (value) => (value ? <Tag color="blue">Có</Tag> : <Tag>Không</Tag>),
    },
    {
      title: "Sức chứa",
      dataIndex: "capacity",
    },
    {
      title: "Đang ở",
      dataIndex: "current_occupancy",
    },
    {
      title: "Còn trống",
      render: (_, record) => record.capacity - record.current_occupancy,
    },
    {
      title: "Giá",
      dataIndex: "price",
      render: formatMoney,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (value) => {
        const status = statusMap[value] || { label: value, color: "default" };
        return <Tag color={status.color}>{status.label}</Tag>;
      },
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <Button size="small" onClick={() => setEditingRoom(record)}>
          Chỉnh sửa
        </Button>
      ),
    },
  ];

  return (
    <Card title="Quản lý phòng">
      <Space style={{ marginBottom: 16 }} wrap>
        <strong>Khu nhà:</strong>
        {buildings.map((building) => (
          <Button
            key={building.building_id}
            onClick={() => handleSelectBuilding(building.building_id)}
            style={{
              background:
                activeBuildingId === building.building_id
                  ? MAIN_RED
                  : "#d9d9d9",
              color: activeBuildingId === building.building_id ? "#fff" : "#000",
              border: "none",
              fontWeight: 600,
            }}
          >
            {building.name}
          </Button>
        ))}
        <Button type="primary" danger onClick={() => setCreatingBuilding(true)}>
          Thêm tòa
        </Button>
        <Button type="primary" onClick={() => setCreatingRoom(true)}>
          Thêm phòng
        </Button>
      </Space>

      {loading ? (
        <div style={{ textAlign: "center", padding: 48 }}>
          <Spin />
        </div>
      ) : (
        <>
          <Table
            rowKey="room_id"
            columns={columns}
            dataSource={rooms}
            pagination={{ pageSize: 10 }}
          />

          <div style={{ marginTop: 8 }}>Tổng số bản ghi: {rooms.length}</div>
        </>
      )}

      <EditModal
        open={!!editingRoom}
        title="Chỉnh sửa phòng"
        form={form}
        initialValues={{
          room_number: editingRoom?.room_number,
          kind_of_room: editingRoom?.kind_of_room,
          capacity: editingRoom?.capacity,
          price: editingRoom?.price,
          status: editingRoom?.status,
          gender: editingRoom?.gender,
          toilet_count: editingRoom?.toilet_count,
          has_aircon: editingRoom?.has_aircon,
          has_water_heater: editingRoom?.has_water_heater,
        }}
        onCancel={() => setEditingRoom(null)}
        onSubmit={handleUpdateRoom}
        confirmLoading={saving}
      >
        <Form.Item
          label="Số phòng"
          name="room_number"
          rules={[{ required: true, message: "Vui lòng nhập số phòng" }]}
        >
          <Input placeholder="Số phòng" />
        </Form.Item>

        <Form.Item label="Loại phòng" name="kind_of_room">
          <Input placeholder="Loại phòng" />
        </Form.Item>

        <Form.Item
          label="Sức chứa"
          name="capacity"
          rules={[{ required: true, message: "Vui lòng nhập sức chứa" }]}
        >
          <InputNumber min={1} style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item
          label="Giá phòng"
          name="price"
          rules={[{ required: true, message: "Vui lòng nhập giá phòng" }]}
        >
          <InputNumber min={0} style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item
          label="Trạng thái"
          name="status"
          rules={[{ required: true, message: "Vui lòng chọn trạng thái" }]}
        >
          <Select>
            <Select.Option value="available">Còn chỗ</Select.Option>
            <Select.Option value="full">Đã đầy</Select.Option>
            <Select.Option value="maintenance">Bảo trì</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item
          label="Giới tính"
          name="gender"
          rules={[{ required: true, message: "Vui lòng chọn giới tính" }]}
        >
          <Select>
            <Select.Option value="Nam">Nam</Select.Option>
            <Select.Option value="Nữ">Nữ</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item label="Vệ sinh khép kín" name="toilet_count">
          <InputNumber min={0} style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item label="Điều hòa" name="has_aircon">
          <Select>
            <Select.Option value={1}>Có</Select.Option>
            <Select.Option value={0}>Không</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item label="Nóng lạnh" name="has_water_heater">
          <Select>
            <Select.Option value={1}>Có</Select.Option>
            <Select.Option value={0}>Không</Select.Option>
          </Select>
        </Form.Item>
      </EditModal>

      <EditModal
        open={creatingRoom}
        title="Thêm phòng"
        form={form}
        initialValues={{
          building_id: activeBuildingId,
          kind_of_room: "Phòng 8 người",
          capacity: 8,
          price: 4620000,
          status: "available",
          gender: "Nam",
          toilet_count: 1,
          has_aircon: 1,
          has_water_heater: 1,
        }}
        onCancel={() => setCreatingRoom(false)}
        onSubmit={handleCreateRoom}
        confirmLoading={saving}
      >
        <Form.Item label="Tòa" name="building_id" rules={[{ required: true }]}>
          <Select>
            {buildings.map((building) => (
              <Select.Option key={building.building_id} value={building.building_id}>
                {building.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item label="Số phòng" name="room_number" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Loại phòng" name="kind_of_room">
          <Input />
        </Form.Item>
        <Form.Item label="Sức chứa" name="capacity" rules={[{ required: true }]}>
          <InputNumber min={1} style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item label="Giá phòng" name="price" rules={[{ required: true }]}>
          <InputNumber min={0} style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item label="Giới tính" name="gender" rules={[{ required: true }]}>
          <Select>
            <Select.Option value="Nam">Nam</Select.Option>
            <Select.Option value="Nữ">Nữ</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item label="Vệ sinh khép kín" name="toilet_count">
          <InputNumber min={0} style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item label="Điều hòa" name="has_aircon">
          <Select>
            <Select.Option value={1}>Có</Select.Option>
            <Select.Option value={0}>Không</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item label="Nóng lạnh" name="has_water_heater">
          <Select>
            <Select.Option value={1}>Có</Select.Option>
            <Select.Option value={0}>Không</Select.Option>
          </Select>
        </Form.Item>
      </EditModal>

      <EditModal
        open={creatingBuilding}
        title="Thêm tòa nhà"
        form={form}
        initialValues={{ total_floors: 1 }}
        onCancel={() => setCreatingBuilding(false)}
        onSubmit={handleCreateBuilding}
        confirmLoading={saving}
      >
        <Form.Item label="Tên tòa" name="name" rules={[{ required: true }]}>
          <Input placeholder="B7" />
        </Form.Item>
        <Form.Item label="Số tầng" name="total_floors" rules={[{ required: true }]}>
          <InputNumber min={1} style={{ width: "100%" }} />
        </Form.Item>
      </EditModal>
    </Card>
  );
}
