import { Card, Col, Collapse, Row, Table, Tag, Typography } from "antd";
import PublicPageShell from "../components/PublicPageShell";

const { Title, Paragraph } = Typography;

const feeData = [
  { key: 1, building: "B1, B3, B5, B6, B7, B8, B9, B10, B13", room: "Phòng 6 người", capacity: "6", price: 6540000, note: "1 VSKK, điều hòa, nóng lạnh" },
  { key: 2, building: "B1, B3, B5, B6, B7, B8, B9, B10, B13", room: "Phòng 8 người", capacity: "8", price: 4620000, note: "1 VSKK, điều hòa, nóng lạnh" },
  { key: 3, building: "B1, B3, B5, B6, B7, B8, B9, B10, B13", room: "Phòng 10 người", capacity: "10", price: 3540000, note: "2 VSKK, điều hòa, nóng lạnh" },
  { key: 4, building: "B1, B3, B5, B6, B7, B8, B9, B10, B13", room: "Phòng 12 người", capacity: "12", price: 3200000, note: "2 VSKK, điều hòa, nóng lạnh" },
];

export default function GeneralInfo() {
  return (
    <PublicPageShell>
      <div className="ktx-public-container">
        <Title level={1}>Thông tin chung Ký túc xá</Title>
        <Paragraph style={{ fontSize: 16, color: "#5f6368" }}>
          Ký túc xá hỗ trợ sinh viên đăng ký nội trú, quản lý hợp đồng, thanh toán
          hóa đơn và trao đổi với ban quản lý trên cùng một hệ thống.
        </Paragraph>

        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} md={8}><Card><Title level={3}>9</Title><Paragraph>Tòa nhà đang vận hành</Paragraph></Card></Col>
          <Col xs={24} md={8}><Card><Title level={3}>432</Title><Paragraph>Phòng ở</Paragraph></Card></Col>
          <Col xs={24} md={8}><Card><Title level={3}>24/7</Title><Paragraph>Tiếp nhận sự cố và hỗ trợ sinh viên</Paragraph></Card></Col>
        </Row>

        <Card title="Mức phí tham khảo" style={{ marginBottom: 24 }}>
          <Table
            pagination={false}
            dataSource={feeData}
            columns={[
              { title: "Tòa", dataIndex: "building" },
              { title: "Loại phòng", dataIndex: "room" },
              { title: "Sức chứa", dataIndex: "capacity", render: (value) => `${value} SV/phòng` },
              { title: "Giá/kỳ/SV", dataIndex: "price", render: (value) => `${value.toLocaleString("vi-VN")} VND` },
              { title: "Ghi chú", dataIndex: "note" },
            ]}
          />
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Card title="Nội quy chính">
              <Collapse
                ghost
                items={[
                  { key: "1", label: "Giờ sinh hoạt", children: "Giữ trật tự sau 22:00 và tuân thủ giờ đóng cửa ký túc xá." },
                  { key: "2", label: "Tài sản phòng", children: "Tài sản được bàn giao theo phòng, sinh viên cần báo ngay khi phát sinh hỏng hóc." },
                  { key: "3", label: "Thanh toán", children: "Hoàn tất hóa đơn tiền phòng và điện nước đúng hạn để không ảnh hưởng đến lưu trú." },
                ]}
              />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="Liên hệ">
              <p><strong>Địa chỉ:</strong> Đại học Bách khoa Hà Nội</p>
              <p><strong>Email:</strong> ktx@hust.edu.vn</p>
              <p><strong>Điện thoại:</strong> (024) 3869 2000</p>
              <Tag color="green">Hỗ trợ trong giờ hành chính</Tag>
            </Card>
          </Col>
        </Row>
      </div>
    </PublicPageShell>
  );
}
