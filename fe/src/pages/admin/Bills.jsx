import {
  Card,
  Tabs,
  Row,
  Col,
  InputNumber,
  Select,
  Button,
  Table,
  Modal,
  Tag,
  DatePicker,
  Spin,
  message,
} from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import api from "../../api";

const MAIN_RED = "#cf0624";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " VND";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "-";

const getReading = (bill) => bill?.utility_reading || bill?.reading || {};

export default function AdminBills() {
  const [filterBuilding, setFilterBuilding] = useState("all");
  const [filterMonth, setFilterMonth] = useState(null);
  const [activeTab, setActiveTab] = useState("list");
  const [previewBill, setPreviewBill] = useState(null);
  const [editingBill, setEditingBill] = useState(null);
  const [bills, setBills] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);

  const [form, setForm] = useState({
    building_id: null,
    room_id: null,
    month: dayjs(),
    electric_unit_price: 2877,
    water_unit_price: 25000,
    electric_old: 160,
    electric_new: 344,
    water_old: 93,
    water_new: 121,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [billRes, buildingRes, roomRes] = await Promise.all([
        api.bills.getAll({ limit: 100 }),
        api.rooms.getBuildings(),
        api.rooms.getAll(),
      ]);

      const buildingData = buildingRes.data || [];
      const roomData = roomRes.data || [];
      setBills((billRes.data || []).filter((bill) => bill.type === "utility"));
      setBuildings(buildingData);
      setRooms(roomData);

      if (!form.building_id && buildingData.length) {
        const firstBuildingId = buildingData[0].building_id;
        const firstRoom = roomData.find(
          (room) => room.building_id === firstBuildingId
        );
        setForm((prev) => ({
          ...prev,
          building_id: firstBuildingId,
          room_id: firstRoom?.room_id || null,
        }));
      }
    } catch (err) {
      message.error(err.message || "Không tải được hóa đơn");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedBuilding = buildings.find(
    (building) => building.building_id === form.building_id
  );
  const selectedRoom = rooms.find((room) => room.room_id === form.room_id);

  const roomOptions = useMemo(
    () =>
      rooms.filter(
        (room) => !form.building_id || room.building_id === form.building_id
      ),
    [rooms, form.building_id]
  );

  const filteredBills = useMemo(() => {
    return bills.filter((bill) => {
      const monthText = filterMonth?.format("MM/YYYY");
      const matchMonth =
        !monthText ||
        bill.title?.includes(monthText) ||
        dayjs(bill.created_date).format("MM/YYYY") === monthText;

      const buildingName =
        filterBuilding === "all"
          ? null
          : buildings.find((building) => building.building_id === filterBuilding)
              ?.name;
      const matchBuilding =
        filterBuilding === "all" || bill.title?.includes(buildingName);

      return matchBuilding && matchMonth;
    });
  }, [bills, buildings, filterBuilding, filterMonth]);

  const electricUsed = form.electric_new - form.electric_old;
  const waterUsed = form.water_new - form.water_old;
  const electricMoney = electricUsed * form.electric_unit_price;
  const waterMoney = waterUsed * form.water_unit_price;
  const total = electricMoney + waterMoney;

  const createPreview = () => {
    if (!form.room_id) {
      message.warning("Vui lòng chọn phòng");
      return;
    }
    if (form.electric_new < form.electric_old || form.water_new < form.water_old) {
      message.warning("Chỉ số mới không được nhỏ hơn chỉ số cũ");
      return;
    }

    setPreviewBill({
      draft: true,
      title: `Điện nước tháng ${form.month.format("MM/YYYY")} - P${
        selectedRoom?.room_number || ""
      } ${selectedBuilding?.name || ""}`,
      created_date: new Date().toISOString(),
      payment_status: "unpaid",
      total_amount: total,
      utility_reading: {
        ...form,
        month: Number(form.month.format("MM")),
        year: Number(form.month.format("YYYY")),
      },
    });
  };

  const exportBill = async () => {
    setSubmitting(true);
    try {
      await api.bills.createUtility({
        room_id: form.room_id,
        month: Number(form.month.format("MM")),
        year: Number(form.month.format("YYYY")),
        electric_unit_price: form.electric_unit_price,
        electric_old: form.electric_old,
        electric_new: form.electric_new,
        water_unit_price: form.water_unit_price,
        water_old: form.water_old,
        water_new: form.water_new,
      });
      message.success("Đã tạo hóa đơn điện nước thành công");
      setConfirmModal(false);
      setPreviewBill(null);
      setActiveTab("list");
      await fetchData();
    } catch (err) {
      message.error(err.message || "Không tạo được hóa đơn");
    } finally {
      setSubmitting(false);
    }
  };

  const updateBill = async () => {
    const reading = getReading(editingBill);
    if (reading.electric_new < reading.electric_old || reading.water_new < reading.water_old) {
      message.warning("Chỉ số mới không được nhỏ hơn chỉ số cũ");
      return;
    }
    setSubmitting(true);
    try {
      await api.bills.update(editingBill.bill_id, {
        electric_unit_price: reading.electric_unit_price,
        electric_old: reading.electric_old,
        electric_new: reading.electric_new,
        water_unit_price: reading.water_unit_price,
        water_old: reading.water_old,
        water_new: reading.water_new,
      });
      message.success("Đã cập nhật hóa đơn");
      setEditingBill(null);
      setPreviewBill(null);
      await fetchData();
    } catch (err) {
      message.error(err.message || "Không cập nhật được hóa đơn");
    } finally {
      setSubmitting(false);
    }
  };

  const openBillDetail = async (record) => {
    try {
      const res = await api.bills.getById(record.bill_id);
      setPreviewBill(res.data);
    } catch (err) {
      message.error(err.message || "Không tải được chi tiết hóa đơn");
    }
  };

  const billColumns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
      width: 70,
    },
    {
      title: "Nội dung",
      dataIndex: "title",
    },
    {
      title: "Ngày tạo",
      dataIndex: "created_date",
      render: formatDate,
    },
    {
      title: "Tổng tiền",
      dataIndex: "total_amount",
      render: (value) => (
        <span style={{ color: MAIN_RED, fontWeight: 600 }}>
          {formatMoney(value)}
        </span>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "payment_status",
      render: (status) =>
        status === "paid" ? (
          <Tag color="green">Đã thanh toán</Tag>
        ) : (
          <Tag color="red">Chưa thanh toán</Tag>
        ),
    },
    {
      title: "Chi tiết",
      render: (_, record) => (
        <Button size="small" onClick={() => openBillDetail(record)}>
          Xem
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin />
      </div>
    );
  }

  const reading = getReading(previewBill);
  const previewElectricUsed =
    (reading.electric_new || 0) - (reading.electric_old || 0);
  const previewWaterUsed = (reading.water_new || 0) - (reading.water_old || 0);
  const previewElectricMoney =
    previewElectricUsed * (reading.electric_unit_price || 0);
  const previewWaterMoney = previewWaterUsed * (reading.water_unit_price || 0);

  return (
    <Card title="Quản lý hóa đơn điện nước">
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: "list",
            label: "Danh sách hóa đơn",
            children: (
              <>
                <Row gutter={16} style={{ marginBottom: 16 }}>
                  <Col>
                    <Select
                      value={filterBuilding}
                      style={{ width: 150 }}
                      onChange={setFilterBuilding}
                    >
                      <Select.Option value="all">Tất cả tòa</Select.Option>
                      {buildings.map((building) => (
                        <Select.Option
                          key={building.building_id}
                          value={building.building_id}
                        >
                          {building.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Col>

                  <Col>
                    <DatePicker
                      picker="month"
                      placeholder="Chọn tháng"
                      value={filterMonth}
                      onChange={setFilterMonth}
                    />
                  </Col>
                </Row>

                <Table
                  rowKey="bill_id"
                  columns={billColumns}
                  dataSource={filteredBills}
                  pagination={{ pageSize: 10 }}
                />
                <div style={{ marginTop: 8 }}>
                  Tổng số bản ghi: {filteredBills.length}
                </div>
              </>
            ),
          },
          {
            key: "create",
            label: "Tạo hóa đơn điện nước",
            children: (
              <Row gutter={16}>
                <Col span={10}>
                  <Card title="Thông tin nhập">
                    <p>Giá điện (VND)</p>
                    <InputNumber
                      min={0}
                      value={form.electric_unit_price}
                      onChange={(value) =>
                        setForm({ ...form, electric_unit_price: value || 0 })
                      }
                      style={{ width: "100%" }}
                    />

                    <p>Giá nước (VND)</p>
                    <InputNumber
                      min={0}
                      value={form.water_unit_price}
                      onChange={(value) =>
                        setForm({ ...form, water_unit_price: value || 0 })
                      }
                      style={{ width: "100%" }}
                    />

                    <p>Tháng hóa đơn</p>
                    <DatePicker
                      picker="month"
                      value={form.month}
                      onChange={(value) =>
                        setForm({ ...form, month: value || dayjs() })
                      }
                      style={{ width: "100%" }}
                    />

                    <p>Chọn phòng</p>
                    <Row gutter={8}>
                      <Col span={12}>
                        <Select
                          value={form.building_id}
                          style={{ width: "100%" }}
                          onChange={(value) => {
                            const firstRoom = rooms.find(
                              (room) => room.building_id === value
                            );
                            setForm({
                              ...form,
                              building_id: value,
                              room_id: firstRoom?.room_id || null,
                            });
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
                      </Col>

                      <Col span={12}>
                        <Select
                          value={form.room_id}
                          style={{ width: "100%" }}
                          onChange={(value) =>
                            setForm({ ...form, room_id: value })
                          }
                        >
                          {roomOptions.map((room) => (
                            <Select.Option
                              key={room.room_id}
                              value={room.room_id}
                            >
                              {room.room_number}
                            </Select.Option>
                          ))}
                        </Select>
                      </Col>
                    </Row>

                    <p style={{ marginTop: 8 }}>Số điện cũ</p>
                    <InputNumber
                      min={0}
                      value={form.electric_old}
                      onChange={(value) =>
                        setForm({ ...form, electric_old: value || 0 })
                      }
                      style={{ width: "100%" }}
                    />

                    <p>Số điện mới</p>
                    <InputNumber
                      min={0}
                      value={form.electric_new}
                      onChange={(value) =>
                        setForm({ ...form, electric_new: value || 0 })
                      }
                      style={{ width: "100%" }}
                    />

                    <p>Số nước cũ</p>
                    <InputNumber
                      min={0}
                      value={form.water_old}
                      onChange={(value) =>
                        setForm({ ...form, water_old: value || 0 })
                      }
                      style={{ width: "100%" }}
                    />

                    <p>Số nước mới</p>
                    <InputNumber
                      min={0}
                      value={form.water_new}
                      onChange={(value) =>
                        setForm({ ...form, water_new: value || 0 })
                      }
                      style={{ width: "100%" }}
                    />

                    <Button
                      type="primary"
                      danger
                      style={{ marginTop: 12 }}
                      onClick={createPreview}
                    >
                      Tạo hóa đơn
                    </Button>
                  </Card>
                </Col>

                <Col span={14}>
                  {previewBill?.draft && (
                    <Card title="Chi tiết hóa đơn">
                      <p>Ngày tạo: {formatDate(previewBill.created_date)}</p>
                      <p>
                        Phòng:{" "}
                        <strong>
                          {selectedBuilding?.name}-{selectedRoom?.room_number}
                        </strong>
                      </p>
                      <p>Số điện sử dụng: {electricUsed}</p>
                      <p>Số nước sử dụng: {waterUsed}</p>
                      <p>Tiền điện: {formatMoney(electricMoney)}</p>
                      <p>Tiền nước: {formatMoney(waterMoney)}</p>
                      <p style={{ color: MAIN_RED, fontWeight: 600 }}>
                        Tổng tiền: {formatMoney(total)}
                      </p>

                      <Button
                        type="primary"
                        icon={<span style={{ marginRight: 4 }}>📋</span>}
                        style={{ marginTop: 12 }}
                        onClick={() => setConfirmModal(true)}
                      >
                        Xem và xác nhận xuất hóa đơn
                      </Button>
                    </Card>
                  )}
                </Col>
              </Row>
            ),
          },
        ]}
      />

      <Modal
        open={!!previewBill && !previewBill.draft && activeTab === "list"}
        onCancel={() => setPreviewBill(null)}
        footer={null}
        width={800}
      >
        {previewBill && !previewBill.draft && (
          <div style={{ padding: 16, fontFamily: "Times New Roman" }}>
            <h2 style={{ textAlign: "center", marginBottom: 8 }}>
              HÓA ĐƠN ĐIỆN NƯỚC
            </h2>
            <p style={{ textAlign: "center", marginBottom: 24 }}>
              {previewBill.title}
            </p>

            <Row gutter={16}>
              <Col span={12}>
                <p>
                  <strong>Ngày lập:</strong> {formatDate(previewBill.created_date)}
                </p>
                <p>
                  <strong>Sinh viên:</strong> {previewBill.student_name}
                </p>
              </Col>
              <Col span={12}>
                <p>
                  <strong>Mã hóa đơn:</strong> HD-{previewBill.bill_id}
                </p>
                <p>
                  <strong>Trạng thái:</strong>{" "}
                  <Tag
                    color={
                      previewBill.payment_status === "paid" ? "green" : "red"
                    }
                  >
                    {previewBill.payment_status === "paid"
                      ? "Đã thanh toán"
                      : "Chưa thanh toán"}
                  </Tag>
                </p>
              </Col>
            </Row>

            <hr />

            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginTop: 16,
              }}
              border="1"
            >
              <thead style={{ background: "#f5f5f5" }}>
                <tr>
                  <th style={{ padding: 8 }}>Nội dung</th>
                  <th style={{ padding: 8 }}>Chỉ số cũ</th>
                  <th style={{ padding: 8 }}>Chỉ số mới</th>
                  <th style={{ padding: 8 }}>Sử dụng</th>
                  <th style={{ padding: 8 }}>Thành tiền (VND)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: 8 }}>Điện (kWh)</td>
                  <td style={{ padding: 8 }}>{reading.electric_old || 0}</td>
                  <td style={{ padding: 8 }}>{reading.electric_new || 0}</td>
                  <td style={{ padding: 8 }}>{previewElectricUsed}</td>
                  <td style={{ padding: 8 }}>
                    {previewElectricMoney.toLocaleString("vi-VN")}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: 8 }}>
                    Nước (m<sup>3</sup>)
                  </td>
                  <td style={{ padding: 8 }}>{reading.water_old || 0}</td>
                  <td style={{ padding: 8 }}>{reading.water_new || 0}</td>
                  <td style={{ padding: 8 }}>{previewWaterUsed}</td>
                  <td style={{ padding: 8 }}>
                    {previewWaterMoney.toLocaleString("vi-VN")}
                  </td>
                </tr>
              </tbody>
            </table>

            <div style={{ textAlign: "right", marginTop: 16 }}>
              <h3 style={{ color: MAIN_RED }}>
                Tổng thanh toán: {formatMoney(previewBill.total_amount)}
              </h3>
              {previewBill.payment_status !== "paid" && (
                <Button type="primary" onClick={() => setEditingBill(previewBill)}>
                  Chỉnh sửa hóa đơn
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title="Chỉnh sửa hóa đơn điện nước"
        open={!!editingBill}
        onCancel={() => setEditingBill(null)}
        onOk={updateBill}
        okText="Lưu"
        confirmLoading={submitting}
      >
        {editingBill && (
          <>
            {[
              ["electric_unit_price", "Đơn giá điện"],
              ["electric_old", "Số điện cũ"],
              ["electric_new", "Số điện mới"],
              ["water_unit_price", "Đơn giá nước"],
              ["water_old", "Số nước cũ"],
              ["water_new", "Số nước mới"],
            ].map(([key, label]) => (
              <div key={key} style={{ marginBottom: 12 }}>
                <p>{label}</p>
                <InputNumber
                  min={0}
                  value={getReading(editingBill)[key] || 0}
                  style={{ width: "100%" }}
                  onChange={(value) =>
                    setEditingBill((current) => ({
                      ...current,
                      utility_reading: {
                        ...getReading(current),
                        [key]: value || 0,
                      },
                    }))
                  }
                />
              </div>
            ))}
          </>
        )}
      </Modal>
      {/* Modal xác nhận tạo hóa đơn điện nước */}
      <Modal
        title="Xác nhận thông tin hóa đơn"
        open={confirmModal && !!previewBill?.draft}
        onCancel={() => setConfirmModal(false)}
        onOk={exportBill}
        okText="Xác nhận tạo hóa đơn"
        cancelText="Quay lại chỉnh sửa"
        okButtonProps={{
          loading: submitting,
          style: { background: MAIN_RED, border: "none" },
        }}
        width={560}
      >
        {previewBill?.draft && (
          <div>
            <p style={{ marginBottom: 4, color: "#888", fontSize: 13 }}>
              Vui lòng kiểm tra kỹ thông tin bên dưới trước khi tạo hóa đơn.
              Sau khi tạo, hóa đơn sẽ được gửi đến sinh viên.
            </p>

            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginTop: 12,
                fontSize: 14,
              }}
              border="1"
            >
              <tbody>
                <tr style={{ background: "#fafafa" }}>
                  <td style={{ padding: "8px 12px", fontWeight: 600, width: "45%" }}>Phòng</td>
                  <td style={{ padding: "8px 12px" }}>
                    <strong style={{ color: MAIN_RED }}>
                      {selectedBuilding?.name} – Phòng {selectedRoom?.room_number}
                    </strong>
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "8px 12px", fontWeight: 600 }}>Tháng</td>
                  <td style={{ padding: "8px 12px" }}>{form.month.format("MM/YYYY")}</td>
                </tr>
                <tr style={{ background: "#fafafa" }}>
                  <td style={{ padding: "8px 12px", fontWeight: 600 }}>Đơn giá điện</td>
                  <td style={{ padding: "8px 12px" }}>
                    {form.electric_unit_price.toLocaleString("vi-VN")} VND/kWh
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "8px 12px", fontWeight: 600 }}>Chỉ số điện</td>
                  <td style={{ padding: "8px 12px" }}>
                    {form.electric_old} → {form.electric_new}{" "}
                    <span style={{ color: "#888" }}>
                      (sử dụng {electricUsed} kWh)
                    </span>
                  </td>
                </tr>
                <tr style={{ background: "#fafafa" }}>
                  <td style={{ padding: "8px 12px", fontWeight: 600 }}>Tiền điện</td>
                  <td style={{ padding: "8px 12px", color: "#1677ff" }}>
                    {formatMoney(electricMoney)}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "8px 12px", fontWeight: 600 }}>Đơn giá nước</td>
                  <td style={{ padding: "8px 12px" }}>
                    {form.water_unit_price.toLocaleString("vi-VN")} VND/m³
                  </td>
                </tr>
                <tr style={{ background: "#fafafa" }}>
                  <td style={{ padding: "8px 12px", fontWeight: 600 }}>Chỉ số nước</td>
                  <td style={{ padding: "8px 12px" }}>
                    {form.water_old} → {form.water_new}{" "}
                    <span style={{ color: "#888" }}>
                      (sử dụng {waterUsed} m³)
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "8px 12px", fontWeight: 600 }}>Tiền nước</td>
                  <td style={{ padding: "8px 12px", color: "#1677ff" }}>
                    {formatMoney(waterMoney)}
                  </td>
                </tr>
                <tr style={{ background: "#fff1f0" }}>
                  <td
                    style={{
                      padding: "10px 12px",
                      fontWeight: 700,
                      fontSize: 15,
                      color: MAIN_RED,
                    }}
                  >
                    TỔNG TIỀN
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      fontWeight: 700,
                      fontSize: 15,
                      color: MAIN_RED,
                    }}
                  >
                    {formatMoney(total)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </Card>
  );
}
