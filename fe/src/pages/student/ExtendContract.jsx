import { Alert, Button, Card, Empty, Form, Input, Select, Spin, Table, Tag, message } from "antd";
import { useEffect, useMemo, useState } from "react";
import api from "../../api";

const statusMap = {
  pending: { label: "Chờ xét duyệt", color: "orange" },
  approved: { label: "Đã duyệt", color: "green" },
  rejected: { label: "Từ chối", color: "red" },
  cancelled: { label: "Đã hủy", color: "default" },
};

const formatDate = (value) => (value ? new Date(value).toLocaleDateString("vi-VN") : "-");
const formatDateTime = (value) => (value ? new Date(value).toLocaleString("vi-VN") : "-");

export default function ExtendContract() {
  const [form] = Form.useForm();
  const [profile, setProfile] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, periodRes, requestRes] = await Promise.all([
        api.students.getMyProfile(),
        api.periods.getAll(),
        api.waitlists.getMy(),
      ]);
      setProfile(profileRes.data);
      setPeriods((periodRes.data || []).filter((period) => Number(period.is_active) === 1));
      setRequests((requestRes.data || []).filter((request) => request.request_type === "extend"));
    } catch (err) {
      message.error(err.message || "Không tải được dữ liệu gia hạn");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const currentContract = profile?.current_contract || null;
  const pendingRequest = requests.find((request) => request.status === "pending");
  const options = useMemo(
    () => periods.filter((period) => Number(period.period_id) !== Number(currentContract?.period_id)),
    [currentContract, periods]
  );

  const submit = async (values) => {
    setSubmitting(true);
    try {
      await api.waitlists.extend({
        period_id: values.period_id,
        reason: values.reason,
      });
      message.success("Đã gửi yêu cầu gia hạn hợp đồng");
      form.resetFields();
      await fetchData();
    } catch (err) {
      message.error(err.message || "Không gửi được yêu cầu gia hạn");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: "center", padding: 48 }}><Spin /></div>;
  }

  const columns = [
    { title: "Ngày gửi", dataIndex: "created_at", render: formatDateTime },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (value) => {
        const item = statusMap[value] || { label: value, color: "default" };
        return <Tag color={item.color}>{item.label}</Tag>;
      },
    },
    { title: "Lý do", dataIndex: "reason" },
    { title: "Ghi chú", dataIndex: "note", render: (value) => value || "-" },
  ];

  return (
    <>
      <Card title="Gia hạn hợp đồng" style={{ marginBottom: 16 }}>
        {!currentContract ? (
          <Empty description="Bạn chưa có hợp đồng lưu trú đang hiệu lực." />
        ) : (
          <>
            <Alert
              showIcon
              type="info"
              style={{ marginBottom: 16 }}
              message={`Hợp đồng hiện tại: ${currentContract.building_name}-${currentContract.room_number}, thời gian ${formatDate(currentContract.started_date)} - ${formatDate(currentContract.end_date)}.`}
            />
            {pendingRequest && (
              <Alert showIcon type="warning" style={{ marginBottom: 16 }} message="Bạn đang có đơn gia hạn chờ xử lý." />
            )}
            <Form form={form} layout="vertical" onFinish={submit}>
              <Form.Item label="Kỳ muốn gia hạn" name="period_id" rules={[{ required: true, message: "Chọn kỳ gia hạn" }]}>
                <Select placeholder="Chọn kỳ đăng ký" disabled={!!pendingRequest}>
                  {options.map((period) => (
                    <Select.Option key={period.period_id} value={period.period_id}>
                      {period.name} ({formatDate(period.started_date)} - {formatDate(period.end_date)})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item label="Lý do gia hạn" name="reason" rules={[{ required: true, message: "Nhập lý do gia hạn" }]}>
                <Input.TextArea rows={4} disabled={!!pendingRequest} />
              </Form.Item>
              <Button type="primary" danger htmlType="submit" loading={submitting} disabled={!!pendingRequest}>
                Gửi yêu cầu gia hạn
              </Button>
            </Form>
          </>
        )}
      </Card>

      <Card title="Lịch sử yêu cầu gia hạn">
        <Table rowKey="waitlist_id" columns={columns} dataSource={requests} pagination={{ pageSize: 5 }} />
      </Card>
    </>
  );
}
