import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeftOutlined,
  FileTextOutlined,
  OrderedListOutlined,
  CommentOutlined,
  PieChartOutlined,
  ShareAltOutlined,
  DownloadOutlined,
  CloudSyncOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  SearchOutlined,
  SoundOutlined,
  ThunderboltOutlined,
  PauseCircleFilled,
  PlayCircleFilled,
  StepForwardOutlined,
  StepBackwardOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Typography,
  Space,
  Tag,
  Avatar,
  Tabs,
  Divider,
  Progress,
  Badge,
  Input,
  Tooltip,
  Slider,
  Skeleton,
  message,
} from "antd";
import dayjs from "dayjs";
import { fetchMeetingDetailAPI } from "../../api/meeting";
import { fetchMeetingTranscriptAPI } from "../../api/transcript";
import { fetchMeetingAnalysisAPI } from "../../api/ai";
import { getMembersAPI } from "../../api/member";
import "./Meetings.css";

const { Title, Text, Paragraph } = Typography;

const MeetingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("1");
  const audioRef = useRef(null);

  // Audio Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Dynamic States
  const [meeting, setMeeting] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [utterances, setUtterances] = useState([]);
  const [summary, setSummary] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [audioUrl, setAudioUrl] = useState(
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  );
  const [isLoading, setIsLoading] = useState(true);

  // Load meeting data on mount
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        setIsLoading(true);

        // 1. Fetch meeting detail and members list concurrently
        const [meetingRes, membersRes] = await Promise.all([
          fetchMeetingDetailAPI(id),
          getMembersAPI().catch(() => ({ data: [] })),
        ]);

        if (!isMounted) return;

        const membersList = membersRes.data || membersRes || [];

        // 2. Resolve meeting participant details (name, email, role)
        const resolvedParticipants = [];
        if (meetingRes && meetingRes.participants) {
          meetingRes.participants.forEach((p) => {
            const memberProfile = membersList.find(
              (m) => m.user_id === p.user_id || m.id === p.user_id,
            );
            resolvedParticipants.push({
              ...p,
              name:
                memberProfile?.name ||
                memberProfile?.email ||
                `User ${p.user_id.substring(0, 6)}`,
              role: memberProfile?.role || "Participant",
              email: memberProfile?.email || "",
            });
          });
        }

        setMeeting(meetingRes);
        setParticipants(resolvedParticipants);

        // 3. Load Audio URL if exists
        if (meetingRes && meetingRes.files && meetingRes.files.length > 0) {
          const file = meetingRes.files[0];
          if (file.file_url) {
            setAudioUrl(file.file_url);
          } else if (file.storage_path) {
            const supabaseUrl = "https://rririmbbzzrodpeehfcx.supabase.co";
            const publicAudioUrl = `${supabaseUrl}/storage/v1/object/public/${file.storage_bucket || "meeting-files"}/${file.storage_path}`;
            setAudioUrl(publicAudioUrl);
          }
        }

        // 4. Fetch transcript data
        try {
          const transcriptRes = await fetchMeetingTranscriptAPI(id);
          if (isMounted && transcriptRes && transcriptRes.transcript) {
            const sortedUtterances = [
              ...(transcriptRes.transcript.utterances || []),
            ].sort((a, b) => (a.start_time_ms || 0) - (b.start_time_ms || 0));
            setUtterances(sortedUtterances);
          }
        } catch (transError) {
          console.warn("No transcript found yet", transError);
        }

        // 5. Fetch AI analysis data
        try {
          const analysisRes = await fetchMeetingAnalysisAPI(id);
          if (isMounted && analysisRes && analysisRes.status === "done") {
            setSummary({
              summary_text:
                analysisRes.summary?.edited_summary ||
                analysisRes.summary?.summary_text ||
                "Chưa có bản tóm tắt.",
              key_decisions: analysisRes.summary?.key_decisions || [],
              topics_covered: analysisRes.summary?.topics_covered || [],
            });
            setTasks(
              (analysisRes.tasks || []).map((t) => {
                const assigneeProfile = resolvedParticipants.find(
                  (p) =>
                    p.user_id === t.resolved_user_id ||
                    p.id === t.resolved_user_id,
                );
                return {
                  id: t.id,
                  title: t.title,
                  assignee: assigneeProfile?.name || "Chưa phân công",
                  priority: t.priority?.toUpperCase() || "MEDIUM",
                  status: t.status || "pending",
                  deadline: t.deadline_date || "Chưa có hạn",
                };
              }),
            );
          }
        } catch (analysisError) {
          console.warn("No AI analysis found yet", analysisError);
        }
      } catch (error) {
        console.error("Error loading meeting details", error);
        message.error("Không thể tải chi tiết cuộc họp");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Compute dynamic speaker contributions from transcript
  const getSpeakerContributions = () => {
    if (utterances.length === 0) {
      return participants.map((p, idx) => {
        const colors = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];
        return {
          name: p.name,
          contribution: idx === 0 ? 50 : idx === 1 ? 30 : 20,
          color: colors[idx % colors.length],
        };
      });
    }

    const durationPerSpeaker = {};
    let totalDuration = 0;

    utterances.forEach((u) => {
      const dur = (u.end_time_ms || 0) - (u.start_time_ms || 0);
      const speakerId = u.resolved_user_id || u.speaker_label;
      if (dur > 0 && speakerId) {
        durationPerSpeaker[speakerId] =
          (durationPerSpeaker[speakerId] || 0) + dur;
        totalDuration += dur;
      }
    });

    if (totalDuration === 0) return [];

    const colors = [
      "#4F46E5",
      "#10B981",
      "#F59E0B",
      "#EF4444",
      "#8B5CF6",
      "#EC4899",
    ];
    return Object.keys(durationPerSpeaker)
      .map((speakerId, idx) => {
        const dur = durationPerSpeaker[speakerId];
        const contribution = Math.round((dur / totalDuration) * 100);

        let name = speakerId;
        const p = participants.find(
          (p) =>
            p.user_id === speakerId ||
            p.id === speakerId ||
            p.speaker_label === speakerId,
        );
        if (p) {
          name = p.name;
        } else if (
          typeof speakerId === "string" &&
          speakerId.startsWith("Speaker_")
        ) {
          name = speakerId.replace("Speaker_", "Giọng nói ");
        } else if (typeof speakerId === "string" && speakerId.startsWith("S")) {
          name = speakerId.replace("S", "Giọng nói ");
        }

        return {
          name,
          contribution,
          color: colors[idx % colors.length],
        };
      })
      .sort((a, b) => b.contribution - a.contribution);
  };

  const getSpeakerName = (resolvedUserId, speakerLabel) => {
    if (resolvedUserId) {
      const p = participants.find(
        (p) => p.user_id === resolvedUserId || p.id === resolvedUserId,
      );
      if (p) return p.name || p.email || `User ${p.user_id.substring(0, 6)}`;
    }
    if (speakerLabel) {
      return speakerLabel
        .replace("Speaker_", "Giọng nói ")
        .replace("S", "Giọng nói ");
    }
    return "Không rõ";
  };

  // Audio Handlers
  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    setDuration(audioRef.current.duration);
  };

  const handleSeek = (val) => {
    audioRef.current.currentTime = val;
    setCurrentTime(val);
  };

  const handlePlaySegment = (startTimeMs) => {
    const startTimeSeconds = startTimeMs / 1000;
    audioRef.current.currentTime = startTimeSeconds;
    audioRef.current.play();
    setIsPlaying(true);
  };

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} phút`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] pb-12">
        {/* Skeleton Header Section */}
        <div className="bg-white border-b border-slate-200 sticky top-0 z-30 px-8 py-5">
          <div className="max-w-7xl mx-auto flex justify-between items-center animate-pulse">
            <div className="flex items-center gap-4">
              <Button
                icon={<ArrowLeftOutlined />}
                disabled
                className="border-none bg-slate-50 rounded-xl"
              />
              <div className="space-y-2">
                <Skeleton.Input active style={{ width: 300, height: 24 }} />
                <div className="flex gap-2">
                  <Skeleton.Input active style={{ width: 120, height: 16 }} />
                  <Skeleton.Input active style={{ width: 80, height: 16 }} />
                </div>
              </div>
            </div>
            <Space>
              <Skeleton.Button active shape="square" className="rounded-xl" />
              <Skeleton.Button active shape="square" className="rounded-xl" />
              <Skeleton.Button
                active
                shape="square"
                className="rounded-xl bg-indigo-50"
              />
            </Space>
          </div>
        </div>

        {/* Skeleton Body Container */}
        <div className="max-w-7xl mx-auto p-8">
          <div className="flex gap-8 border-b border-slate-200 mb-8 pb-3">
            <Skeleton.Button active style={{ width: 120, height: 32 }} />
            <Skeleton.Button active style={{ width: 120, height: 32 }} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Content Skeleton */}
            <div className="lg:col-span-8 space-y-6">
              <Card
                className="rounded-[32px] border-none shadow-sm"
                title={
                  <Space>
                    <ThunderboltOutlined className="text-indigo-200" />{" "}
                    Executive Summary
                  </Space>
                }
              >
                <Skeleton active paragraph={{ rows: 4 }} title={false} />
                <Divider />
                <Skeleton active paragraph={{ rows: 3 }} title={true} />
              </Card>

              <Card
                className="rounded-[32px] border-none shadow-sm"
                title="Topics Covered"
              >
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton.Button
                      key={i}
                      active
                      size="small"
                      style={{ width: 80, borderRadius: 8 }}
                    />
                  ))}
                </div>
              </Card>
            </div>

            {/* Right Content Skeleton */}
            <div className="lg:col-span-4 space-y-6">
              <Card
                className="rounded-[32px] border-none shadow-sm"
                title={
                  <Space>
                    <OrderedListOutlined className="text-indigo-200" /> Action
                    Items
                  </Space>
                }
              >
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3"
                    >
                      <div className="flex justify-between">
                        <Skeleton.Input
                          active
                          style={{ width: 50, height: 16 }}
                        />
                        <Skeleton.Input
                          active
                          style={{ width: 70, height: 14 }}
                        />
                      </div>
                      <Skeleton active paragraph={{ rows: 1 }} title={true} />
                    </div>
                  ))}
                </div>
              </Card>

              <Card
                className="rounded-[32px] border-none shadow-sm"
                title="Speaker Contribution"
              >
                <div className="space-y-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i}>
                      <div className="flex justify-between mb-2">
                        <Skeleton.Input
                          active
                          style={{ width: 80, height: 14 }}
                        />
                        <Skeleton.Input
                          active
                          style={{ width: 30, height: 14 }}
                        />
                      </div>
                      <Skeleton.Button
                        active
                        block
                        style={{ height: 8, borderRadius: 4 }}
                      />
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Header Section */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 px-8 py-5">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate("/meetings")}
              className="border-none bg-slate-50 hover:bg-slate-100 rounded-xl"
            />
            <div>
              <Title
                level={3}
                style={{ margin: 0, fontWeight: 800, letterSpacing: "-0.5px" }}
              >
                {meeting?.title || "Không rõ tiêu đề"}
              </Title>
              <Space className="text-slate-400 text-xs font-semibold uppercase tracking-wider mt-1">
                <ClockCircleOutlined />{" "}
                {meeting?.scheduled_at
                  ? dayjs(meeting.scheduled_at).format("DD/MM/YYYY • HH:mm")
                  : "Chưa lập lịch"}
                <Divider type="vertical" />
                <span>{formatDuration(meeting?.duration_seconds || 0)}</span>
                <Divider type="vertical" />
                <Tag
                  color={
                    meeting?.status === "completed" ||
                    meeting?.status === "COMPLETED"
                      ? "success"
                      : "processing"
                  }
                  className="rounded-full border-none px-3 font-bold text-[10px] uppercase"
                >
                  {meeting?.status || "PENDING"}
                </Tag>
              </Space>
            </div>
          </div>
          <Space>
            <Tooltip title="Chia sẻ">
              <Button
                icon={<ShareAltOutlined />}
                className="rounded-xl border-slate-200"
              />
            </Tooltip>
            <Button
              icon={<DownloadOutlined />}
              className="rounded-xl border-slate-200"
            >
              Xuất báo cáo
            </Button>
            <Button
              type="primary"
              icon={<CloudSyncOutlined />}
              className="bg-indigo-600 border-none rounded-xl font-bold"
            >
              Sync
            </Button>
          </Space>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          className="meeting-detail-tabs mb-8"
          items={[
            {
              key: "1",
              label: (
                <span className="flex items-center gap-2 px-4 py-2">
                  <PieChartOutlined /> AI Analysis
                </span>
              ),
              children: (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Content */}
                  <div className="lg:col-span-8 space-y-6">
                    <Card
                      className="rounded-[32px] border-none shadow-sm"
                      title={
                        <Space>
                          <ThunderboltOutlined className="text-indigo-600" />{" "}
                          Executive Summary
                        </Space>
                      }
                    >
                      <Paragraph className="text-base text-slate-600 leading-relaxed italic">
                        "
                        {summary?.summary_text ||
                          "Chưa có bản tóm tắt phân tích AI của cuộc họp này."}
                        "
                      </Paragraph>

                      <Divider />

                      <Title level={5} className="mb-4">
                        Key Decisions
                      </Title>
                      <div className="space-y-3">
                        {summary?.key_decisions &&
                        summary.key_decisions.length > 0 ? (
                          summary.key_decisions.map((decision, i) => (
                            <div key={i} className="flex gap-3 items-start">
                              <CheckCircleFilled className="text-emerald-500 mt-1" />
                              <Text className="text-slate-600">{decision}</Text>
                            </div>
                          ))
                        ) : (
                          <Text
                            type="secondary"
                            className="italic text-slate-400"
                          >
                            Chưa có quyết định quan trọng nào được ghi nhận.
                          </Text>
                        )}
                      </div>
                    </Card>

                    <Card
                      className="rounded-[32px] border-none shadow-sm"
                      title="Topics Covered"
                    >
                      <Space wrap>
                        {summary?.topics_covered &&
                        summary.topics_covered.length > 0 ? (
                          summary.topics_covered.map((topic) => (
                            <Tag
                              key={topic}
                              className="rounded-lg px-4 py-1 bg-slate-50 border-slate-100 text-slate-500 font-medium"
                            >
                              #{topic}
                            </Tag>
                          ))
                        ) : (
                          <Text
                            type="secondary"
                            className="italic text-slate-400"
                          >
                            Chưa ghi nhận chủ đề thảo luận chính.
                          </Text>
                        )}
                      </Space>
                    </Card>
                  </div>

                  {/* Right Content */}
                  <div className="lg:col-span-4 space-y-6">
                    <Card
                      className="rounded-[32px] border-none shadow-sm"
                      title={
                        <Space>
                          <OrderedListOutlined /> Action Items
                        </Space>
                      }
                    >
                      <div className="space-y-4">
                        {tasks && tasks.length > 0 ? (
                          tasks.map((task) => (
                            <div
                              key={task.id}
                              className="p-4 bg-slate-50 rounded-2xl border border-slate-100"
                            >
                              <div className="flex justify-between mb-1">
                                <Tag
                                  color={
                                    task.priority === "HIGH" ? "red" : "blue"
                                  }
                                  className="text-[9px] font-bold border-none rounded-full"
                                >
                                  {task.priority}
                                </Tag>
                                <Text className="text-[10px] text-slate-400">
                                  {task.deadline}
                                </Text>
                              </div>
                              <div className="font-bold text-slate-800 mb-2">
                                {task.title}
                              </div>
                              <Space>
                                <Avatar
                                  size="small"
                                  className="bg-indigo-100 text-indigo-600 text-[10px]"
                                >
                                  {task.assignee ? task.assignee[0] : "?"}
                                </Avatar>
                                <Text className="text-[11px] text-slate-500">
                                  {task.assignee}
                                </Text>
                              </Space>
                            </div>
                          ))
                        ) : (
                          <Text
                            type="secondary"
                            className="italic text-slate-400"
                          >
                            Chưa phân công công việc nào.
                          </Text>
                        )}
                      </div>
                    </Card>

                    <Card
                      className="rounded-[32px] border-none shadow-sm"
                      title="Speaker Contribution"
                    >
                      <div className="space-y-6">
                        {getSpeakerContributions().length > 0 ? (
                          getSpeakerContributions().map((p) => (
                            <div key={p.name}>
                              <div className="flex justify-between text-xs mb-2">
                                <Text strong>{p.name}</Text>
                                <Text type="secondary">{p.contribution}%</Text>
                              </div>
                              <Progress
                                percent={p.contribution}
                                showInfo={false}
                                strokeColor={p.color}
                              />
                            </div>
                          ))
                        ) : (
                          <Text
                            type="secondary"
                            className="italic text-slate-400"
                          >
                            Chưa có dữ liệu đóng góp ý kiến.
                          </Text>
                        )}
                      </div>
                    </Card>
                  </div>
                </div>
              ),
            },
            {
              key: "2",
              label: (
                <span className="flex items-center gap-2 px-4 py-2">
                  <CommentOutlined /> Full Transcript
                </span>
              ),
              children: (
                <div className="max-w-4xl mx-auto">
                  <div className="flex justify-between items-center mb-4">
                    <Title level={5} style={{ margin: 0, fontWeight: 700 }}>
                      Full Audio
                    </Title>
                    <Button
                      icon={<SoundOutlined />}
                      size="middle"
                      className="rounded-xl border-primary-200 text-primary-600 font-bold"
                      onClick={() => handlePlaySegment(0)}
                    >
                      Listen All
                    </Button>
                  </div>

                  {/* Audio Bar UI Section */}
                  <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-6 flex items-center gap-6">
                    <Button
                      type="primary"
                      shape="circle"
                      size="large"
                      icon={
                        isPlaying ? <PauseCircleFilled /> : <PlayCircleFilled />
                      }
                      className="bg-primary-600 border-none flex-shrink-0"
                      onClick={togglePlay}
                    />
                    <div className="flex-1">
                      <Slider
                        min={0}
                        max={duration}
                        value={currentTime}
                        onChange={handleSeek}
                        tooltip={{ formatter: formatTime }}
                        className="custom-audio-slider"
                      />
                      <div className="flex justify-between -mt-2">
                        <Text className="text-[10px] text-neutral-400 font-bold">
                          {formatTime(currentTime)}
                        </Text>
                        <Text className="text-[10px] text-neutral-400 font-bold">
                          {formatTime(duration)}
                        </Text>
                      </div>
                    </div>
                    <Space className="flex-shrink-0">
                      <Button
                        icon={<StepBackwardOutlined />}
                        className="border-none bg-slate-50 rounded-lg"
                        onClick={() => handleSeek(currentTime - 10)}
                      />
                      <Button
                        icon={<StepForwardOutlined />}
                        className="border-none bg-slate-50 rounded-lg"
                        onClick={() => handleSeek(currentTime + 10)}
                      />
                    </Space>
                  </div>

                  <div className="mb-4">
                    <Title level={5} style={{ margin: 0, fontWeight: 700 }}>
                      Full Transcript
                    </Title>
                  </div>

                  <div className="bg-white p-8 rounded-[12px] border border-slate-100 shadow-sm">
                    <div className="space-y-2">
                      {utterances && utterances.length > 0 ? (
                        utterances.map((item, index) => {
                          const isCurrent =
                            currentTime >= (item.start_time_ms || 0) / 1000 &&
                            currentTime <
                              ((utterances[index + 1]?.start_time_ms || 0) /
                                1000 || duration);
                          const speakerName = getSpeakerName(
                            item.resolved_user_id,
                            item.speaker_label,
                          );
                          return (
                            <div
                              key={index}
                              className={`flex gap-4 p-4 transition-all duration-300 rounded-[12px] ${
                                isCurrent
                                  ? "bg-primary-50 ring-1 ring-primary-100"
                                  : "hover:bg-neutral-50"
                              }`}
                            >
                              {/* Left: Avatar */}
                              <div className="flex-shrink-0 pt-1">
                                <Avatar
                                  size={42}
                                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${speakerName}`}
                                  className="shadow-sm border-2 border-white ring-1 ring-neutral-100"
                                />
                              </div>

                              {/* Right: Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-center mb-1.5 px-1">
                                  <Space size={10}>
                                    <Text
                                      strong
                                      className="!text-primary-700 text-sm tracking-tight"
                                    >
                                      {speakerName}
                                    </Text>
                                    <Text className="text-[10px] text-neutral-400 flex items-center gap-1 opacity-80">
                                      <ClockCircleOutlined className="text-[9px]" />
                                      {formatTime(
                                        (item.start_time_ms || 0) / 1000,
                                      )}{" "}
                                      -{" "}
                                      {formatTime(
                                        (item.end_time_ms || 0) / 1000,
                                      )}
                                    </Text>
                                  </Space>
                                  <Button
                                    type="text"
                                    size="small"
                                    icon={<SoundOutlined />}
                                    className={`rounded-lg transition-colors ${
                                      isCurrent
                                        ? "!text-primary-600 bg-white shadow-sm ring-1 ring-primary-100"
                                        : "text-neutral-300 hover:text-primary-500 hover:bg-neutral-100"
                                    }`}
                                    onClick={() =>
                                      handlePlaySegment(item.start_time_ms || 0)
                                    }
                                  />
                                </div>

                                {/* Chat Bubble Box */}
                                <div
                                  className={`group relative p-5 rounded-tr-[16px] rounded-br-[16px] rounded-bl-[16px] rounded-tl-[4px] border transition-all duration-500 ${
                                    isCurrent
                                      ? "bg-white border-primary-100 shadow-lg shadow-primary-100/50 translate-x-1"
                                      : "border-primary-100 bg-white shadow-sm"
                                  }`}
                                >
                                  <Paragraph className="text-neutral-600 leading-relaxed mb-0 text-[14.5px] font-medium opacity-90">
                                    {item.text}
                                  </Paragraph>

                                  {isCurrent && (
                                    <div className="absolute -left-1 top-2 w-1 h-8 bg-primary-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-center py-12">
                          <Text
                            type="secondary"
                            className="italic text-slate-400 block mb-2"
                          >
                            Chưa có bản dịch thoại nào cho cuộc họp này.
                          </Text>
                          <Text
                            type="secondary"
                            className="text-xs text-slate-400"
                          >
                            Vui lòng kiểm tra tiến trình phân tích hoặc sơ đồ
                            giọng nói.
                          </Text>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Transcript Footer */}
                  <div className="mt-10 py-10 text-center">
                    <Text type="secondary" className="text-xs italic">
                      -- Kết thúc bản ghi âm --
                    </Text>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};

export default MeetingDetail;
