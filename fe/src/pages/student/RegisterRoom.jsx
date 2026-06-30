import {
  Tabs,
  Card,
  Row,
  Col,
  Button,
  Input,
  Table,
  Tag,
  Modal,
  Alert,
  Spin,
  message,
  Empty,
} from "antd";
import { useEffect, useMemo, useState } from "react";
import { ExclamationCircleFilled } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import api from "../../api";

const MAIN_RED = "#cf0624";

const statusMap = {
  pending: { label: "Chờ xét duyệt", color: "orange" },
  approved: { label: "Đã duyệt", color: "green" },
  waiting_payment: { label: "Đã duyệt - Chờ thanh toán", color: "blue" },
  completed: { label: "Đã thanh toán/Hoàn tất", color: "green" },
  rejected: { label: "Từ chối", color: "red" },
  cancelled: { label: "Đã hủy", color: "default" },
};

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " VND";

const formatDate = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "-";

export default function RegisterRoom() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("registered");
  const [buildings, setBuildings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [requests, setRequests] = useState([]);
  const [activePeriod, setActivePeriod] = useState(null);
  const [currentContract, setCurrentContract] = useState(null);
  const [selectedBuildingId, setSelectedBuildingId] = useState(null);
  const [roomSearch, setRoomSearch] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [registerReason, setRegisterReason] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const profileRes = await api.students.getMyProfile();
      const gender = profileRes.data?.gender;
      setCurrentContract(profileRes.data?.current_contract || null);

      const [buildingRes, roomRes, requestRes, periodRes] = await Promise.all([
        api.rooms.getBuildings(),
        api.rooms.getAvailable(gender),
        api.waitlists.getMy(),
        api.periods.getActive(),
      ]);

      setBuildings(buildingRes.data || []);
      setRooms(roomRes.data || []);
      setRequests(requestRes.data || []);
      setActivePeriod(periodRes.data || null);

      if (!selectedBuildingId && buildingRes.data?.length) {
        setSelectedBuildingId(buildingRes.data[0].building_id);
      }
    } catch (err) {
      message.error(err.message || "Không tải được dữ liệu đăng ký phòng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedBuilding = buildings.find(
    (building) => building.building_id === selectedBuildingId
  );

  const getDisplayStatus = (request) => {
    if (
      request.status === "approved" &&
      request.request_type === "register" &&
      request.room_payment_status === "unpaid"
    ) {
      return "waiting_payment";
    }

    if (
      request.status === "approved" &&
      request.request_type === "register" &&
      request.room_payment_status === "paid"
    ) {
      return "completed";
    }

    return request.status;
  };

  const hasPendingRequest = requests.some(
    (request) => request.status === "pending"
  );
  const hasPendingRoomPayment = requests.some(
    (request) => getDisplayStatus(request) === "waiting_payment"
  );
  const canRegister = !hasPendingRequest && !hasPendingRoomPayment && !currentContract;

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const matchBuilding =
        !selectedBuildingId || room.building_id === selectedBuildingId;
      const matchSearch =
        !roomSearch ||
        room.room_number.toLowerCase().includes(roomSearch.toLowerCase());
      return matchBuilding && matchSearch;
    });
  }, [rooms, roomSearch, selectedBuildingId]);

  const handleRegister = async () => {
    if (!selectedRoom) return;
    if (!registerReason.trim()) {
      message.warning("Vui lòng nhập lý do đăng ký phòng");
      return;
    }

    setSubmitting(true);
    try {
      await api.waitlists.registerRoom({
        desired_room_id: selectedRoom.room_id,
        period_id: activePeriod?.period_id,
        reason: registerReason.trim(),
      });
      message.success("Đã gửi đơn đăng ký phòng. Vui lòng chờ duyệt.");
      setOpenModal(false);
      setSelectedRoom(null);
      setRegisterReason("");
      setActiveTab("registered");
      await fetchData();
    } catch (err) {
      message.error(err.message || "Không gửi được đơn đăng ký phòng");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelRequest = async (record) => {
    Modal.confirm({
      title: "Hủy đơn đăng ký",
      content:
        getDisplayStatus(record) === "waiting_payment"
          ? "Đơn đã được duyệt và đang chờ thanh toán. Hủy đơn sẽ hủy hóa đơn tiền phòng và giải phóng chỗ giữ."
          : "Bạn có chắc muốn hủy đơn đăng ký này?",
      okText: "Hủy đơn",
      cancelText: "Đóng",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await api.waitlists.cancel(record.waitlist_id);
          message.success("Đã hủy đơn đăng ký");
          await fetchData();
        } catch (err) {
          message.error(err.message || "Không hủy được đơn đăng ký");
        }
      },
    });
  };

  const roomColumns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
      width: 70,
    },
    {
      title: "Số phòng",
      dataIndex: "room_number",
    },
    {
      title: "Tổng tiền",
      dataIndex: "price",
      render: formatMoney,
    },
    {
      title: "Sức chứa",
      dataIndex: "capacity",
    },
    {
      title: "Giới tính",
      dataIndex: "gender",
    },
    {
      title: "Còn trống",
      render: (_, record) => (
        <Tag color="gold">
          {record.available_slots ?? record.capacity - record.current_occupancy}{" "}
          chỗ
        </Tag>
      ),
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <Button
          type="primary"
          disabled={!canRegister}
          style={{ background: MAIN_RED }}
          onClick={() => {
            setSelectedRoom(record);
            setOpenModal(true);
          }}
        >
          Chọn phòng
        </Button>
      ),
    },
  ];

  const requestColumns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
      width: 70,
    },
    {
      title: "Khu nhà",
      dataIndex: "desired_building_name",
      render: (value) => value || "-",
    },
    {
      title: "Số phòng",
      dataIndex: "desired_room_number",
      render: (value) => value || "-",
    },
    {
      title: "Loại đơn",
      dataIndex: "request_type",
      render: (value) =>
        ({
          register: "Đăng ký phòng",
          change: "Chuyển phòng",
          leave: "Trả phòng",
          extend: "Gia hạn",
        }[value] || value),
    },
    {
      title: "Thời gian gửi",
      dataIndex: "created_at",
      render: formatDate,
    },
    {
      title: "Trạng thái",
      render: (_, record) => {
        const value = getDisplayStatus(record);
        const status = statusMap[value] || { label: value, color: "default" };
        return <Tag color={status.color}>{status.label}</Tag>;
      },
    },
    {
      title: "Tiền phòng",
      render: (_, record) =>
        record.room_bill_amount
          ? formatMoney(record.room_bill_amount)
          : "-",
    },
    {
      title: "Ghi chú",
      dataIndex: "note",
      render: (value) => value || "-",
    },
    {
      title: "Thao tác",
      render: (_, record) => {
        const displayStatus = getDisplayStatus(record);
        return (
          <>
            {displayStatus === "waiting_payment" && (
              <Button
                type="primary"
                size="small"
                style={{ marginRight: 8 }}
                onClick={() => navigate("/student/bill-room")}
              >
                Thanh toán
              </Button>
            )}
            {(displayStatus === "pending" ||
              displayStatus === "waiting_payment") && (
              <Button
                danger
                size="small"
                onClick={() => handleCancelRequest(record)}
              >
                Hủy
              </Button>
            )}
          </>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin />
      </div>
    );
  }

  const items = [
    {
      key: "registered",
      label: "Đơn đã đăng ký",
      children: (
        <Card title="Lịch sử đơn đăng ký phòng">
          {requests.length === 0 ? (
            <Empty description="Bạn chưa có đơn đăng ký phòng nào." />
          ) : (
            <Table
              rowKey="waitlist_id"
              columns={requestColumns}
              dataSource={requests}
              pagination={{ pageSize: 5 }}
            />
          )}
        </Card>
      ),
    },
    {
      key: "register",
      label: "Đăng ký phòng",
      children: (
        <Card>
          <h2>{activePeriod?.name || "Đăng ký phòng"}</h2>

          {currentContract && (
            <Alert
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
              message="Bạn đang có hợp đồng lưu trú hiệu lực. Nếu muốn đổi hoặc trả phòng, vui lòng dùng chức năng chuyển/trả phòng."
            />
          )}

          {!currentContract && hasPendingRequest && (
            <Alert
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
              message="Bạn đang có đơn chờ xử lý. Sau khi đơn được duyệt, từ chối hoặc hủy, bạn mới có thể gửi đơn mới."
            />
          )}

          {!currentContract && hasPendingRoomPayment && (
            <Alert
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
              message="Bạn có đơn đã được duyệt và đang chờ thanh toán tiền phòng. Vui lòng thanh toán hoặc hủy đơn trước khi đăng ký phòng khác."
            />
          )}

          <div style={{ margin: "16px 0" }}>
            <strong style={{ color: MAIN_RED }}>Khu nhà:</strong>
            <div
              style={{
                marginTop: 8,
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              {buildings.map((building) => (
                <Button
                  key={building.building_id}
                  type={
                    building.building_id === selectedBuildingId
                      ? "primary"
                      : "default"
                  }
                  style={{
                    background:
                      building.building_id === selectedBuildingId
                        ? MAIN_RED
                        : "#f0f0f0",
                    color:
                      building.building_id === selectedBuildingId
                        ? "#fff"
                        : "#000",
                  }}
                  onClick={() => setSelectedBuildingId(building.building_id)}
                >
                  {building.name}
                </Button>
              ))}
            </div>
          </div>

          {activePeriod && (
            <p style={{ color: MAIN_RED, fontWeight: 500 }}>
              Kỳ hạn thuê phòng: {formatDate(activePeriod.started_date)} -{" "}
              {formatDate(activePeriod.end_date)}
            </p>
          )}

          <Row gutter={8} style={{ marginBottom: 16 }}>
            <Col span={6}>
              <Input
                placeholder="Nhập số phòng"
                value={roomSearch}
                onChange={(event) => setRoomSearch(event.target.value)}
              />
            </Col>
            <Col>
              <Button danger onClick={() => setRoomSearch("")}>
                Làm mới
              </Button>
            </Col>
          </Row>

          <Table
            rowKey="room_id"
            columns={roomColumns}
            dataSource={filteredRooms}
            pagination={{ pageSize: 5 }}
          />
        </Card>
      ),
    },
  ];

  return (
    <>
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={items}
        type="card"
      />

      <Modal
        open={openModal}
        onCancel={() => { setOpenModal(false); setRegisterReason(""); }}
        footer={null}
        centered
      >
        {selectedRoom && (
          <>
            <h3
              style={{
                color: MAIN_RED,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <ExclamationCircleFilled />
              Xác nhận đăng ký phòng
            </h3>

            <p>
              <strong>Khu nhà:</strong>{" "}
              {selectedRoom.building_name || selectedBuilding?.name}
            </p>
            <p>
              <strong>Số phòng:</strong> {selectedRoom.room_number}
            </p>
            <p>
              <strong>Giá phòng:</strong> {formatMoney(selectedRoom.price)}
            </p>

            <Alert
              type="warning"
              showIcon
              style={{ marginTop: 16 }}
              message="Sau khi xác nhận, đơn sẽ được gửi đến ban quản lý để xét duyệt."
            />

            <div style={{ marginTop: 16 }}>
              <p style={{ marginBottom: 6, fontWeight: 500 }}>
                Lý do đăng ký{" "}
                <span style={{ color: MAIN_RED }}>*</span>
              </p>
              <Input.TextArea
                rows={3}
                placeholder="VD: Nhà xa, hoàn cảnh khó khăn, sinh viên năm 1..."
                value={registerReason}
                onChange={(e) => setRegisterReason(e.target.value)}
                maxLength={500}
                showCount
              />
            </div>

            <div style={{ textAlign: "right", marginTop: 24 }}>
              <Button
                onClick={() => setOpenModal(false)}
                style={{ marginRight: 8 }}
              >
                Hủy
              </Button>
              <Button
                type="primary"
                loading={submitting}
                style={{ background: MAIN_RED }}
                onClick={handleRegister}
              >
                Xác nhận đăng ký
              </Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
