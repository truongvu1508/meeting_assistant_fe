import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  PlusOutlined,
  ArrowRightOutlined,
  RedoOutlined,
  SearchOutlined,
  DownloadOutlined,
  CalendarOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  WarningFilled,
} from "@ant-design/icons";
import {
  Button,
  Space,
  Typography,
  DatePicker,
  Table,
  Tag,
  Tooltip,
  Empty,
  Card,
  Input,
  Avatar,
  message,
} from "antd";
import dayjs from "dayjs";
import { fetchMeetingsAPI } from "../../api/meeting";
import { getMembersAPI } from "../../api/member";
import MemberAvatar from "../../components/MemberAvatar";

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;

// ── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ title, value, icon, color, suffix }) => (
  <Card
    size="small"
    style={{ borderRadius: 12, border: "1px solid #f0eef9", flex: 1 }}
    styles={{ body: { padding: "16px 20px" } }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: `${color}18`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 18,
          color,
        }}
      >
        {icon}
      </div>
      <div>
        <Text
          type="secondary"
          style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}
        >
          {title}
        </Text>
        <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <Title
            level={3}
            style={{ margin: 0, color: "#0b1c30", lineHeight: 1.2 }}
          >
            {value ?? "—"}
          </Title>
          {suffix && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {suffix}
            </Text>
          )}
        </div>
      </div>
    </div>
  </Card>
);

