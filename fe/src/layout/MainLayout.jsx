import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Drawer,
  Dropdown,
  Empty,
  Input,
  Layout,
  List,
  Menu,
  Space,
  Typography,
  message,
} from "antd";
import {
  HomeOutlined,
  FileTextOutlined,
  ToolOutlined,
  SettingOutlined,
  BellOutlined,
  SearchOutlined,
  UserOutlined,
  LogoutOutlined,
  AppstoreOutlined,
  MessageOutlined,
  SwapOutlined,
  InfoCircleOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  CreditCardOutlined,
  CarOutlined,
  ShopOutlined,
  InboxOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import api, { clearAuth } from "../api";
import hustLogo from "../assets/hust-logo.png";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;
const MAIN_RED = "#cf0624";

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const role = localStorage.getItem("role") || "student";
  const isAdmin = role === "admin" || location.pathname.startsWith("/admin");
  const dashboardPath = isAdmin ? "/admin" : "/student";
  const isDashboard = location.pathname === dashboardPath;

  const loadNotifications = async () => {
    try {
      const res = await api.notifications.getMy();
      setNotifications(res.data || []);
      setUnreadCount(res.unread || 0);
    } catch {
      // Header vẫn hoạt động nếu notification API tạm lỗi.
    }
  };

  useEffect(() => {
    const firstLoad = window.setTimeout(loadNotifications, 0);
    const id = window.setInterval(loadNotifications, 15000);
    return () => {
      window.clearTimeout(firstLoad);
      window.clearInterval(id);
    };
  }, []);

  const searchTarget = useMemo(() => {
    const value = searchText.trim().toLowerCase();
    if (!value) return null;
    if (isAdmin) {
      if (value.includes("sinh viên") || /\d{4,}/.test(value)) return "/admin/students";
      if (value.includes("phòng") || /^b\d/.test(value)) return "/admin/rooms";
      if (value.includes("hóa") || value.includes("tiền")) return "/admin/bills";
      if (value.includes("sự cố") || value.includes("hỏng")) return "/admin/incidents";
      return "/admin/requests";
    }
    if (value.includes("hóa") || value.includes("tiền")) return "/student/bill-room";
    if (value.includes("sự cố") || value.includes("hỏng")) return "/student/issues";
    if (value.includes("đơn") || value.includes("đăng ký")) return "/student/register-room";
    return "/student";
  }, [isAdmin, searchText]);

  const handleSearch = () => {
    if (searchTarget) navigate(searchTarget);
  };

  const handleLogout = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  /* ================= MENU CONFIG ================= */

  const studentMenu = [
    {
      key: "/student",
      icon: <HomeOutlined />,
      label: "Dashboard",
    },
    {
      key: "register",
      icon: <AppstoreOutlined />,
      label: "Danh mục đăng ký",
      children: [
        {
          key: "/student/register-room",
          icon: <HomeOutlined />,
          label: "Đăng ký phòng",
        },
        {
          key: "/student/change-room",
          icon: <SwapOutlined />,
          label: "Đăng ký chuyển phòng",
        },
        {
          key: "/student/leave-room",
          icon: <FileTextOutlined />,
          label: "Đăng ký trả phòng",
        },
        {
          key: "/student/extend-contract",
          icon: <FileTextOutlined />,
          label: "Gia hạn hợp đồng",
        },
      ],
    },
    {
      key: "/student/residence",
      icon: <InfoCircleOutlined />,
      label: "Thông tin lưu trú",
    },
    {
      key: "/student/issues",
      icon: <ToolOutlined />,
      label: "Báo cáo sự cố",
    },
    {
      key: "bills",
      icon: <FileTextOutlined />,
      label: "Hóa đơn",
      children: [
        {
          key: "/student/bill-room",
          label: "Hóa đơn phòng",
        },
        {
          key: "/student/bill-service",
          label: "Hóa đơn điện nước",
        },
      ],
    },
    {
      key: "/student/parking",
      icon: <CarOutlined />,
      label: "Gửi xe",
    },
    {
      key: "/student/marketplace",
      icon: <ShopOutlined />,
      label: "Siêu thị KTX",
    },
    {
      key: "/student/my-assets",
      icon: <InboxOutlined />,
      label: "Vật tư phòng ở",
    },
    {
      key: "/student/nearby",
      icon: <EnvironmentOutlined />,
      label: "Tiện ích xung quanh",
    },
    {
      key: "/student/chat",
      icon: <MessageOutlined />,
      label: "Kênh chat",
    },
  ];

  const adminMenu = [
    {
      key: "/admin",
      icon: <HomeOutlined />,
      label: "Dashboard",
    },
    {
      key: "category",
      icon: <AppstoreOutlined />,
      label: "Quản lý danh mục",
      children: [
        { key: "/admin/rooms", label: "Phòng" },
        { key: "/admin/items", label: "Vật tư" },
        { key: "/admin/students", label: "Sinh viên" },
      ],
    },
    {
      key: "registration",
      icon: <FileTextOutlined />,
      label: "Quản lý đăng ký",
      children: [
        { key: "/admin/periods", label: "Kỳ đăng ký" },
        { key: "/admin/requests", label: "Xử lý yêu cầu" },
      ],
    },
    {
      key: "service",
      icon: <SettingOutlined />,
      label: "Quản lý dịch vụ",
      children: [
        { key: "/admin/bills", label: "Hóa đơn" },
        { key: "/admin/incidents", label: "Sự cố" },
      ],
    },
    {
      key: "/admin/cards",
      icon: <CreditCardOutlined />,
      label: "Thẻ nội trú",
    },
    {
      key: "/admin/parking",
      icon: <CarOutlined />,
      label: "Quản lý gửi xe",
    },
    {
      key: "/admin/marketplace",
      icon: <ShopOutlined />,
      label: "Siêu thị KTX",
    },
    {
      key: "/admin/chat",
      icon: <MessageOutlined />,
      label: "Kênh chat",
    },
  ];

  const userMenu = {
    items: [
      {
        key: "profile",
        label: "Thông tin tài khoản",
        icon: <UserOutlined />,
        onClick: () => navigate(isAdmin ? dashboardPath : "/student/profile"),
      },
      {
        key: "logout",
        label: "Đăng xuất",
        icon: <LogoutOutlined />,
        danger: true,
        onClick: handleLogout,
      },
    ],
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* SIDEBAR */}
      <Sider
        width={260}
        collapsed={collapsed}
        collapsedWidth={0}
        trigger={null}
        style={{ background: "#0b1d2a" }}
      >
        {/* LOGO */}
        <div
          onClick={() => navigate(dashboardPath)}
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "0 20px",
            cursor: "pointer",
            color: "#fff",
            fontWeight: 700,
            fontSize: 18,
          }}
        >
          <img src={hustLogo} alt="HUST" style={{ height: 36 }} />
          KTX
        </div>

        {/* MENU */}
        <Menu
          mode="inline"
          theme="dark"
          selectedKeys={[location.pathname]}
          items={isAdmin ? adminMenu : studentMenu}
          onClick={({ key }) => navigate(key)}
          style={{ background: "#0b1d2a" }}
          itemSelectedColor="#fff"
          itemSelectedBg="#cf0624"
        />
      </Sider>

      {/* MAIN */}
      <Layout>
        {/* HEADER */}
        <Header
          style={{
            background: "#fff",
            padding: "0 20px",
            height: 64,
            lineHeight: "64px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
          }}
        >
          <Space>
            <Button
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed((value) => !value)}
            />
            {!isDashboard && (
              <Button icon={<HomeOutlined />} onClick={() => navigate(dashboardPath)}>
                Dashboard
              </Button>
            )}
          </Space>

          <Space size={16}>
            <Input
              prefix={<SearchOutlined />}
              placeholder="Tìm kiếm..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              onPressEnter={handleSearch}
              style={{ width: 200 }}
            />

            {/* NOTIFICATION */}
            <Badge count={unreadCount}>
              <BellOutlined
                style={{ fontSize: 20, cursor: "pointer", color: "#333" }}
                onClick={() => setNotificationOpen(true)}
              />
            </Badge>

            {/* USER */}
            <Dropdown menu={userMenu} placement="bottomRight">
              <Avatar
                style={{
                  backgroundColor: MAIN_RED,
                  cursor: "pointer",
                }}
                icon={<UserOutlined />}
              />
            </Dropdown>
          </Space>
        </Header>

        {/* CONTENT */}
        <Content
          style={{
            margin: 16,
            background: "#fff",
            padding: 24,
            borderRadius: 8,
          }}
        >
          <Outlet />
        </Content>
      </Layout>

      <Drawer
        title="Thông báo"
        open={notificationOpen}
        onClose={() => setNotificationOpen(false)}
        extra={
          <Button
            size="small"
            onClick={async () => {
              await api.notifications.readAll();
              await loadNotifications();
              message.success("Đã đánh dấu tất cả là đã đọc");
            }}
          >
            Đọc tất cả
          </Button>
        }
      >
        {notifications.length === 0 ? (
          <Empty description="Chưa có thông báo." />
        ) : (
          <List
            dataSource={notifications}
            renderItem={(item) => (
              <List.Item
                onClick={async () => {
                  if (!item.read_at) {
                    await api.notifications.read(item.notification_id);
                    await loadNotifications();
                  }
                  if (item.link) navigate(item.link);
                  setNotificationOpen(false);
                }}
                style={{
                  cursor: "pointer",
                  padding: 12,
                  background: item.read_at ? "#fff" : "#fff7e6",
                }}
              >
                <List.Item.Meta
                  title={<Text strong={!item.read_at}>{item.title}</Text>}
                  description={
                    <>
                      <div>{item.content}</div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {item.created_at
                          ? new Date(item.created_at).toLocaleString("vi-VN")
                          : ""}
                      </Text>
                    </>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Drawer>
    </Layout>
  );
}
