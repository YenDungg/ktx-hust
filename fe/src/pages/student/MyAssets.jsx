import { useEffect, useState } from "react";
import {
  Card, Tag, Table, Typography, Spin, Empty, Badge, Row, Col, Statistic,
} from "antd";
import {
  InboxOutlined, CheckCircleOutlined, HomeOutlined, UserOutlined,
} from "@ant-design/icons";
import api from "../../api";

const { Title, Text } = Typography;

const conditionMap = {
  good:         { label: "Tốt",      color: "green",  icon: "✅" },
  minor_damage: { label: "Hỏng nhẹ", color: "orange", icon: "⚠️" },
  broken:       { label: "Hỏng",     color: "red",    icon: "❌" },
};

const SHARED_ICONS = {
  "Điều hòa":    "❄️",
  "Nóng lạnh":   "🚿",
  "Tủ đựng đồ": "🗄️",
  "Đèn":         "💡",
  "Ổ điện":      "🔌",
  "Vòi nước":    "🚰",
  "Lavabo":      "🪥",
  "Gương":       "🪞",
  "Bồn cầu":     "🚽",
  "Sen tắm":     "🚿",
  "Giường":      "🛏️",
  "Tủ cá nhân":  "🗃️",
};

function getIcon(name) {
  for (const [k, v] of Object.entries(SHARED_ICONS)) {
    if (name?.includes(k)) return v;
  }
  return "📦";
}

