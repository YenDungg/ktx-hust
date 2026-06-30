import {
  Card,
  Tabs,
  Table,
  Button,
  Tag,
  Form,
  Input,
  Select,
  DatePicker,
  Divider,
  Row,
  Col,
  Modal,
  Spin,
  message,
} from "antd";
import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import api from "../../api";
import EditModal from "../../components/EditModal";

const MAIN_RED = "#cf0624";

const formatDate = (value) =>
  value ? dayjs(value).format("DD/MM/YYYY") : "-";
const formatDateTime = (value) =>
  value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "-";

const toDate = (value) => (value ? dayjs(value).format("YYYY-MM-DD") : null);
const toDateTime = (value) =>
  value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : null;

export default function RegistrationPeriods() {
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [viewPeriod, setViewPeriod] = useState(null);
  const [editingPeriod, setEditingPeriod] = useState(null);

  const fetchPeriods = async () => {
    setLoading(true);
    try {
      const res = await api.periods.getAll();
      setPeriods(res.data || []);
    } catch (err) {
      message.error(err.message || "Không tải được kỳ đăng ký");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPeriods();
  }, []);

  const openPeriods = useMemo(
    () => periods.filter((period) => Number(period.is_active) === 1),
    [periods]
  );

  const closedPeriods = useMemo(
    () => periods.filter((period) => Number(period.is_active) !== 1),
    [periods]
  );

  const handleCreate = async (values) => {
    setSaving(true);
    try {
      await api.periods.create({
        name: values.name,
        started_date: toDate(values.stay_range?.[0]),
        end_date: toDate(values.stay_range?.[1]),
        open_date: toDateTime(values.open_date),
        close_date: toDateTime(values.close_date),
      });
      message.success("Tạo kỳ đăng ký thành công");
      createForm.resetFields();
      await fetchPeriods();
    } catch (err) {
      message.error(err.message || "Không tạo được kỳ đăng ký");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (values) => {
    if (!editingPeriod) return;

    setSaving(true);
    try {
      await api.periods.update(editingPeriod.period_id, {
        name: values.name,
        started_date: toDate(values.stay_range?.[0]),
        end_date: toDate(values.stay_range?.[1]),
        open_date: toDateTime(values.open_date),
        close_date: toDateTime(values.close_date),
        is_active: values.is_active,
      });
      message.success("Cập nhật kỳ đăng ký thành công");
      setEditingPeriod(null);
      await fetchPeriods();
    } catch (err) {
      message.error(err.message || "Không cập nhật được kỳ đăng ký");
    } finally {
      setSaving(false);
    }
  };

  const columns = (editable = false) =>
    [
      {
        title: "STT",
        render: (_, __, index) => index + 1,
        width: 70,
      },
      {
        title: "Kỳ đăng ký",
        dataIndex: "name",
      },
      {
        title: "Thời gian lưu trú",
        render: (_, record) =>
          `${formatDate(record.started_date)} - ${formatDate(record.end_date)}`,
      },
      {
        title: "Thời gian mở cổng",
        render: (_, record) =>
          `${formatDateTime(record.open_date)} - ${formatDateTime(
            record.close_date
          )}`,
      },
      {
        title: "Trạng thái",
        dataIndex: "is_active",
        render: (value) =>
          Number(value) === 1 ? (
            <Tag color="green">Đang mở</Tag>
          ) : (
            <Tag color="default">Đã đóng</Tag>
          ),
      },
      {
        title: "Chi tiết",
        render: (_, record) => (
          <Button size="small" onClick={() => setViewPeriod(record)}>
            Xem
          </Button>
        ),
      },
      editable && {
        title: "Thao tác",
        render: (_, record) => (
          <Button
            size="small"
            type="primary"
            danger
            onClick={() => setEditingPeriod(record)}
          >
            Chỉnh sửa
          </Button>
        ),
      },
    ].filter(Boolean);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin />
      </div>
    );
  }

  return (
    <>
      <Tabs
        items={[
          {
            key: "open",
            label: "Kỳ đang mở",
            children: (
              <Card>
                <Table
                  rowKey="period_id"
                  columns={columns(true)}
                  dataSource={openPeriods}
                  pagination={false}
                />
                <div style={{ marginTop: 8 }}>
                  Tổng số bản ghi: {openPeriods.length}
                </div>
              </Card>
            ),
          },
          {
            key: "create",
            label: "Tạo kỳ đăng ký",
            children: (
              <Card>
                <Form form={createForm} layout="vertical" onFinish={handleCreate}>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        label="Tên kỳ đăng ký"
                        name="name"
                        rules={[
                          {
                            required: true,
                            message: "Vui lòng nhập tên kỳ đăng ký",
                          },
                        ]}
                      >
                        <Input placeholder="Kỳ 1 năm học 2025-2026" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="Thời gian lưu trú"
                        name="stay_range"
                        rules={[
                          {
                            required: true,
                            message: "Vui lòng chọn thời gian lưu trú",
                          },
                        ]}
                      >
                        <DatePicker.RangePicker style={{ width: "100%" }} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="Thời gian mở đăng ký"
                        name="open_date"
                        rules={[
                          {
                            required: true,
                            message: "Vui lòng chọn thời gian mở đăng ký",
                          },
                        ]}
                      >
                        <DatePicker showTime style={{ width: "100%" }} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="Thời gian đóng đăng ký"
                        name="close_date"
                        rules={[
                          {
                            required: true,
                            message: "Vui lòng chọn thời gian đóng đăng ký",
                          },
                        ]}
                      >
                        <DatePicker showTime style={{ width: "100%" }} />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Button type="primary" danger htmlType="submit" loading={saving}>
                    Tạo kỳ đăng ký
                  </Button>
                </Form>
              </Card>
            ),
          },
          {
            key: "closed",
            label: "Kỳ đã đóng",
            children: (
              <Card>
                <Table
                  rowKey="period_id"
                  columns={columns(false)}
                  dataSource={closedPeriods}
                  pagination={false}
                />
                <div style={{ marginTop: 8 }}>
                  Tổng số bản ghi: {closedPeriods.length}
                </div>
              </Card>
            ),
          },
        ]}
      />

      <Modal
        open={!!viewPeriod}
        onCancel={() => setViewPeriod(null)}
        footer={null}
        width={760}
        title="CHI TIẾT KỲ ĐĂNG KÝ"
      >
        {viewPeriod && (
          <>
            <h2 style={{ color: MAIN_RED, textAlign: "center" }}>
              {viewPeriod.name}
            </h2>

            <Divider />

            <Row gutter={16}>
              <Col span={12}>
                <p>
                  <strong>Thời gian lưu trú:</strong>{" "}
                  {formatDate(viewPeriod.started_date)} -{" "}
                  {formatDate(viewPeriod.end_date)}
                </p>
                <p>
                  <strong>Thời gian mở đăng ký:</strong>{" "}
                  {formatDateTime(viewPeriod.open_date)}
                </p>
              </Col>
              <Col span={12}>
                <p>
                  <strong>Thời gian đóng đăng ký:</strong>{" "}
                  {formatDateTime(viewPeriod.close_date)}
                </p>
                <p>
                  <strong>Trạng thái:</strong>{" "}
                  {Number(viewPeriod.is_active) === 1 ? (
                    <Tag color="green">Đang mở</Tag>
                  ) : (
                    <Tag>Đã đóng</Tag>
                  )}
                </p>
              </Col>
            </Row>
          </>
        )}
      </Modal>

      <EditModal
        open={!!editingPeriod}
        title="Chỉnh sửa kỳ đăng ký"
        form={editForm}
        initialValues={{
          name: editingPeriod?.name,
          stay_range: editingPeriod
            ? [dayjs(editingPeriod.started_date), dayjs(editingPeriod.end_date)]
            : undefined,
          open_date: editingPeriod ? dayjs(editingPeriod.open_date) : undefined,
          close_date: editingPeriod
            ? dayjs(editingPeriod.close_date)
            : undefined,
          is_active: editingPeriod?.is_active,
        }}
        onCancel={() => setEditingPeriod(null)}
        onSubmit={handleUpdate}
        confirmLoading={saving}
        width={760}
      >
        <Form.Item
          label="Tên kỳ đăng ký"
          name="name"
          rules={[{ required: true, message: "Vui lòng nhập tên kỳ đăng ký" }]}
        >
          <Input placeholder="Tên kỳ đăng ký" />
        </Form.Item>

        <Form.Item
          label="Thời gian lưu trú"
          name="stay_range"
          rules={[
            { required: true, message: "Vui lòng chọn thời gian lưu trú" },
          ]}
        >
          <DatePicker.RangePicker style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item
          label="Thời gian mở đăng ký"
          name="open_date"
          rules={[
            { required: true, message: "Vui lòng chọn thời gian mở đăng ký" },
          ]}
        >
          <DatePicker showTime style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item
          label="Thời gian đóng đăng ký"
          name="close_date"
          rules={[
            { required: true, message: "Vui lòng chọn thời gian đóng đăng ký" },
          ]}
        >
          <DatePicker showTime style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item
          label="Trạng thái"
          name="is_active"
          rules={[{ required: true, message: "Vui lòng chọn trạng thái" }]}
        >
          <Select>
            <Select.Option value={1}>Đang mở</Select.Option>
            <Select.Option value={0}>Đã đóng</Select.Option>
          </Select>
        </Form.Item>
      </EditModal>
    </>
  );
}
