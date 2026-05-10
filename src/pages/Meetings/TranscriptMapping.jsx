import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  UserOutlined,
  SoundOutlined,
  BulbOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Steps,
  Typography,
  Avatar,
  Select,
  Progress,
  Tag,
  Space,
  Badge,
  Tooltip,
  Divider,
} from "antd";
import "./Meetings.css";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const TranscriptMapping = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  // Mock participants from the meeting info
  const participants = [
    { id: "1", name: "Nguyễn Trường Vũ", role: "Project Manager" },
    { id: "2", name: "Trần Minh Tâm", role: "UX Designer" },
    { id: "3", name: "Lê Hoàng Nam", role: "Fullstack Dev" },
  ];

  // Mock Transcript data
  const [transcript] = useState([
    {
      id: 1,
      speakerId: "S0",
      time: "00:05",
      text: "Chào mọi người, hôm nay chúng ta sẽ thảo luận về lộ trình migrate hệ thống sang kiến trúc Microservices trên AWS. Vũ, anh có thể bắt đầu với phần Auth-Service không?",
    },
    {
      id: 2,
      speakerId: "S1",
      time: "00:42",
      text: "Về Auth-Service, tôi đề xuất sử dụng Amazon Cognito kết hợp với OAuth2 và MFA để đảm bảo bảo mật tối đa. Chúng ta cần tách database người dùng ra khỏi monolithic DB hiện tại.",
    },
    {
      id: 3,
      speakerId: "S2",
      time: "01:15",
      text: "Nhưng nếu tách database, làm thế nào để đồng bộ dữ liệu giữa các service? Tôi lo ngại về tính nhất quán dữ liệu (Data Consistency).",
    },
    {
      id: 4,
      speakerId: "S1",
      time: "02:05",
      text: "Chúng ta sẽ áp dụng kiến trúc Event-Driven. Khi có thay đổi ở Auth-Service, nó sẽ bắn một message qua RabbitMQ để các service khác cập nhật theo.",
    },
    {
      id: 5,
      speakerId: "S0",
      time: "02:45",
      text: "Đồng ý. Tâm, anh xem xét việc thiết lập CI/CD cho phần này nhé. Chúng ta cần automation hoàn toàn để tránh rủi ro khi deploy thủ công.",
    },
    {
      id: 6,
      speakerId: "S2",
      time: "03:20",
      text: "Tôi sẽ xử lý phần Jenkins Pipeline. Ngoài ra, tôi nghĩ chúng ta cần thêm Prometheus để monitor độ trễ của message trong queue.",
    },
  ]);

  // Speaker Mapping State
  const [mapping, setMapping] = useState({
    S0: "1",
    S1: null,
    S2: null,
  });

  const [confidence] = useState({
    S0: 98,
    S1: 85,
    S2: 92,
  });

  const handleMapSpeaker = (speakerId, userId) => {
    setMapping({ ...mapping, [speakerId]: userId });
  };

  const getSpeakerName = (speakerId) => {
    const userId = mapping[speakerId];
    if (!userId)
      return speakerId === "S0"
        ? "Speaker 0"
        : speakerId === "S1"
          ? "Speaker 1"
          : "Speaker 2";
    const user = participants.find((p) => p.id === userId);
    return user ? user.name : speakerId;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 mapping-page">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20 px-8 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(-1)}
              className="border-none shadow-none bg-slate-50 hover:bg-slate-100"
            />
            <div>
              <Title level={4} style={{ margin: 0, fontWeight: 800 }}>
                Review Transcript & Speakers
              </Title>
              <Space className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                <Badge status="processing" />
                <span className="mr-2">Diarization Complete</span>
                <Divider type="vertical" />
                <Space>
                  <ClockCircleOutlined /> 24:12 Duration
                </Space>
                <Divider type="vertical" />
                <Space>
                  <UserOutlined /> 3 Speakers identified
                </Space>
              </Space>
            </div>
          </div>

          <Space size="middle" className="hidden sm:flex">
            <Button className="rounded-xl border-slate-200 font-medium">
              Lưu bản nháp
            </Button>
            <Button
              type="primary"
              icon={<ArrowRightOutlined />}
              className="bg-indigo-600 hover:bg-indigo-700 border-none px-6 h-10 font-bold rounded-xl shadow-lg shadow-indigo-100"
              onClick={() => navigate(`/meetings/${id}/review-ai`)}
            >
              Tiếp tục
            </Button>
          </Space>
        </div>
      </div>

      {/* Steps */}
      <div className="max-w-4xl mx-auto mb-12 mt-8">
        <Steps
          current={2}
          items={[
            { title: "Upload & Info", content: "Details" },
            { title: "AI Processing", content: "Analysis" },
            { title: "Speaker Mapping", content: "Identity" },
            { title: "Review AI", content: "Insights" },
          ]}
          className="custom-steps"
        />
      </div>

      <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Full Transcript */}
        <div className="lg:col-span-8">
          <div className="flex justify-between items-center mb-6">
            <Title level={5} style={{ margin: 0 }}>
              Full Transcript
            </Title>
            <Button icon={<SoundOutlined />} size="small">
              Listen All
            </Button>
          </div>

          <div className="space-y-4">
            {transcript.map((item) => (
              <div
                key={item.id}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <Space size="middle">
                    <Avatar
                      style={{
                        backgroundColor: mapping[item.speakerId]
                          ? "#4F46E5"
                          : "#E2E8F0",
                      }}
                      icon={<UserOutlined />}
                    />
                    <div>
                      <Text strong className="text-indigo-600">
                        {getSpeakerName(item.speakerId)}
                      </Text>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {item.time}
                      </div>
                    </div>
                  </Space>
                  <Button
                    type="text"
                    icon={<SoundOutlined />}
                    className="text-slate-300 hover:text-indigo-500"
                  />
                </div>
                <Paragraph className="text-slate-600 leading-relaxed mb-0">
                  {item.text}
                </Paragraph>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Speaker Mapping */}
        <div className="lg:col-span-4">
          <div className="sticky top-28">
            <div className="mb-6">
              <Title level={5} style={{ margin: 0 }}>
                Speaker Mapping
              </Title>
              <Text type="secondary" className="text-xs">
                Identify participants to improve AI analysis accuracy.
              </Text>
            </div>

            <div className="space-y-4">
              {Object.keys(confidence).map((sId, index) => {
                const isIdentified = mapping[sId] !== null;
                const confScore = confidence[sId];

                return (
                  <Card
                    key={sId}
                    className={`rounded-3xl border-2 transition-all ${isIdentified ? "border-emerald-100 bg-emerald-50/20" : "border-slate-100"}`}
                    styles={{ body: { padding: "20px" } }}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <Space>
                        <Avatar
                          shape="square"
                          size="large"
                          className="bg-slate-100 text-slate-400 font-bold"
                        >
                          {sId}
                        </Avatar>
                        <div>
                          <Text strong>
                            {isIdentified
                              ? "Speaker Identified"
                              : "Unidentified Speaker"}
                          </Text>
                          <div className="text-[10px] text-slate-400">
                            Total airtime: 12:40
                          </div>
                        </div>
                      </Space>
                      {isIdentified ? (
                        <Tag
                          color="success"
                          icon={<CheckCircleFilled />}
                          className="rounded-full border-none m-0"
                        >
                          XÁC NHẬN
                        </Tag>
                      ) : (
                        <Tag
                          color="orange"
                          className="rounded-full border-none m-0"
                        >
                          CẦN XÁC NHẬN
                        </Tag>
                      )}
                    </div>

                    <div className="mb-4">
                      <Text className="text-[11px] text-slate-400 uppercase font-bold block mb-2">
                        Đây là ai?
                      </Text>
                      <Select
                        placeholder="Chọn người tham gia..."
                        className="w-full custom-select"
                        value={mapping[sId]}
                        onChange={(val) => handleMapSpeaker(sId, val)}
                        allowClear
                      >
                        {participants.map((p) => (
                          <Option key={p.id} value={p.id}>
                            <Space>
                              <Avatar size="small" icon={<UserOutlined />} />
                              <div>
                                <div className="text-sm">{p.name}</div>
                                <div className="text-[10px] text-slate-400">
                                  {p.role}
                                </div>
                              </div>
                            </Space>
                          </Option>
                        ))}
                      </Select>
                    </div>

                    <div className="bg-white/50 p-3 rounded-2xl border border-slate-100">
                      <div className="flex justify-between items-center mb-1">
                        <Text className="text-[10px] text-slate-400 font-bold uppercase">
                          AI Confidence
                        </Text>
                        <Text className="text-[10px] font-bold text-slate-600">
                          {confScore}%
                        </Text>
                      </div>
                      <Progress
                        percent={confScore}
                        showInfo={false}
                        size="small"
                        strokeColor={
                          confScore > 80
                            ? "#10B981"
                            : confScore > 50
                              ? "#F59E0B"
                              : "#EF4444"
                        }
                      />
                    </div>
                  </Card>
                );
              })}
            </div>

            <Card
              className="mt-6 rounded-3xl bg-indigo-50"
              variant="borderless"
            >
              <Space align="start">
                <BulbOutlined className="text-indigo-600 mt-1" />
                <div>
                  <Text strong className="text-indigo-600 text-xs">
                    Mẹo AI
                  </Text>
                  <Paragraph className="text-[11px] text-indigo-400 mb-0">
                    Gán nhãn đúng cho Speaker sẽ giúp hệ thống học tập giọng nói
                    và tự động nhận diện chính xác cho các cuộc họp sau.
                  </Paragraph>
                </div>
              </Space>
            </Card>
          </div>
        </div>
      </div>

      {/* Sticky Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div />
          <Space>
            <Button
              size="large"
              className="rounded-xl border-slate-200 font-semibold px-8 h-12"
            >
              Lưu bản nháp
            </Button>
            <Button
              type="primary"
              size="large"
              icon={<ArrowRightOutlined />}
              className="bg-indigo-600 hover:bg-indigo-700 border-none rounded-xl font-bold px-10 h-12 shadow-lg shadow-indigo-100 flex items-center gap-2"
              onClick={() => navigate(`/meetings/${id}/review-ai`)}
            >
              Tiếp tục → Xem kết quả AI
            </Button>
          </Space>
        </div>
      </div>
    </div>
  );
};

export default TranscriptMapping;
