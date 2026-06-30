import {
  Avatar,
  Button,
  Empty,
  Input,
  List,
  Modal,
  Select,
  Space,
  Spin,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";
import {
  DeleteOutlined,
  MessageOutlined,
  ReloadOutlined,
  SendOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import api, { getUser } from "../api";

const { Text, Title } = Typography;
const MAIN_RED = "#cf0624";

const formatDate = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "-";

const getSenderLabel = (type) => (type === "manager" ? "Quản lý" : "Sinh viên");

export default function ChatPanel({ title = "Kênh chat", allowModeration = false }) {
  const currentUser = useMemo(() => getUser(), []);
  const messagesEndRef = useRef(null);
  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [reportingMessage, setReportingMessage] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const [creatingChannel, setCreatingChannel] = useState(false);
  const [newChannel, setNewChannel] = useState({ name: "", type: "general" });
  const [reports, setReports] = useState([]);

  const fetchChannels = useCallback(async () => {
    setLoadingChannels(true);
    try {
      const res = await api.chat.getMyChannels();
      const nextChannels = res.data || [];
      setChannels(nextChannels);
      setSelectedChannel((current) => {
        if (!nextChannels.length) return null;
        return (
          nextChannels.find((channel) => channel.channel_id === current?.channel_id) ||
          nextChannels[0]
        );
      });
    } catch (err) {
      message.error(err.message || "Không tải được danh sách kênh chat");
    } finally {
      setLoadingChannels(false);
    }
  }, []);

  const fetchMessages = useCallback(async (channelId, silent = false) => {
    if (!channelId) return;
    if (!silent) setLoadingMessages(true);
    try {
      const res = await api.chat.getMessages(channelId, { limit: 100 });
      setMessages(res.data || []);
    } catch (err) {
      if (!silent) message.error(err.message || "Không tải được tin nhắn");
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  useEffect(() => {
    if (!selectedChannel?.channel_id) return undefined;

    fetchMessages(selectedChannel.channel_id);
    const intervalId = window.setInterval(() => {
      fetchMessages(selectedChannel.channel_id, true);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [fetchMessages, selectedChannel?.channel_id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!selectedChannel || !text.trim()) return;

    setSending(true);
    try {
      const res = await api.chat.sendMessage(selectedChannel.channel_id, {
        content: text.trim(),
      });
      setMessages((current) => [...current, res.data]);
      setText("");
      fetchChannels();
    } catch (err) {
      message.error(err.message || "Không gửi được tin nhắn");
    } finally {
      setSending(false);
    }
  };

  const deleteMessage = async (messageId) => {
    try {
      await api.chat.deleteMessage(messageId);
      setMessages((current) =>
        current.filter((item) => item.message_id !== messageId)
      );
      message.success("Đã gỡ tin nhắn");
    } catch (err) {
      message.error(err.message || "Không gỡ được tin nhắn");
    }
  };

  const reportMessage = async () => {
    if (!reportingMessage) return;
    try {
      await api.chat.reportMessage(reportingMessage.message_id, reportReason);
      message.success("Đã báo cáo tin nhắn");
      setReportingMessage(null);
      setReportReason("");
    } catch (err) {
      message.error(err.message || "Không báo cáo được tin nhắn");
    }
  };

  const createChannel = async () => {
    try {
      await api.chat.createChannel(newChannel);
      message.success("Đã tạo kênh chat");
      setCreatingChannel(false);
      setNewChannel({ name: "", type: "general" });
      fetchChannels();
    } catch (err) {
      message.error(err.message || "Không tạo được kênh");
    }
  };

  const fetchReports = async () => {
    if (!allowModeration) return;
    try {
      const res = await api.chat.getReports({ status: "pending", limit: 100 });
      setReports(res.data || []);
    } catch {
      // Không chặn chat nếu báo cáo lỗi.
    }
  };

  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowModeration]);

  const renderMessage = (item) => {
    const isMe = Number(item.sender_id) === Number(currentUser?.user_id);
    const isManager = item.sender_type === "manager";

    return (
      <div
        key={item.message_id}
        style={{
          display: "flex",
          justifyContent: isMe ? "flex-end" : "flex-start",
          gap: 8,
          marginBottom: 14,
        }}
      >
        {!isMe && <Avatar icon={<UserOutlined />} />}

        <div
          style={{
            maxWidth: "72%",
            background: isMe ? "#e6f4ff" : "#f5f5f5",
            border: isManager && !isMe ? "1px solid #ffd6d6" : "1px solid #eee",
            borderRadius: 8,
            padding: 12,
          }}
        >
          <Space size={6} wrap>
            <Text strong>{item.sender_name}</Text>
            <Tag color={isManager ? "red" : "blue"}>{getSenderLabel(item.sender_type)}</Tag>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {formatDate(item.sent_at)}
            </Text>
          </Space>

          <div style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>
            {item.content}
          </div>

          {allowModeration && !isMe && (
            <Button
              danger
              type="link"
              size="small"
              icon={<DeleteOutlined />}
              style={{ padding: 0, marginTop: 6 }}
              onClick={() => deleteMessage(item.message_id)}
            >
              Gỡ tin nhắn
            </Button>
          )}

          {!allowModeration && !isMe && (
            <Button
              danger
              type="link"
              size="small"
              style={{ padding: 0, marginTop: 6 }}
              onClick={() => setReportingMessage(item)}
            >
              Báo cáo
            </Button>
          )}
        </div>

        {isMe && (
          <Avatar style={{ background: MAIN_RED }} icon={<UserOutlined />} />
        )}
      </div>
    );
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0 }}>
            {title}
          </Title>
          <Text type="secondary">
            Kênh trao đổi chung giữa sinh viên và ban quản lý ký túc xá.
          </Text>
        </div>

        <Space>
          {allowModeration && (
            <Button type="primary" danger onClick={() => setCreatingChannel(true)}>
              Tạo kênh
            </Button>
          )}
          <Button icon={<ReloadOutlined />} onClick={fetchChannels}>
            Làm mới
          </Button>
        </Space>
      </div>

      {allowModeration && (
        <Tabs
          items={[
            {
              key: "reports",
              label: `Báo cáo chờ xử lý (${reports.length})`,
              children: reports.length === 0 ? (
                <Empty description="Không có báo cáo tin nhắn." />
              ) : (
                <List
                  bordered
                  dataSource={reports}
                  renderItem={(report) => (
                    <List.Item
                      actions={[
                        <Button
                          key="delete"
                          danger
                          size="small"
                          onClick={async () => {
                            await api.chat.deleteMessage(report.message_id);
                            await api.chat.resolveReport(report.mreport_id);
                            message.success("Đã gỡ tin nhắn và xử lý báo cáo");
                            fetchReports();
                            if (selectedChannel) fetchMessages(selectedChannel.channel_id, true);
                          }}
                        >
                          Gỡ tin
                        </Button>,
                        <Button
                          key="resolve"
                          size="small"
                          onClick={async () => {
                            await api.chat.resolveReport(report.mreport_id);
                            message.success("Đã đánh dấu đã xử lý");
                            fetchReports();
                          }}
                        >
                          Bỏ qua
                        </Button>,
                      ]}
                    >
                      <List.Item.Meta
                        title={`${report.channel_name} - ${report.sender_name}`}
                        description={
                          <>
                            <div>{report.content}</div>
                            <Text type="secondary">Lý do: {report.reason || "-"}</Text>
                          </>
                        }
                      />
                    </List.Item>
                  )}
                />
              ),
            },
          ]}
        />
      )}

      <div
        style={{
          display: "flex",
          gap: 16,
          height: "calc(100vh - 210px)",
          minHeight: 540,
        }}
      >
        <div
          style={{
            width: 310,
            border: "1px solid #f0f0f0",
            borderRadius: 8,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ padding: 16, borderBottom: "1px solid #f0f0f0" }}>
            <Text strong>Danh sách kênh</Text>
          </div>

          {loadingChannels ? (
            <div style={{ textAlign: "center", padding: 32 }}>
              <Spin />
            </div>
          ) : (
            <List
              dataSource={channels}
              locale={{ emptyText: "Chưa có kênh chat" }}
              renderItem={(channel) => {
                const active = selectedChannel?.channel_id === channel.channel_id;
                return (
                  <List.Item
                    onClick={() => setSelectedChannel(channel)}
                    style={{
                      cursor: "pointer",
                      padding: 14,
                      background: active ? "#fff1f0" : "#fff",
                      borderLeft: active
                        ? `4px solid ${MAIN_RED}`
                        : "4px solid transparent",
                    }}
                  >
                    <List.Item.Meta
                      avatar={
                        <Avatar
                          style={{ background: active ? MAIN_RED : "#8c8c8c" }}
                          icon={<MessageOutlined />}
                        />
                      }
                      title={<Text strong>{channel.name}</Text>}
                      description={
                        <Space direction="vertical" size={2}>
                          <Text type="secondary" ellipsis style={{ maxWidth: 210 }}>
                            {channel.last_message || "Chưa có tin nhắn"}
                          </Text>
                          <Space size={6}>
                            <TeamOutlined />
                            <Text type="secondary">
                              {channel.member_count || 0} thành viên
                            </Text>
                          </Space>
                        </Space>
                      }
                    />
                  </List.Item>
                );
              }}
            />
          )}
        </div>

        <div
          style={{
            flex: 1,
            border: "1px solid #f0f0f0",
            borderRadius: 8,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
          }}
        >
          {selectedChannel ? (
            <>
              <div
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid #f0f0f0",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <Text strong>{selectedChannel.name}</Text>
                  <div>
                    <Text type="secondary">
                      {selectedChannel.member_count || 0} thành viên
                    </Text>
                  </div>
                </div>
                <Space>
                  {allowModeration && selectedChannel.name !== "Kênh chung KTX" && (
                    <Button
                      danger
                      size="small"
                      onClick={async () => {
                        await api.chat.deleteChannel(selectedChannel.channel_id);
                        message.success("Đã xóa kênh");
                        setSelectedChannel(null);
                        fetchChannels();
                      }}
                    >
                      Xóa kênh
                    </Button>
                  )}
                  <Button
                    size="small"
                    icon={<ReloadOutlined />}
                    onClick={() => fetchMessages(selectedChannel.channel_id)}
                  />
                </Space>
              </div>

              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: 16,
                  background: "#fff",
                }}
              >
                {loadingMessages ? (
                  <div style={{ textAlign: "center", padding: 48 }}>
                    <Spin />
                  </div>
                ) : messages.length === 0 ? (
                  <Empty description="Chưa có tin nhắn trong kênh này." />
                ) : (
                  messages.map(renderMessage)
                )}
                <div ref={messagesEndRef} />
              </div>

              <div
                style={{
                  padding: 12,
                  borderTop: "1px solid #f0f0f0",
                  display: "flex",
                  gap: 8,
                }}
              >
                <Input.TextArea
                  value={text}
                  autoSize={{ minRows: 1, maxRows: 4 }}
                  placeholder="Nhập tin nhắn..."
                  onChange={(event) => setText(event.target.value)}
                  onPressEnter={(event) => {
                    if (!event.shiftKey) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <Button
                  type="primary"
                  danger
                  icon={<SendOutlined />}
                  loading={sending}
                  disabled={!text.trim()}
                  onClick={sendMessage}
                >
                  Gửi
                </Button>
              </div>
            </>
          ) : (
            <Empty
              description="Chọn một kênh chat để bắt đầu trao đổi."
              style={{ marginTop: 120 }}
            />
          )}
        </div>
      </div>

      <Modal
        title="Báo cáo tin nhắn"
        open={!!reportingMessage}
        onCancel={() => setReportingMessage(null)}
        onOk={reportMessage}
        okButtonProps={{ danger: true }}
      >
        <p>{reportingMessage?.content}</p>
        <Input.TextArea
          rows={3}
          placeholder="Nhập lý do báo cáo..."
          value={reportReason}
          onChange={(event) => setReportReason(event.target.value)}
        />
      </Modal>

      <Modal
        title="Tạo kênh chat"
        open={creatingChannel}
        onCancel={() => setCreatingChannel(false)}
        onOk={createChannel}
        okText="Tạo"
      >
        <p>Tên kênh</p>
        <Input
          value={newChannel.name}
          onChange={(event) => setNewChannel((current) => ({ ...current, name: event.target.value }))}
        />
        <p style={{ marginTop: 12 }}>Loại kênh</p>
        <Select
          value={newChannel.type}
          style={{ width: "100%" }}
          onChange={(value) => setNewChannel((current) => ({ ...current, type: value }))}
        >
          <Select.Option value="general">Chung</Select.Option>
          <Select.Option value="floor">Tầng</Select.Option>
          <Select.Option value="room">Phòng</Select.Option>
        </Select>
      </Modal>
    </div>
  );
}