const MeetingsList = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [meetings, setMeetings] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter & Search states
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [dateRange, setDateRange] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const fetchMembers = async () => {
      if (user?.company_id) {
        try {
          const res = await getMembersAPI({ company_id: user.company_id });
          if (Array.isArray(res)) {
            setMembers(res);
          } else if (res && Array.isArray(res.items)) {
            setMembers(res.items);
          }
        } catch (error) {
          console.error("Failed to load members:", error);
        }
      }
    };
    fetchMembers();
  }, [user?.company_id]);

  useEffect(() => {
    const loadMeetings = async () => {
      if (user?.company_id) {
        try {
          setLoading(true);
          const res = await fetchMeetingsAPI(user.company_id);
          if (Array.isArray(res)) {
            setMeetings(res);
          }
        } catch (error) {
          console.error("Failed to fetch meetings:", error);
          message.error("Không thể tải danh sách cuộc họp.");
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    loadMeetings();
  }, [user?.company_id]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, activeTab, dateRange]);

  const handleTab = (tab) => {
    setActiveTab(tab);
  };

  // Status colors & translation
  const getStatusConfig = (status) => {
    const s = (status || "").toUpperCase();
    switch (s) {
      case "COMPLETED":
        return { tagColor: "success", text: "Hoàn thành" };
      case "PROCESSING":
      case "UPLOADED":
      case "TRANSCRIBING":
        return { tagColor: "processing", text: "Đang xử lý" };
      case "FAILED":
        return { tagColor: "error", text: "Thất bại" };
      default:
        return { tagColor: "default", text: "Draft" };
    }
  };

  // Filtered list
  const filteredMeetings = meetings.filter((meeting) => {
    // 1. Search text filter (title)
    if (search && !meeting.title.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }

    // 2. Tab filter
    if (activeTab === "completed" && meeting.status !== "completed") {
      return false;
    }
    if (
      activeTab === "processing" &&
      !["processing", "uploaded", "transcribing"].includes(meeting.status)
    ) {
      return false;
    }
    if (activeTab === "failed" && meeting.status !== "failed") {
      return false;
    }

    // 3. Date range filter
    if (dateRange && dateRange[0] && dateRange[1]) {
      const scheduledDate = dayjs(meeting.scheduled_at || meeting.created_at);
      const start = dateRange[0].startOf("day");
      const end = dateRange[1].endOf("day");
      if (scheduledDate.isBefore(start) || scheduledDate.isAfter(end)) {
        return false;
      }
    }

    return true;
  });

  // Stats calculation
  const totalCount = meetings.length;
  const completedCount = meetings.filter(
    (m) => m.status === "completed",
  ).length;
  const processingCount = meetings.filter((m) =>
    ["processing", "uploaded", "transcribing"].includes(m.status),
  ).length;
  const failedCount = meetings.filter((m) => m.status === "failed").length;

  const columns = [
    {
      title: "STT",
      key: "index",
      width: "5%",
      align: "center",
      render: (_, __, index) => (
        <span style={{ color: "#aaa7b8", fontWeight: "bold", fontSize: 13 }}>
          {(page - 1) * pageSize + index + 1}
        </span>
      ),
    },
    {
      title: "CUỘC HỌP",
      dataIndex: "title",
      key: "meeting",
      width: "25%",
      sorter: (a, b) => (a.title || "").localeCompare(b.title || ""),
      render: (text) => (
        <Text
          strong
          style={{ display: "block", color: "#0b1c30", fontSize: 14 }}
          className="group-hover:text-[#1f108e] transition-colors"
        >
          {text}
        </Text>
      ),
    },
    {
      title: "THỜI GIAN",
      key: "schedule",
      width: "20%",
      sorter: (a, b) => {
        const dateA = dayjs(a.scheduled_at || a.created_at);
        const dateB = dayjs(b.scheduled_at || b.created_at);
        return dateA.valueOf() - dateB.valueOf();
      },
      render: (_, record) => (
        <Text type="secondary" style={{ fontSize: 13, color: "#464553" }}>
          {record.scheduled_at
            ? dayjs(record.scheduled_at).format("dddd, DD/MM/YYYY • HH:mm")
            : dayjs(record.created_at).format("dddd, DD/MM/YYYY • HH:mm")}
        </Text>
      ),
    },
    {
      title: "TRẠNG THÁI",
      dataIndex: "status",
      key: "status",
      width: "15%",
      align: "center",
      sorter: (a, b) => (a.status || "").localeCompare(b.status || ""),
      render: (status) => {
        const config = getStatusConfig(status);
        return (
          <Tag
            color={config.tagColor}
            style={{ borderRadius: 20, fontWeight: 600, padding: "4px 12px" }}
          >
            {config.text}
          </Tag>
        );
      },
    },
    {
      title: "THÀNH VIÊN THAM GIA",
      dataIndex: "participants",
      key: "participants",
      width: "15%",
      align: "center",
      render: (participants) => {
        return (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Avatar.Group maxCount={3} size="medium">
              {(participants || []).map((p, i) => {
                const member = members.find(
                  (m) => m.id === p.user_id || m.account_id === p.user_id,
                );
                return (
                  <Tooltip
                    title={member ? member.full_name : `User: ${p.user_id}`}
                    key={i}
                  >
                    <MemberAvatar
                      fullName={member ? member.full_name : undefined}
                      userId={p.user_id}
                      size={32}
                    />
                  </Tooltip>
                );
              })}
            </Avatar.Group>
          </div>
        );
      },
    },
    {
      title: "HÀNH ĐỘNG",
      key: "actions",
      align: "center",
      width: "20%",
      render: (_, record) => (
        <Space size={4} onClick={(e) => e.stopPropagation()} style={{ width: '100%', justifyContent: 'center' }}>
          {record.status === "FAILED" ? (
            <Tooltip title="Thử lại">
              <Button
                type="text"
                size="small"
                icon={<RedoOutlined />}
                style={{ color: "#1f108e" }}
              />
            </Tooltip>
          ) : (
            <Tooltip title="Chi tiết cuộc họp">
              <Button
                type="text"
                size="small"
                icon={<ArrowRightOutlined />}
                style={{ color: "#1f108e" }}
                onClick={() => navigate(`/meetings/${record.id}`)}
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "24px", background: "#f8f7ff", minHeight: "100vh" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 24,
        }}
      >
        <div>
          <Title level={2} style={{ margin: 0, color: "#0b1c30" }}>
            Danh sách cuộc họp
          </Title>
          <Text type="secondary">
            Quản lý và xem lại thông tin chi tiết các cuộc họp của doanh nghiệp.
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={() => navigate("/meetings/new")}
          style={{
            background: "#1f108e",
            borderColor: "#1f108e",
            borderRadius: 10,
            fontWeight: 600,
            height: 44,
          }}
        >
          Tạo cuộc họp mới
        </Button>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
        <StatCard
          title="Tổng cuộc họp"
          value={totalCount}
          icon={<CalendarOutlined />}
          color="#1f108e"
        />
        <StatCard
          title="Đã hoàn thành"
          value={completedCount}
          icon={<CheckCircleFilled />}
          color="#16a34a"
        />
        <StatCard
          title="Đang xử lý"
          value={processingCount}
          icon={<ClockCircleOutlined />}
          color="#0052CC"
        />
        <StatCard
          title="Phân tích lỗi"
          value={failedCount}
          icon={<WarningFilled />}
          color="#d97706"
        />
      </div>

      {/* Table Card */}
      <Card
        style={{ borderRadius: 16, border: "1px solid #f0eef9" }}
        styles={{ body: { padding: 0 } }}
      >
        {/* Toolbar */}
        <div
          style={{
            padding: "16px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            borderBottom: "1px solid #f0eef9",
          }}
        >
          <Space wrap>
            <Input
              placeholder="Tìm kiếm cuộc họp..."
              prefix={<SearchOutlined style={{ color: "#aaa7b8" }} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
              style={{ width: 260, borderRadius: 8 }}
            />
            <RangePicker
              value={dateRange}
              onChange={setDateRange}
              placeholder={["Từ ngày", "Đến ngày"]}
              style={{ borderRadius: 8 }}
            />
          </Space>
          <Tooltip title="Xuất danh sách">
            <Button icon={<DownloadOutlined />} style={{ borderRadius: 8 }}>
              Xuất
            </Button>
          </Tooltip>
        </div>

        {/* Tabs */}
        <div style={{ padding: "12px 20px 0", display: "flex", gap: 8 }}>
          {[
            { key: "all", label: "Tất cả" },
            { key: "completed", label: "Đã hoàn thành" },
            { key: "processing", label: "Đang xử lý" },
            { key: "failed", label: "Lỗi" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => handleTab(key)}
              style={{
                padding: "6px 16px",
                borderRadius: 20,
                border: "none",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 500,
                background: activeTab === key ? "#1f108e" : "transparent",
                color: activeTab === key ? "white" : "#777584",
                transition: "all 0.2s",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={filteredMeetings}
          rowKey="id"
          loading={loading}
          style={{ padding: "8px 0" }}
          locale={{
            emptyText: <Empty description="Không tìm thấy cuộc họp nào" />,
          }}
          pagination={{
            current: page,
            pageSize,
            total: filteredMeetings.length,
            onChange: (p, ps) => {
              setPage(p);
              setPageSize(ps);
            },
            showSizeChanger: true,
            className: "meeting-pagination-custom py-6",
          }}
          onRow={(record) => ({
            onClick: () => navigate(`/meetings/${record.id}`),
            className: "cursor-pointer group",
          })}
        />
      </Card>
    </div>
  );
};

export default MeetingsList;