export default function MyAssets() {
  const [myAssets, setMyAssets]     = useState([]);
  const [sharedAssets, setSharedAssets] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [contract, setContract]     = useState(null);

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      try {
        const profileRes = await api.students.getMyProfile();
        const profile = profileRes?.data;

        const contract = profile?.current_contract || null;
        setContract(contract ? {
          room_id:       contract.room_id,
          room_number:   contract.room_number,
          building_name: contract.building_name,
        } : null);

        const studentId = profile?.student_id;
        const roomId    = contract?.room_id;

        if (studentId) {
          const [personalRes, sharedRes] = await Promise.all([
            api.assets.getStudentPersonalAssets(studentId),
            roomId ? api.assets.getRoomAssets(roomId) : Promise.resolve({ data: [] }),
          ]);
          setMyAssets(personalRes.data || []);
          setSharedAssets(sharedRes.data || []);
        }
      } catch {
        // bỏ qua lỗi, hiển thị empty state
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  const personalColumns = [
    {
      title: "Vật tư",
      render: (_, r) => (
        <span style={{ fontSize: 15 }}>
          {getIcon(r.asset_name)} <Text strong>{r.asset_name}</Text>
        </span>
      ),
    },
    { title: "Mã vật tư", dataIndex: "asset_code", width: 155, render: (value) => value || "-" },
    { title: "Số lượng", dataIndex: "quantity", width: 80, align: "center" },
    {
      title: "Tình trạng", dataIndex: "condition", width: 120,
      render: (v) => {
        const c = conditionMap[v] || {};
        return <Tag color={c.color}>{c.icon} {c.label}</Tag>;
      },
    },
    {
      title: "Ngày nhận", dataIndex: "assigned_date", width: 120,
      render: (v) => v ? new Date(v).toLocaleDateString("vi-VN") : "—",
    },
  ];

  const sharedColumns = [
    {
      title: "Vật tư",
      render: (_, r) => (
        <span>
          {getIcon(r.asset_name)} <Text>{r.asset_name}</Text>
        </span>
      ),
    },
    { title: "Số lượng", dataIndex: "quantity", width: 80, align: "center" },
    {
      title: "Tình trạng", dataIndex: "condition", width: 120,
      render: (v) => {
        const c = conditionMap[v] || {};
        return <Tag color={c.color}>{c.icon} {c.label}</Tag>;
      },
    },
  ];

  if (loading) return <Spin size="large" style={{ display: "block", margin: "80px auto" }} />;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 0" }}>
      <Title level={3}><InboxOutlined /> Vật tư phòng ở</Title>

      {/* Thông tin phòng */}
      {contract ? (
        <Card
          style={{
            background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
            borderRadius: 12, marginBottom: 20, border: "none",
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          }}
          bordered={false}
        >
          <Row gutter={24} align="middle">
            <Col>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, letterSpacing: 1, textTransform: "uppercase" }}>
                Phòng hiện tại
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: "#fff", letterSpacing: 2 }}>
                <HomeOutlined style={{ marginRight: 8 }} />
                {contract.building_name}-{contract.room_number}
              </div>
            </Col>
            <Col>
              <Statistic
                title={<span style={{ color: "rgba(255,255,255,0.6)", fontSize: 12 }}>Đồ cá nhân</span>}
                value={myAssets.length}
                suffix="loại"
                valueStyle={{ color: "#52c41a", fontWeight: 700 }}
              />
            </Col>
            <Col>
              <Statistic
                title={<span style={{ color: "rgba(255,255,255,0.6)", fontSize: 12 }}>Đồ chung phòng</span>}
                value={sharedAssets.length}
                suffix="loại"
                valueStyle={{ color: "#1890ff", fontWeight: 700 }}
              />
            </Col>
          </Row>
        </Card>
      ) : (
        <Card style={{ marginBottom: 20 }}>
          <Empty description="Bạn chưa được phân phòng, chưa có vật tư nào được gán." />
        </Card>
      )}

      {/* Đồ cá nhân */}
      <Card
        title={
          <span>
            <UserOutlined style={{ marginRight: 8, color: "#722ed1" }} />
            Vật tư cá nhân của tôi
            <Badge count={myAssets.length} style={{ marginLeft: 10, backgroundColor: "#722ed1" }} />
          </span>
        }
        style={{ marginBottom: 20, borderTop: "3px solid #722ed1" }}
      >
        {myAssets.length === 0 ? (
          <Empty description="Chưa có vật tư cá nhân nào được gán" />
        ) : (
          <>
            {/* Hiển thị dạng card đẹp */}
            <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
              {myAssets.map((item) => (
                <Col key={item.personal_asset_id} xs={12} sm={8} md={6}>
                  <Card
                    size="small"
                    style={{
                      textAlign: "center",
                      borderRadius: 10,
                      border: `1px solid ${conditionMap[item.condition]?.color === "green" ? "#b7eb8f" : conditionMap[item.condition]?.color === "orange" ? "#ffd591" : "#ffa39e"}`,
                      background: conditionMap[item.condition]?.color === "green" ? "#f6ffed" : conditionMap[item.condition]?.color === "orange" ? "#fff7e6" : "#fff1f0",
                    }}
                  >
                    <div style={{ fontSize: 28 }}>{getIcon(item.asset_name)}</div>
                    <Text strong style={{ display: "block", marginTop: 4 }}>{item.asset_name}</Text>
                    <Text type="secondary" style={{ display: "block", fontSize: 10 }}>{item.asset_code}</Text>
                    <Tag color={conditionMap[item.condition]?.color} style={{ marginTop: 4 }}>
                      {conditionMap[item.condition]?.label}
                    </Tag>
                    <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>SL: {item.quantity}</div>
                  </Card>
                </Col>
              ))}
            </Row>
            <Table
              rowKey="personal_asset_id"
              columns={personalColumns}
              dataSource={myAssets}
              pagination={false}
              size="small"
            />
          </>
        )}
      </Card>

      {/* Đồ chung trong phòng */}
      <Card
        title={
          <span>
            <HomeOutlined style={{ marginRight: 8, color: "#1890ff" }} />
            Vật tư chung của phòng
            <Badge count={sharedAssets.length} style={{ marginLeft: 10 }} />
          </span>
        }
        style={{ borderTop: "3px solid #1890ff" }}
      >
        {sharedAssets.length === 0 ? (
          <Empty description="Không có dữ liệu vật tư phòng" />
        ) : (
          <>
            <Row gutter={[10, 10]} style={{ marginBottom: 16 }}>
              {sharedAssets.map((item) => (
                <Col key={item.asset_id} xs={12} sm={8} md={6} lg={4}>
                  <Card
                    size="small"
                    style={{
                      textAlign: "center", borderRadius: 8,
                      background: item.condition === "broken" ? "#fff1f0" : item.condition === "minor_damage" ? "#fff7e6" : "#f0f9ff",
                      border: "1px solid #d6e4ff",
                    }}
                  >
                    <div style={{ fontSize: 24 }}>{getIcon(item.asset_name)}</div>
                    <Text style={{ display: "block", fontSize: 12 }}>{item.asset_name}</Text>
                    <div style={{ fontSize: 11, color: "#888" }}>x{item.quantity}</div>
                    <Tag color={conditionMap[item.condition]?.color} style={{ marginTop: 2, fontSize: 10 }}>
                      {conditionMap[item.condition]?.label}
                    </Tag>
                  </Card>
                </Col>
              ))}
            </Row>
            <Table
              rowKey="asset_id"
              columns={sharedColumns}
              dataSource={sharedAssets}
              pagination={false}
              size="small"
            />
          </>
        )}
      </Card>
    </div>
  );
}
