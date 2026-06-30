import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Form,
  Input,
  Modal,
  Row,
  Spin,
  Table,
  Tag,
  message,
} from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import api from "../../api";

const MAIN_RED = "#cf0624";

const statusMap = {
  pending: { label: "Chờ xét duyệt", color: "orange" },
  approved: { label: "Đã duyệt", color: "green" },
  rejected: { label: "Từ chối", color: "red" },
  cancelled: { label: "Đã hủy", color: "default" },
};

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " VND";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "-";

const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "-";

const formatRoom = (contract) =>
  contract?.building_name && contract?.room_number
    ? `${contract.building_name}-${contract.room_number}`
    : "-";

export default function LeaveRoom() {
  const [form] = Form.useForm();
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, requestRes] = await Promise.all([
        api.students.getMyProfile(),
        api.waitlists.getMy(),
      ]);
      setProfile(profileRes.data);
      setRequests(requestRes.data || []);
    } catch (err) {
      message.error(err.message || "Không tải được dữ liệu trả phòng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const currentContract = profile?.current_contract || null;
  const leaveRequests = useMemo(
    () => requests.filter((request) => request.request_type === "leave"),
    [requests]
  );
  const pendingLeaveRequest = leaveRequests.find(
    (request) => request.status === "pending"
  );

  const submitLeaveRequest = async (values) => {
    setSubmitting(true);
    try {
      await api.waitlists.leaveRoom({
        leave_date: values.leaveDate.format("YYYY-MM-DD"),
        reason: values.reason,
      });
      message.success("Đã gửi yêu cầu trả phòng. Vui lòng chờ quản lý duyệt.");
      form.resetFields();
      await fetchData();
    } catch (err) {
      message.error(err.message || "Không gửi được yêu cầu trả phòng");
    } finally {
      setSubmitting(false);
    }
  };

  const cancelPendingRequest = () => {
    if (!pendingLeaveRequest) return;

    Modal.confirm({
      title: "Hủy yêu cầu trả phòng",
      content: "Bạn có chắc muốn hủy yêu cầu trả phòng đang chờ duyệt?",
      okText: "Hủy yêu cầu",
      cancelText: "Đóng",
      okButtonProps: { danger: true },
      onOk: async () => {
        setCancelling(true);
        try {
          await api.waitlists.cancel(pendingLeaveRequest.waitlist_id);
          message.success("Đã hủy yêu cầu trả phòng");
          await fetchData();
        } catch (err) {
          message.error(err.message || "Không hủy được yêu cầu trả phòng");
        } finally {
          setCancelling(false);
        }
      },
    });
  };

  const historyColumns = [
    {
      title: "Phòng",
      render: (_, record) =>
        record.desired_building_name && record.desired_room_number
          ? `${record.desired_building_name}-${record.desired_room_number}`
          : formatRoom(currentContract),
    },
    {
      title: "Lý do",
      dataIndex: "reason",
      render: (value) => (
        <span style={{ whiteSpace: "pre-line" }}>{value || "-"}</span>
      ),
    },
    {
      title: "Ngày gửi",
      dataIndex: "created_at",
      render: formatDateTime,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (value) => {
        const status = statusMap[value] || { label: value, color: "default" };
        return <Tag color={status.color}>{status.label}</Tag>;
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

  return (
    <>
      {!currentContract ? (
        <Card title="Thông tin nội trú hiện tại" style={{ marginBottom: 16 }}>
          <Empty description="Bạn chưa có phòng ở đang hiệu lực." />
          <Alert
            type="info"
            showIcon
            style={{ marginTop: 16 }}
            message="Bạn chỉ có thể đăng ký trả phòng sau khi có hợp đồng nội trú đang hiệu lực."
          />
        </Card>
      ) : (
        <>
          <Card title="Thông tin nội trú hiện tại" style={{ marginBottom: 16 }}>
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <strong>Số phòng:</strong> {formatRoom(currentContract)}
              </Col>
              <Col span={6}>
                <strong>Khu nhà:</strong> {currentContract.building_name || "-"}
              </Col>
              <Col span={6}>
                <strong>Thời gian thuê:</strong>{" "}
                {formatDate(currentContract.started_date)} -{" "}
                {formatDate(currentContract.end_date)}
              </Col>
              <Col span={6}>
                <strong>Giá tiền:</strong>{" "}
                <span style={{ color: MAIN_RED }}>
                  {formatMoney(currentContract.room_price)}
                </span>
              </Col>
            </Row>
          </Card>

          <Card
            title="Đăng ký trả phòng"
            extra={
              pendingLeaveRequest ? (
                <Tag color="orange">Chờ xét duyệt</Tag>
              ) : (
                <Tag>Chưa gửi yêu cầu</Tag>
              )
            }
            style={{ marginBottom: 16 }}
          >
            {pendingLeaveRequest && (
              <Alert
                type="warning"
                showIcon
                style={{ marginBottom: 16 }}
                message="Bạn đang có yêu cầu trả phòng chờ quản lý xử lý."
              />
            )}

            <Form form={form} layout="vertical" onFinish={submitLeaveRequest}>
              <Form.Item
                label="Ngày dự kiến trả phòng"
                name="leaveDate"
                rules={[
                  { required: true, message: "Vui lòng chọn ngày trả phòng" },
                ]}
              >
                <DatePicker
                  style={{ width: "100%" }}
                  disabledDate={(current) =>
                    current && current < dayjs().startOf("day")
                  }
                  disabled={!!pendingLeaveRequest}
                />
              </Form.Item>

              <Form.Item
                label="Lý do trả phòng"
                name="reason"
                rules={[{ required: true, message: "Vui lòng nhập lý do" }]}
              >
                <Input.TextArea
                  rows={4}
                  placeholder="Nhập lý do trả phòng..."
                  disabled={!!pendingLeaveRequest}
                />
              </Form.Item>

              <Form.Item>
                {!pendingLeaveRequest ? (
                  <Button
                    type="primary"
                    danger
                    htmlType="submit"
                    loading={submitting}
                  >
                    Gửi yêu cầu trả phòng
                  </Button>
                ) : (
                  <Button
                    type="primary"
                    loading={cancelling}
                    onClick={cancelPendingRequest}
                  >
                    Hủy yêu cầu đang chờ
                  </Button>
                )}
              </Form.Item>
            </Form>
          </Card>
        </>
      )}

      <Card title="Lịch sử yêu cầu trả phòng">
        <Table
          rowKey="waitlist_id"
          dataSource={leaveRequests}
          columns={historyColumns}
          pagination={{ pageSize: 5 }}
        />
      </Card>
    </>
  );
}
