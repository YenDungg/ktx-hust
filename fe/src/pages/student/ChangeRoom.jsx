import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Modal,
  Row,
  Spin,
  Table,
  Tag,
  message,
} from "antd";
import { ExclamationCircleFilled } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import api from "../../api";

const { TextArea } = Input;
const MAIN_RED = "#cf0624";

const statusMap = {
  pending: { label: "Chờ xét duyệt", color: "orange" },
  approved: { label: "Đã duyệt", color: "green" },
  rejected: { label: "Từ chối", color: "red" },
  cancelled: { label: "Đã hủy", color: "default" },
};

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " VND";

const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "-";

export default function ChangeRoom() {
  const [profile, setProfile] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selectedBuildingId, setSelectedBuildingId] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const profileRes = await api.students.getMyProfile();
      const gender = profileRes.data?.gender;
      const [buildingRes, roomRes, requestRes] = await Promise.all([
        api.rooms.getBuildings(),
        api.rooms.getAvailable(gender),
        api.waitlists.getMy(),
      ]);

      setProfile(profileRes.data);
      setBuildings(buildingRes.data || []);
      setRooms(roomRes.data || []);
      setRequests((requestRes.data || []).filter((item) => item.request_type === "change"));
      if (!selectedBuildingId && buildingRes.data?.length) {
        setSelectedBuildingId(buildingRes.data[0].building_id);
      }
    } catch (err) {
      message.error(err.message || "Không tải được dữ liệu chuyển phòng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentContract = profile?.current_contract || null;
  const pendingRequest = requests.find((item) => item.status === "pending");

  const filteredRooms = useMemo(
    () =>
      rooms.filter((room) => {
        const matchBuilding = !selectedBuildingId || room.building_id === selectedBuildingId;
        const notCurrent = !currentContract || Number(room.room_id) !== Number(currentContract.room_id);
        return matchBuilding && notCurrent;
      }),
    [currentContract, rooms, selectedBuildingId]
  );

  const submitChangeRoom = async () => {
    if (!selectedRoom || !reason.trim()) return;
    setSubmitting(true);
    try {
      await api.waitlists.changeRoom({
        desired_room_id: selectedRoom.room_id,
        reason: reason.trim(),
      });
      message.success("Đã gửi yêu cầu chuyển phòng");
      setSelectedRoom(null);
      setReason("");
      await fetchData();
    } catch (err) {
      message.error(err.message || "Không gửi được yêu cầu chuyển phòng");
    } finally {
      setSubmitting(false);
    }
  };

  const roomColumns = [
    { title: "Số phòng", dataIndex: "room_number" },
    { title: "Tòa", dataIndex: "building_name" },
    { title: "Loại phòng", dataIndex: "kind_of_room" },
    { title: "Giới tính", dataIndex: "gender" },
    { title: "Giá", dataIndex: "price", render: formatMoney },
    {
      title: "Còn trống",
      render: (_, record) => <Tag color="gold">{record.available_slots} chỗ</Tag>,
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <Button
          type="primary"
          style={{ background: MAIN_RED }}
          disabled={!currentContract || !!pendingRequest}
          onClick={() => setSelectedRoom(record)}
        >
          Chọn phòng
        </Button>
      ),
    },
  ];

  const historyColumns = [
    {
      title: "Phòng muốn chuyển",
      render: (_, record) =>
        record.desired_building_name && record.desired_room_number
          ? `${record.desired_building_name}-${record.desired_room_number}`
          : "-",
    },
    { title: "Lý do", dataIndex: "reason" },
    { title: "Ngày gửi", dataIndex: "created_at", render: formatDateTime },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (value) => {
        const status = statusMap[value] || { label: value, color: "default" };
        return <Tag color={status.color}>{status.label}</Tag>;
      },
    },
    { title: "Ghi chú", dataIndex: "note", render: (value) => value || "-" },
  ];

  if (loading) {
    return <div style={{ textAlign: "center", padding: 48 }}><Spin /></div>;
  }

  return (
    <>
      <Card title="Đăng ký chuyển phòng" style={{ marginBottom: 16 }}>
        {!currentContract ? (
          <Alert showIcon type="info" message="Bạn chưa có hợp đồng lưu trú hiệu lực nên chưa thể chuyển phòng." />
        ) : (
          <>
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col span={8}><strong>Phòng hiện tại:</strong> {currentContract.building_name}-{currentContract.room_number}</Col>
              <Col span={8}><strong>Giới tính phòng:</strong> {profile.gender}</Col>
              <Col span={8}><strong>Trạng thái:</strong> <Tag color="green">Đang lưu trú</Tag></Col>
            </Row>

            {pendingRequest && (
              <Alert
                showIcon
                type="warning"
                style={{ marginBottom: 16 }}
                message="Bạn đang có yêu cầu chuyển phòng chờ xử lý."
              />
            )}

            <div style={{ marginBottom: 16 }}>
              <strong style={{ color: MAIN_RED }}>Khu nhà:</strong>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                {buildings.map((building) => (
                  <Button
                    key={building.building_id}
                    type={selectedBuildingId === building.building_id ? "primary" : "default"}
                    style={{
                      background: selectedBuildingId === building.building_id ? MAIN_RED : undefined,
                    }}
                    onClick={() => setSelectedBuildingId(building.building_id)}
                  >
                    {building.name}
                  </Button>
                ))}
              </div>
            </div>

            <Table
              rowKey="room_id"
              columns={roomColumns}
              dataSource={filteredRooms}
              pagination={{ pageSize: 5 }}
            />
          </>
        )}
      </Card>

      <Card title="Lịch sử yêu cầu chuyển phòng">
        {requests.length === 0 ? (
          <Empty description="Chưa có yêu cầu chuyển phòng." />
        ) : (
          <Table rowKey="waitlist_id" columns={historyColumns} dataSource={requests} pagination={{ pageSize: 5 }} />
        )}
      </Card>

      <Modal open={!!selectedRoom} onCancel={() => setSelectedRoom(null)} footer={null} centered>
        <h3 style={{ color: MAIN_RED, display: "flex", gap: 8 }}>
          <ExclamationCircleFilled />
          Xác nhận chuyển phòng
        </h3>
        <p><strong>Phòng muốn chuyển đến:</strong> {selectedRoom?.building_name}-{selectedRoom?.room_number}</p>
        <TextArea rows={4} placeholder="Nhập lý do muốn chuyển phòng..." value={reason} onChange={(event) => setReason(event.target.value)} />
        <Alert showIcon type="info" style={{ marginTop: 16 }} message="Yêu cầu sẽ được gửi đến ban quản lý để xét duyệt." />
        <div style={{ textAlign: "right", marginTop: 24 }}>
          <Button onClick={() => setSelectedRoom(null)} style={{ marginRight: 8 }}>Hủy</Button>
          <Button type="primary" style={{ background: MAIN_RED }} loading={submitting} disabled={!reason.trim()} onClick={submitChangeRoom}>
            Gửi yêu cầu
          </Button>
        </div>
      </Modal>
    </>
  );
}
