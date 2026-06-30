import {
  Card,
  Tabs,
  Table,
  Tag,
  Button,
  Modal,
  Select,
  Input,
  InputNumber,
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

const formatCost = (value) =>
  value === null || value === undefined
    ? "-"
    : `${Number(value).toLocaleString("vi-VN")} VND`;

export default function AdminIncidents() {
  const [selectedBuilding, setSelectedBuilding] = useState("all");
  const [activeTab, setActiveTab] = useState("all");
  const [noteModal, setNoteModal] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [managerNote, setManagerNote] = useState("");
  const [repairCost, setRepairCost] = useState(0);
  const [issues, setIssues] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [incidentRes, buildingRes] = await Promise.all([
        api.incidents.getAll({ limit: 100 }),
        api.rooms.getBuildings(),
      ]);
      setIssues(incidentRes.data || []);
      setBuildings(buildingRes.data || []);
    } catch (err) {
      message.error(err.message || "Không tải được danh sách sự cố");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const matchStatus = activeTab === "all" || issue.status === activeTab;
      const matchBuilding =
        selectedBuilding === "all" || issue.building_name === selectedBuilding;
      return matchStatus && matchBuilding;
    });
  }, [activeTab, issues, selectedBuilding]);

  const updateStatus = async (record, status, note, cost) => {
    setProcessingId(record.report_id);
    try {
      await api.incidents.updateStatus(record.report_id, {
        status,
        manager_note: note,
        ...(cost !== undefined ? { cost } : {}),
      });
      message.success("Cập nhật trạng thái thành công");
      await fetchData();
    } catch (err) {
      message.error(err.message || "Không cập nhật được trạng thái");
    } finally {
      setProcessingId(null);
    }
  };

  const columns = [
    { title: "STT", render: (_, __, index) => index + 1, width: 70 },
    {
      title: "Phòng",
      render: (_, record) =>
        record.building_name && record.room_number
          ? `${record.building_name}-${record.room_number}`
          : "-",
    },
    { title: "Người báo", dataIndex: "reporter_name" },
    { title: "MSSV", dataIndex: "student_code" },
    { title: "Loại sự cố", dataIndex: "title" },
    { title: "Mô tả", dataIndex: "description" },
    {
      title: "Chi phí xử lý",
      dataIndex: "cost",
      render: formatCost,
    },
    { title: "Ngày báo", dataIndex: "created_at", render: formatDate },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status) => {
        const item = statusMap[status] || { label: status, color: "default" };
        return <Tag color={item.color}>{item.label}</Tag>;
      },
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <>
          <Select
            size="small"
            value={record.status}
            style={{ width: 130 }}
            disabled={processingId === record.report_id}
            onChange={(value) => updateStatus(record, value)}
          >
            <Select.Option value="new">Chờ xử lý</Select.Option>
            <Select.Option value="processing">Đang xử lý</Select.Option>
            <Select.Option value="resolved">Đã xử lý</Select.Option>
          </Select>

          <Button
            size="small"
            style={{ marginLeft: 8 }}
            onClick={() => {
              setSelectedIssue(record);
              setManagerNote(record.manager_note || "");
              setRepairCost(record.cost || 0);
              setNoteModal(true);
            }}
          >
            Ghi chú
          </Button>
        </>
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

  return (
    <>
      <Card title="Xử lý sự cố">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: "all", label: "Tất cả sự cố" },
            { key: "new", label: "Chờ xử lý" },
            { key: "processing", label: "Đang xử lý" },
            { key: "resolved", label: "Đã xử lý" },
          ]}
        />

        <div
          style={{
            marginBottom: 16,
            display: "flex",
            gap: 12,
            alignItems: "center",
          }}
        >
          <strong>Lọc theo tòa:</strong>
          <Select
            value={selectedBuilding}
            style={{ width: 160 }}
            onChange={setSelectedBuilding}
          >
            <Select.Option value="all">Tất cả</Select.Option>
            {buildings.map((building) => (
              <Select.Option key={building.building_id} value={building.name}>
                {building.name}
              </Select.Option>
            ))}
          </Select>
        </div>

        <Table
          rowKey="report_id"
          columns={columns}
          dataSource={filteredIssues}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
          }}
        />

        <div style={{ marginTop: 8 }}>
          Tổng số bản ghi: {filteredIssues.length}
        </div>
      </Card>

      <Modal
        title="Ghi chú xử lý sự cố"
        open={noteModal}
        onCancel={() => setNoteModal(false)}
        onOk={async () => {
          if (!selectedIssue) return;
          await updateStatus(selectedIssue, selectedIssue.status, managerNote, repairCost);
          setNoteModal(false);
          setManagerNote("");
          setSelectedIssue(null);
        }}
        okText="Lưu"
        okButtonProps={{ loading: !!processingId }}
      >
        <Input.TextArea
          rows={4}
          placeholder="Nhập ghi chú xử lý..."
          value={managerNote}
          onChange={(e) => setManagerNote(e.target.value)}
        />
        <p style={{ marginTop: 12 }}>
          <strong>Chi phí sửa chữa (nếu có)</strong>
        </p>
        <InputNumber
          min={0}
          value={repairCost}
          addonAfter="VND"
          style={{ width: "100%" }}
          onChange={(value) => setRepairCost(value || 0)}
        />
      </Modal>
    </>
  );
}
