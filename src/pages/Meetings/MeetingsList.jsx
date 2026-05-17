import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  PlusOutlined,
  FilterOutlined,
  ArrowRightOutlined,
  DeleteOutlined,
  EditOutlined,
  RedoOutlined,
  InfoCircleOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import {
  Button,
  Avatar,
  Space,
  Tabs,
  Typography,
  DatePicker,
  Table,
  Tag,
  Tooltip,
  Spin,
  Empty,
} from "antd";
import dayjs from "dayjs";
import { fetchMeetingsAPI } from "../../api/meeting";
import "./Meetings.css";
const { Text, Title } = Typography;
const { RangePicker } = DatePicker;

const MeetingsList = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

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
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    loadMeetings();
  }, [user?.company_id]);

  // set color cho tung status meeting
  const getStatusConfig = (status) => {
    const s = (status || "").toUpperCase();
    switch (s) {
      case "COMPLETED":
        return { color: "#10B981", bg: "#ECFDF5", text: "Completed" };
      case "PROCESSING":
      case "UPLOADED":
      case "TRANSCRIBING":
        return { color: "#3B82F6", bg: "#EFF6FF", text: "Processing" };
      case "FAILED":
        return { color: "#EF4444", bg: "#FEF2F2", text: "Failed" };
      default:
        return { color: "#64748B", bg: "#F8FAFC", text: "Draft" };
    }
  };

  const columns = [
    {
      title: "STT",
      key: "index",
      width: "5%",
      align: "center",
      render: (text, record, index) => (
        <span className="text-slate-400 font-bold text-xs">{index + 1}</span>
      ),
    },
    {
      title: "MEETING",
      dataIndex: "title",
      key: "meeting",
      width: "30%",
      render: (text, record) => (
        <div className="py-2">
          <div className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">
            {text}
          </div>
          <div className="text-xs text-slate-400 font-medium mt-1">
            {record.scheduled_at
              ? dayjs(record.scheduled_at).format("dddd, MMM D • hh:mm A")
              : dayjs(record.created_at).format("dddd, MMM D • hh:mm A")}
          </div>
        </div>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      align: "center",
      width: "15%",
      render: (status) => {
        const config = getStatusConfig(status);
        return (
          <div className="flex justify-center">
            <div
              className="px-4 py-1.5 rounded-full flex items-center gap-2 border-none"
              style={{ backgroundColor: config.bg }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: config.color }}
              />
              <span
                className="text-[11px] font-bold"
                style={{ color: config.color }}
              >
                {config.text}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      title: "PARTICIPANTS",
      dataIndex: "participants",
      key: "participants",
      align: "center",
      width: "15%",
      render: (participants) => (
        <div className="flex justify-center">
          <Avatar.Group maxCount={3} size="medium">
            {(participants || []).map((p, i) => (
              <Tooltip title={`User: ${p.user_id}`} key={i}>
                <Avatar
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${p.user_id}`}
                />
              </Tooltip>
            ))}
          </Avatar.Group>
        </div>
      ),
    },
    {
      title: "ACTIONS",
      key: "actions",
      align: "right",
      width: "10%",
      render: (_, record) => (
        <div
          className="flex justify-end gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {record.status === "FAILED" ? (
            <Button
              type="text"
              icon={<RedoOutlined />}
              className="text-slate-400 hover:text-indigo-600 font-bold text-xs"
            >
              Retry
            </Button>
          ) : (
            <Button
              type="text"
              icon={<ArrowRightOutlined className="text-indigo-600 text-xl" />}
              onClick={() => navigate(`/meetings/${record.id}`)}
            />
          )}
          <Button
            type="text"
            icon={
              <DeleteOutlined className="text-slate-200 hover:text-red-500 text-xl" />
            }
          />
        </div>
      ),
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen bg-[#F8FAFC]">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <Title
            level={1}
            style={{
              margin: 0,
              fontWeight: 900,
              color: "#1E293B",
              letterSpacing: "-1px",
            }}
          >
            Meeting History
          </Title>
          <Text className="text-slate-500 font-medium text-base">
            Manage and review your AI-enhanced session insights.
          </Text>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={() => navigate("/meetings/new")}
          className="bg-[#4F46E5] h-12 px-8 rounded-2xl flex items-center border-none shadow-lg shadow-indigo-200 font-bold hover:scale-105 transition-transform"
        >
          Create New Meeting
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-[24px] p-2 mb-8 shadow-sm border border-slate-100 flex items-center justify-between">
        <Tabs
          defaultActiveKey="all"
          className="meeting-list-tabs ml-4"
          items={[
            { key: "all", label: "All" },
            { key: "completed", label: "Completed" },
            { key: "processing", label: "Processing" },
            { key: "draft", label: "Draft" },
          ]}
        />
        <Space size="middle" className="pr-4">
          <RangePicker
            className="rounded-xl border-slate-100 bg-slate-50 h-10"
            placeholder={["Oct 12, 2023", "Oct 19, 2023"]}
          />
          <Button
            icon={<FilterOutlined />}
            className="rounded-xl border-slate-100 bg-slate-50 h-10 w-10 flex items-center justify-center"
          />
        </Space>
      </div>

      {/* Meeting Table */}
      <div className="meeting-table-container">
        <Table
          columns={columns}
          dataSource={meetings}
          rowKey="id"
          loading={loading}
          locale={{
            emptyText: loading ? (
              <Spin
                indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />}
              />
            ) : (
              <Empty description="No meetings found" />
            ),
          }}
          pagination={{
            position: ["bottomRight"],
            defaultPageSize: 10,
            showSizeChanger: false,
            className: "meeting-pagination-custom py-6",
            itemRender: (current, type, originalElement) => {
              if (type === "page") {
                return (
                  <div className="px-2 py-1 font-bold text-xs">{current}</div>
                );
              }
              return originalElement;
            },
          }}
          onRow={(record) => ({
            onClick: () => navigate(`/meetings/${record.id}`),
            className: "cursor-pointer group",
          })}
          className="custom-premium-table"
        />
      </div>

      {/* Pagination Summary */}
      {!loading && meetings.length > 0 && (
        <div className="mt-4 px-4 text-slate-400 text-xs font-bold">
          Showing <span className="text-slate-800">{meetings.length}</span>{" "}
          meetings
        </div>
      )}
    </div>
  );
};

export default MeetingsList;
