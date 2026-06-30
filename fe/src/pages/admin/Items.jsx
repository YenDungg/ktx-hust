import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Tabs,
  Typography,
  message,
} from "antd";
import {
  AppstoreOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  HistoryOutlined,
  HomeOutlined,
  InboxOutlined,
  PlusOutlined,
  RollbackOutlined,
  ToolOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import api from "../../api";

const { Title, Text } = Typography;

const conditionMap = {
  good: { label: "Tốt", color: "green" },
  minor_damage: { label: "Hỏng nhẹ", color: "orange" },
  broken: { label: "Hỏng", color: "red" },
};

const unitStatusMap = {
  in_stock: { label: "Trong kho", color: "default" },
  available: { label: "Sẵn sàng", color: "green" },
  assigned: { label: "Đã bàn giao", color: "blue" },
  maintenance: { label: "Bảo trì", color: "orange" },
  retired: { label: "Thanh lý", color: "red" },
};

const scopeMap = {
  room: { label: "Đồ chung", color: "blue" },
  personal: { label: "Đồ cá nhân", color: "purple" },
};

const formatMoney = (value) => Number(value || 0).toLocaleString("vi-VN") + " VND";
const normalizeSearchText = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

function TypesTab() {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState("");
  const [modal, setModal] = useState(null);
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const editingScope = Form.useWatch("scope", form);

  const load = async () => {
    setLoading(true);
    try {
      const response = await api.assets.getAllTypes(search, scopeFilter);
      setTypes(response.data || []);
    } catch (error) {
      message.error(error.message || "Không tải được danh mục vật tư");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, scopeFilter]);

  const openCreate = () => {
    form.resetFields();
    form.setFieldsValue({ unit: "Cái", scope: "room", total_quantity: 0, stock_quantity: 0, per_resident_quantity: 0 });
    setModal({});
  };

  const openEdit = (record) => {
    form.setFieldsValue(record);
    setModal(record);
  };

  const saveType = async (values) => {
    setSaving(true);
    try {
      if (modal?.type_id) {
        await api.assets.updateType(modal.type_id, values);
        message.success("Đã cập nhật loại vật tư");
      } else {
        await api.assets.createType(values);
        message.success("Đã thêm loại vật tư");
      }
      setModal(null);
      form.resetFields();
      await load();
    } catch (error) {
      message.error(error.message || "Không lưu được loại vật tư");
    } finally {
      setSaving(false);
    }
  };

  const removeType = async (typeId) => {
    try {
      await api.assets.deleteType(typeId);
      message.success("Đã xóa loại vật tư");
      await load();
    } catch (error) {
      message.error(error.message || "Không thể xóa loại vật tư đang được sử dụng");
    }
  };

  const columns = [
    {
      title: "Loại",
      dataIndex: "scope",
      width: 120,
      render: (value) => <Tag color={scopeMap[value]?.color}>{scopeMap[value]?.label || value}</Tag>,
    },
    { title: "Tên vật tư", dataIndex: "name" },
    { title: "Đơn vị", dataIndex: "unit", width: 90 },
    { title: "Giá trị", dataIndex: "price", width: 140, render: formatMoney },
    { title: "Tổng SL", dataIndex: "total_quantity", width: 90 },
    {
      title: "Tồn kho",
      dataIndex: "stock_quantity",
      width: 100,
      render: (value) => <Text type={value === 0 ? "danger" : "success"} strong>{value}</Text>,
    },
    {
      title: "Mỗi chỗ ở",
      dataIndex: "per_resident_quantity",
      width: 105,
      render: (value, record) => record.scope === "personal" ? value : "-",
    },
    {
      title: "Thao tác",
      width: 110,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="Xóa loại vật tư này?" onConfirm={() => removeType(record.type_id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Space wrap style={{ marginBottom: 16 }}>
        <Input.Search
          allowClear
          placeholder="Tìm theo tên vật tư"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          style={{ width: 260 }}
        />
        <Select
          allowClear
          value={scopeFilter || undefined}
          placeholder="Tất cả loại"
          style={{ width: 150 }}
          onChange={(value) => setScopeFilter(value || "")}
          options={[
            { value: "room", label: "Đồ chung phòng" },
            { value: "personal", label: "Đồ cá nhân" },
          ]}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Thêm vật tư</Button>
      </Space>

      <Table rowKey="type_id" columns={columns} dataSource={types} loading={loading} pagination={{ pageSize: 12 }} />

      <Modal
        open={modal !== null}
        title={modal?.type_id ? "Sửa loại vật tư" : "Thêm loại vật tư"}
        onCancel={() => { setModal(null); form.resetFields(); }}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={saveType}>
          <Row gutter={12}>
            <Col span={16}>
              <Form.Item name="name" label="Tên vật tư" rules={[{ required: true }]}><Input /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="unit" label="Đơn vị"><Input /></Form.Item>
            </Col>
          </Row>
          <Form.Item name="scope" label="Loại vật tư" rules={[{ required: true }]}>
            <Select options={[{ value: "room", label: "Đồ chung phòng" }, { value: "personal", label: "Đồ cá nhân" }]} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="price" label="Giá trị"><InputNumber min={0} style={{ width: "100%" }} /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="total_quantity" label="Tổng số lượng"><InputNumber min={0} style={{ width: "100%" }} /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="stock_quantity" label="Tồn kho" extra={editingScope === "personal" ? "Tự động tính theo unit" : undefined}>
                <InputNumber min={0} disabled={editingScope === "personal"} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          {editingScope === "personal" && (
            <Form.Item name="per_resident_quantity" label="Số lượng mỗi chỗ ở">
              <InputNumber min={0} style={{ width: "100%" }} />
            </Form.Item>
          )}
          <Form.Item name="description" label="Mô tả"><Input.TextArea rows={2} /></Form.Item>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}>
            <Button onClick={() => { setModal(null); form.resetFields(); }}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={saving}>Lưu</Button>
          </Space>
        </Form>
      </Modal>
    </>
  );
}

function RoomAssetsTab() {
  const [buildings, setBuildings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [assets, setAssets] = useState([]);
  const [assetTypes, setAssetTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [form] = Form.useForm();

  const filteredRooms = useMemo(
    () => rooms.filter((room) => !selectedBuilding || room.building_id === selectedBuilding),
    [rooms, selectedBuilding]
  );

  const loadAssets = async (roomId = selectedRoom) => {
    if (!roomId) { setAssets([]); return; }
    setLoading(true);
    try {
      const response = await api.assets.getRoomAssets(roomId);
      setAssets(response.data || []);
    } catch (error) {
      message.error(error.message || "Không tải được vật tư phòng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([api.rooms.getBuildings(), api.rooms.getAll(), api.assets.getAllTypes("", "room")])
      .then(([buildingResponse, roomResponse, typeResponse]) => {
        const nextBuildings = buildingResponse.data || [];
        setBuildings(nextBuildings);
        setRooms(roomResponse.data || []);
        setAssetTypes(typeResponse.data || []);
        if (nextBuildings.length) setSelectedBuilding(nextBuildings[0].building_id);
      })
      .catch((error) => message.error(error.message || "Không tải được dữ liệu vật tư"));
  }, []);

  useEffect(() => {
    loadAssets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoom]);

  const save = async (values) => {
    try {
      if (modal?.asset_id) await api.assets.updateRoomAsset(modal.asset_id, values);
      else await api.assets.assignAsset(selectedRoom, values);
      message.success("Đã cập nhật vật tư phòng");
      setModal(null);
      form.resetFields();
      await loadAssets();
    } catch (error) {
      message.error(error.message || "Không lưu được vật tư phòng");
    }
  };

  const remove = async (assetId) => {
    try {
      await api.assets.deleteRoomAsset(assetId);
      message.success("Đã thu hồi vật tư về kho");
      await loadAssets();
    } catch (error) {
      message.error(error.message || "Không thể thu hồi vật tư");
    }
  };

  const columns = [
    { title: "Vật tư", dataIndex: "asset_name" },
    { title: "SL", dataIndex: "quantity", width: 70 },
    { title: "Tình trạng", dataIndex: "condition", width: 120, render: (value) => <Tag color={conditionMap[value]?.color}>{conditionMap[value]?.label}</Tag> },
    {
      title: "Thao tác",
      width: 110,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => { form.setFieldsValue(record); setModal(record); }} />
          <Popconfirm title="Thu hồi vật tư này về kho?" onConfirm={() => remove(record.asset_id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Space wrap style={{ marginBottom: 16 }}>
        <Select value={selectedBuilding} style={{ width: 130 }} onChange={(value) => { setSelectedBuilding(value); setSelectedRoom(null); }} placeholder="Chọn tòa">
          {buildings.map((building) => <Select.Option key={building.building_id} value={building.building_id}>{building.name}</Select.Option>)}
        </Select>
        <Select
          showSearch
          value={selectedRoom}
          style={{ width: 170 }}
          placeholder="Chọn phòng"
          onChange={setSelectedRoom}
          optionFilterProp="label"
          filterOption={(input, option) => normalizeSearchText(option?.label).includes(normalizeSearchText(input))}
        >
          {filteredRooms.map((room) => {
            const label = `${room.building_name}-${room.room_number}`;
            return <Select.Option key={room.room_id} value={room.room_id} label={label}>{label}</Select.Option>;
          })}
        </Select>
        <Button type="primary" icon={<PlusOutlined />} disabled={!selectedRoom} onClick={() => { form.resetFields(); form.setFieldsValue({ quantity: 1, condition: "good" }); setModal({}); }}>
          Gán vật tư chung
        </Button>
      </Space>
      {!selectedRoom ? <Alert type="info" showIcon message="Chọn phòng để quản lý vật tư dùng chung." /> : <Table rowKey="asset_id" columns={columns} dataSource={assets} loading={loading} pagination={false} />}

      <Modal open={modal !== null} title={modal?.asset_id ? "Sửa vật tư phòng" : "Gán vật tư vào phòng"} onCancel={() => { setModal(null); form.resetFields(); }} footer={null} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={save}>
          {!modal?.asset_id && (
            <Form.Item name="type_id" label="Loại vật tư" rules={[{ required: true }]}>
              <Select options={assetTypes.map((type) => ({ value: type.type_id, label: `${type.name} - tồn ${type.stock_quantity} ${type.unit}` }))} />
            </Form.Item>
          )}
          <Row gutter={12}>
            <Col span={12}><Form.Item name="quantity" label="Số lượng" rules={[{ required: true }]}><InputNumber min={1} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={12}><Form.Item name="condition" label="Tình trạng" rules={[{ required: true }]}><Select options={Object.entries(conditionMap).map(([value, item]) => ({ value, label: item.label }))} /></Form.Item></Col>
          </Row>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}><Button onClick={() => setModal(null)}>Hủy</Button><Button type="primary" htmlType="submit">Lưu</Button></Space>
        </Form>
      </Modal>
    </>
  );
}

function PersonalAssetsTab() {
  const [buildings, setBuildings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [personalTypes, setPersonalTypes] = useState([]);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [allocateOpen, setAllocateOpen] = useState(false);
  const [assignmentUnit, setAssignmentUnit] = useState(null);
  const [returningAsset, setReturningAsset] = useState(null);
  const [history, setHistory] = useState(null);
  const [allocationForm] = Form.useForm();
  const [assignmentForm] = Form.useForm();
  const [returnForm] = Form.useForm();
  const allocationTypeId = Form.useWatch("type_id", allocationForm);

  const filteredRooms = useMemo(
    () => rooms.filter((room) => !selectedBuilding || room.building_id === selectedBuilding),
    [rooms, selectedBuilding]
  );

  const loadInventory = async (roomId = selectedRoom) => {
    if (!roomId) { setInventory(null); return; }
    setLoading(true);
    try {
      const response = await api.assets.getRoomPersonalInventory(roomId);
      setInventory(response.data || null);
    } catch (error) {
      setInventory(null);
      message.error(error.message || "Không tải được quỹ vật tư cá nhân của phòng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([api.rooms.getBuildings(), api.rooms.getAll(), api.assets.getAllTypes("", "personal")])
      .then(([buildingResponse, roomResponse, typeResponse]) => {
        const nextBuildings = buildingResponse.data || [];
        setBuildings(nextBuildings);
        setRooms(roomResponse.data || []);
        setPersonalTypes(typeResponse.data || []);
        if (nextBuildings.length) setSelectedBuilding(nextBuildings[0].building_id);
      })
      .catch((error) => message.error(error.message || "Không tải được dữ liệu vật tư"));
  }, []);

  useEffect(() => {
    loadInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoom]);

  const selectedType = personalTypes.find((type) => type.type_id === allocationTypeId);
  const selectedSummary = inventory?.summary?.find((item) => item.type_id === allocationTypeId);
  const allocateLimit = selectedType
    ? Math.max(0, Math.min(
      Number(selectedType.stock_quantity || 0),
      Number(selectedType.per_resident_quantity || 0) > 0
        ? Number(selectedSummary?.expected_quantity || 0) - Number(selectedSummary?.allocated_quantity || 0)
        : Number(selectedType.stock_quantity || 0)
    ))
    : undefined;

  const allocate = async (values) => {
    setSaving(true);
    try {
      await api.assets.allocatePersonalUnits(selectedRoom, values);
      message.success("Đã cấp vật tư từ kho vào phòng");
      setAllocateOpen(false);
      allocationForm.resetFields();
      await loadInventory();
    } catch (error) {
      message.error(error.message || "Không cấp được vật tư vào phòng");
    } finally {
      setSaving(false);
    }
  };

  const assign = async (values) => {
    if (!assignmentUnit) return;
    setSaving(true);
    try {
      await api.assets.assignPersonalUnit(assignmentUnit.asset_unit_id, values);
      message.success("Đã bàn giao vật tư cho sinh viên");
      setAssignmentUnit(null);
      assignmentForm.resetFields();
      await loadInventory();
    } catch (error) {
      message.error(error.message || "Không bàn giao được vật tư");
    } finally {
      setSaving(false);
    }
  };

  const returnUnit = async (values) => {
    if (!returningAsset) return;
    setSaving(true);
    try {
      await api.assets.returnPersonalAsset(returningAsset.personal_asset_id, values);
      message.success(values.condition === "broken" ? "Đã ghi nhận vật tư hỏng và chuyển bảo trì" : "Đã ghi nhận trả vật tư về phòng");
      setReturningAsset(null);
      returnForm.resetFields();
      await loadInventory();
    } catch (error) {
      message.error(error.message || "Không ghi nhận được trả vật tư");
    } finally {
      setSaving(false);
    }
  };

  const repair = async (unit) => {
    try {
      await api.assets.repairPersonalUnit(unit.asset_unit_id, { condition: "good" });
      message.success("Vật tư đã sẵn sàng bàn giao lại");
      await loadInventory();
    } catch (error) {
      message.error(error.message || "Không cập nhật được sửa chữa");
    }
  };

  const retire = async (unit) => {
    try {
      await api.assets.retirePersonalUnit(unit.asset_unit_id);
      message.success("Đã thanh lý vật tư");
      await loadInventory();
    } catch (error) {
      message.error(error.message || "Không thanh lý được vật tư");
    }
  };

  const openHistory = async (unitId) => {
    try {
      const response = await api.assets.getPersonalUnitHistory(unitId);
      setHistory(response.data || null);
    } catch (error) {
      message.error(error.message || "Không tải được lịch sử vật tư");
    }
  };

  const openAllocation = () => {
    allocationForm.resetFields();
    allocationForm.setFieldsValue({ condition: "good", quantity: 1 });
    setAllocateOpen(true);
  };

  const openAssignment = (unit) => {
    assignmentForm.resetFields();
    setAssignmentUnit(unit);
  };

  const openReturn = (unit) => {
    returnForm.setFieldsValue({ condition: unit.condition || "good", note: unit.assignment_note || "" });
    setReturningAsset(unit);
  };

  const summaryColumns = [
    { title: "Loại", dataIndex: "asset_name" },
    { title: "Cần cấp", dataIndex: "expected_quantity", width: 90 },
    { title: "Đã cấp", dataIndex: "allocated_quantity", width: 90 },
    { title: "Còn sẵn", dataIndex: "available_quantity", width: 90, render: (value) => <Text type={value ? "success" : "secondary"}>{value}</Text> },
    { title: "Đã bàn giao", dataIndex: "assigned_quantity", width: 110 },
    { title: "Bảo trì", dataIndex: "maintenance_quantity", width: 90, render: (value) => value ? <Tag color="orange">{value}</Tag> : 0 },
  ];

  const unitColumns = [
    { title: "Mã vật tư", dataIndex: "asset_code", width: 160, render: (value) => <Text code>{value}</Text> },
    { title: "Vật tư", dataIndex: "asset_name", width: 130 },
    { title: "Tình trạng", dataIndex: "condition", width: 110, render: (value) => <Tag color={conditionMap[value]?.color}>{conditionMap[value]?.label}</Tag> },
    { title: "Trạng thái", dataIndex: "status", width: 120, render: (value) => <Tag color={unitStatusMap[value]?.color}>{unitStatusMap[value]?.label}</Tag> },
    {
      title: "Sinh viên đang giữ",
      width: 190,
      render: (_, unit) => unit.student_name ? `${unit.student_name} (${unit.student_code})` : "-",
    },
    {
      title: "Thao tác",
      width: 220,
      render: (_, unit) => (
        <Space wrap size={4}>
          <Button size="small" icon={<HistoryOutlined />} onClick={() => openHistory(unit.asset_unit_id)} />
          {unit.status === "available" && <Button size="small" type="primary" onClick={() => openAssignment(unit)}>Bàn giao</Button>}
          {unit.status === "assigned" && <Button size="small" icon={<RollbackOutlined />} onClick={() => openReturn(unit)}>Trả/kiểm kê</Button>}
          {unit.status === "maintenance" && <Button size="small" icon={<ToolOutlined />} onClick={() => repair(unit)}>Đã sửa</Button>}
          {["available", "maintenance"].includes(unit.status) && (
            <Popconfirm title="Thanh lý vật tư này?" onConfirm={() => retire(unit)}>
              <Button size="small" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      <Space wrap style={{ marginBottom: 16 }}>
        <Select value={selectedBuilding} style={{ width: 130 }} onChange={(value) => { setSelectedBuilding(value); setSelectedRoom(null); }} placeholder="Chọn tòa">
          {buildings.map((building) => <Select.Option key={building.building_id} value={building.building_id}>{building.name}</Select.Option>)}
        </Select>
        <Select
          showSearch
          value={selectedRoom}
          style={{ width: 170 }}
          placeholder="Chọn phòng"
          onChange={setSelectedRoom}
          optionFilterProp="label"
          filterOption={(input, option) => normalizeSearchText(option?.label).includes(normalizeSearchText(input))}
        >
          {filteredRooms.map((room) => {
            const label = `${room.building_name}-${room.room_number}`;
            return <Select.Option key={room.room_id} value={room.room_id} label={label}>{label}</Select.Option>;
          })}
        </Select>
        <Button type="primary" icon={<PlusOutlined />} disabled={!selectedRoom} onClick={openAllocation}>Cấp từ kho vào phòng</Button>
      </Space>

      {!selectedRoom ? (
        <Alert type="info" showIcon message="Chọn phòng để cấp và bàn giao giường, tủ cá nhân." />
      ) : loading ? (
        <Spin size="large" style={{ display: "block", margin: "48px auto" }} />
      ) : inventory && (
        <>
          <Descriptions size="small" bordered column={{ xs: 1, sm: 2, md: 4 }} style={{ marginBottom: 16 }}>
            <Descriptions.Item label="Phòng">{inventory.room.building_name}-{inventory.room.room_number}</Descriptions.Item>
            <Descriptions.Item label="Sức chứa">{inventory.room.capacity} sinh viên</Descriptions.Item>
            <Descriptions.Item label="Đang ở">{inventory.room.current_occupancy} sinh viên</Descriptions.Item>
            <Descriptions.Item label="Vật tư trong phòng">{inventory.units.length}</Descriptions.Item>
          </Descriptions>
          <Card size="small" title="Tổng quan quỹ đồ cá nhân" style={{ marginBottom: 16 }}>
            <Table rowKey="type_id" columns={summaryColumns} dataSource={inventory.summary} pagination={false} size="small" />
          </Card>
          <Card size="small" title="Danh sách vật tư">
            <Table rowKey="asset_unit_id" columns={unitColumns} dataSource={inventory.units} pagination={{ pageSize: 12 }} scroll={{ x: 950 }} />
          </Card>
        </>
      )}

      <Modal open={allocateOpen} title="Cấp vật tư từ kho vào phòng" onCancel={() => setAllocateOpen(false)} footer={null} destroyOnClose>
        <Form form={allocationForm} layout="vertical" onFinish={allocate}>
          <Alert type="info" showIcon style={{ marginBottom: 12 }} message="Giường/tủ có định mức sẽ không được cấp vượt sức chứa của phòng." />
          <Form.Item name="type_id" label="Loại vật tư" rules={[{ required: true }]}>
            <Select options={personalTypes.map((type) => ({ value: type.type_id, label: `${type.name} - tồn kho ${type.stock_quantity} ${type.unit}` }))} />
          </Form.Item>
          <Form.Item name="quantity" label="Số lượng" rules={[{ required: true }]} extra={selectedType && `Có thể cấp tối đa: ${allocateLimit ?? 0}`}>
            <InputNumber min={1} max={allocateLimit} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="condition" label="Tình trạng khi cấp"><Select options={Object.entries(conditionMap).map(([value, item]) => ({ value, label: item.label }))} /></Form.Item>
          <Form.Item name="note" label="Ghi chú"><Input.TextArea rows={2} /></Form.Item>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}><Button onClick={() => setAllocateOpen(false)}>Hủy</Button><Button type="primary" htmlType="submit" loading={saving}>Cấp vào phòng</Button></Space>
        </Form>
      </Modal>

      <Modal open={!!assignmentUnit} title="Bàn giao vật tư cho sinh viên" onCancel={() => setAssignmentUnit(null)} footer={null} destroyOnClose>
        {assignmentUnit && <Alert type="info" showIcon style={{ marginBottom: 12 }} message={`${assignmentUnit.asset_name}: ${assignmentUnit.asset_code}`} />}
        <Form form={assignmentForm} layout="vertical" onFinish={assign}>
          <Form.Item name="student_id" label="Sinh viên đang ở phòng" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              filterOption={(input, option) => normalizeSearchText(option?.label).includes(normalizeSearchText(input))}
              options={(inventory?.residents || []).map((student) => ({ value: student.student_id, label: `${student.full_name} (${student.student_code})` }))}
            />
          </Form.Item>
          <Form.Item name="note" label="Ghi chú bàn giao"><Input.TextArea rows={2} /></Form.Item>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}><Button onClick={() => setAssignmentUnit(null)}>Hủy</Button><Button type="primary" htmlType="submit" loading={saving}>Bàn giao</Button></Space>
        </Form>
      </Modal>

      <Modal open={!!returningAsset} title="Trả và kiểm kê vật tư" onCancel={() => setReturningAsset(null)} footer={null} destroyOnClose>
        {returningAsset && <Alert type="info" showIcon style={{ marginBottom: 12 }} message={`${returningAsset.asset_code} - ${returningAsset.student_name}`} />}
        <Form form={returnForm} layout="vertical" onFinish={returnUnit}>
          <Form.Item name="condition" label="Tình trạng khi trả" rules={[{ required: true }]}><Select options={Object.entries(conditionMap).map(([value, item]) => ({ value, label: item.label }))} /></Form.Item>
          <Form.Item name="note" label="Ghi chú kiểm kê"><Input.TextArea rows={2} /></Form.Item>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}><Button onClick={() => setReturningAsset(null)}>Hủy</Button><Button type="primary" htmlType="submit" loading={saving}>Xác nhận trả</Button></Space>
        </Form>
      </Modal>

      <Modal open={!!history} title={history?.unit ? `Lịch sử ${history.unit.asset_code}` : "Lịch sử vật tư"} onCancel={() => setHistory(null)} footer={null} width={760}>
        {history?.unit && (
          <>
            <Descriptions size="small" bordered column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Vật tư">{history.unit.asset_name}</Descriptions.Item>
              <Descriptions.Item label="Phòng chủ quản">{history.unit.building_name ? `${history.unit.building_name}-${history.unit.room_number}` : "Kho"}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái"><Tag color={unitStatusMap[history.unit.status]?.color}>{unitStatusMap[history.unit.status]?.label}</Tag></Descriptions.Item>
              <Descriptions.Item label="Tình trạng"><Tag color={conditionMap[history.unit.condition]?.color}>{conditionMap[history.unit.condition]?.label}</Tag></Descriptions.Item>
            </Descriptions>
            <Table
              rowKey="personal_asset_id"
              size="small"
              pagination={false}
              dataSource={history.assignments || []}
              columns={[
                { title: "Sinh viên", render: (_, row) => `${row.student_name} (${row.student_code})` },
                { title: "Phòng", render: (_, row) => `${row.building_name}-${row.room_number}` },
                { title: "Ngày giao", dataIndex: "assigned_date" },
                { title: "Ngày trả", dataIndex: "returned_date", render: (value) => value || "Đang giữ" },
                { title: "Tình trạng", dataIndex: "condition", render: (value) => <Tag color={conditionMap[value]?.color}>{conditionMap[value]?.label}</Tag> },
              ]}
            />
          </>
        )}
      </Modal>
    </>
  );
}

export default function Items() {
  const [activeTab, setActiveTab] = useState("types");

  return (
    <div>
      <Title level={4}><InboxOutlined /> Quản lý vật tư</Title>
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: "types", label: <span><AppstoreOutlined /> Danh mục vật tư</span>, children: <TypesTab /> },
            { key: "room", label: <span><HomeOutlined /> Đồ chung phòng</span>, children: <RoomAssetsTab /> },
            { key: "personal", label: <span><UserOutlined /> Đồ cá nhân theo mã</span>, children: <PersonalAssetsTab /> },
          ]}
        />
      </Card>
    </div>
  );
}
