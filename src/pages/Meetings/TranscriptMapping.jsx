import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  UserOutlined,
  SoundOutlined,
  BulbOutlined,
  InfoCircleOutlined,
  PauseCircleFilled,
  PlayCircleFilled,
  StepForwardOutlined,
  StepBackwardOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Typography,
  Avatar,
  Select,
  Progress,
  Tag,
  Space,
  Badge,
  Tooltip,
  Divider,
  Slider,
  message,
  Input,
  Skeleton,
} from "antd";
import MeetingSteps from "../../components/MeetingSteps";
import { fetchMeetingDetailAPI } from "../../api/meeting";
import { getMembersAPI } from "../../api/member";
import {
  fetchMeetingTranscriptAPI,
  resolveSpeakerAPI,
  confirmSpeakersAPI,
  updateUtteranceAPI,
} from "../../api/transcript";
import MemberAvatar from "../../components/MemberAvatar";
import "./Meetings.css";
import { getWordDiff } from "../../utils/diff";
import TranscriptMappingSkeleton from "../../components/TranscriptMappingSkeleton";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const TranscriptMapping = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const audioRef = useRef(null);

  const { user } = useSelector((state) => state.auth);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [participants, setParticipants] = useState([]);
  const [companyMembers, setCompanyMembers] = useState([]);
  const [transcriptData, setTranscriptData] = useState(null);
  const [utterances, setUtterances] = useState([]);
  const [mapping, setMapping] = useState({});
  const [confidence, setConfidence] = useState({});
  const [audioUrl, setAudioUrl] = useState(
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  );
  const [isTranscribing, setIsTranscribing] = useState(true);

  const [editingUtteranceId, setEditingUtteranceId] = useState(null);
  const [editingUtteranceText, setEditingUtteranceText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Load company members to map IDs to names
  useEffect(() => {
    const fetchCompanyMembers = async () => {
      const activeCompanyId = user?.company_id || user?.companyId;
      if (!activeCompanyId) return;
      try {
        const res = await getMembersAPI({
          company_id: activeCompanyId,
          page: 1,
          page_size: 100,
        });
        if (res && res.items) {
          setCompanyMembers(res.items);
        }
      } catch (error) {
        console.error("Failed to load company members:", error);
      }
    };
    fetchCompanyMembers();
  }, [user]);

  // Co che Polling moi 5 giay de kiem tra neu AI da hoan thanh
  useEffect(() => {
    let timerId;
    let isMounted = true;

    const checkTranscript = async () => {
      try {
        const meetingRes = await fetchMeetingDetailAPI(id);
        if (!isMounted) return;

        if (meetingRes && meetingRes.participants) {
          // Loc trung lap participants theo user_id de tranh bi loi key trong Select option
          const uniqueParticipants = [];
          const seenIds = new Set();
          meetingRes.participants.forEach((p) => {
            if (p.user_id && !seenIds.has(p.user_id)) {
              seenIds.add(p.user_id);
              uniqueParticipants.push(p);
            }
          });
          setParticipants(uniqueParticipants);
        }

        if (meetingRes && meetingRes.files && meetingRes.files.length > 0) {
          const file = meetingRes.files[0];
          const supabaseUrl = "https://rririmbbzzrodpeehfcx.supabase.co";
          const publicAudioUrl = `${supabaseUrl}/storage/v1/object/public/${file.storage_bucket}/${file.storage_path}`;
          setAudioUrl(publicAudioUrl);
        }

        // call transcript cuoc hop
        const transcriptRes = await fetchMeetingTranscriptAPI(id);
        if (!isMounted) return;

        // Neu ket qua transcript chua san sang thi se quang loi de khoi catch thuc hien polling tiep
        if (
          transcriptRes &&
          (transcriptRes.detail || !transcriptRes.transcript)
        ) {
          throw new Error(
            (transcriptRes.detail &&
              (transcriptRes.detail.message || transcriptRes.detail)) ||
              "Transcript not ready yet",
          );
        }

        // Khi da co du lieu transcript hop le tu server
        if (transcriptRes && transcriptRes.transcript) {
          setTranscriptData(transcriptRes.transcript);
          const sortedUtterances = [
            ...(transcriptRes.transcript.utterances || []),
          ].sort((a, b) => (a.start_time_ms || 0) - (b.start_time_ms || 0));
          setUtterances(sortedUtterances);

          const currentMapping = {};
          const currentConfidence = {};
          const labelCounts = {};

          sortedUtterances.forEach((u) => {
            const label = u.speaker_label;
            if (!label) return;

            // Cong don do tin cay (confidence) de tinh trung binh cho moi nguoi noi
            if (!currentConfidence[label]) {
              currentConfidence[label] = u.confidence
                ? Math.round(u.confidence * 100)
                : 85;
              labelCounts[label] = 1;
            } else if (u.confidence) {
              currentConfidence[label] += Math.round(u.confidence * 100);
              labelCounts[label] += 1;
            }

            // Neu phia backend da phan giai nguoi dung san thi cap nhat luon
            if (u.resolved_user_id) {
              currentMapping[label] = u.resolved_user_id;
            } else if (currentMapping[label] === undefined) {
              currentMapping[label] = null;
            }
          });

          // Tinh diem tin cay trung binh cua tung speaker
          Object.keys(currentConfidence).forEach((label) => {
            currentConfidence[label] = Math.round(
              currentConfidence[label] / labelCounts[label],
            );
          });

          setMapping(currentMapping);
          setConfidence(currentConfidence);

          // end Skeleton
          setIsTranscribing(false);
        }
      } catch (err) {
        console.log("Transcript not ready yet, polling in 5s...", err);
        // Neu transcript chua san sang, hen gio 5 giay sau goi lai
        if (isMounted) {
          setIsTranscribing(true);
          timerId = setTimeout(checkTranscript, 5000);
        }
      }
    };

    checkTranscript();

    // Cleanup function: huy timeout polling va danh dau unmounted khi roi trang
    return () => {
      isMounted = false;
      if (timerId) clearTimeout(timerId);
    };
  }, [id]);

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

  // tong thoi luong file audio
  const handleLoadedMetadata = () => {
    setDuration(audioRef.current.duration);
  };

  // tua am thanh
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

  // convert seconds thanh chuoi MM:SS
  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Anh xa giong noi phan tich duoc sang mot thanh vien cu the
  const handleMapSpeaker = async (speakerLabel, userId) => {
    setMapping({ ...mapping, [speakerLabel]: userId });

    const utterance = utterances.find((u) => u.speaker_label === speakerLabel);
    if (!utterance || !userId) return;

    try {
      await resolveSpeakerAPI(utterance.id, {
        resolved_user_id: userId,
        apply_to_all_same_label: true,
      });
      message.success(`Đã cập nhật nhãn cho ${speakerLabel}`);
    } catch (error) {
      console.error("Lỗi khi cập nhật người nói:", error);
      message.error("Lỗi cập nhật người nói");
    }
  };

  const handleStartEditUtterance = (item) => {
    setEditingUtteranceId(item.id);
    setEditingUtteranceText(item.text);
  };

  const handleCancelEditUtterance = () => {
    setEditingUtteranceId(null);
    setEditingUtteranceText("");
  };

  const handleSaveUtterance = async (utteranceId) => {
    if (!editingUtteranceText.trim()) {
      message.warning("Văn bản không được để trống!");
      return;
    }

    try {
      const updated = await updateUtteranceAPI(utteranceId, {
        text: editingUtteranceText,
      });
      setUtterances((prev) =>
        prev.map((u) =>
          u.id === utteranceId
            ? {
                ...u,
                text: updated.text,
                is_edited: true,
                original_text: updated.original_text || u.text,
              }
            : u,
        ),
      );
      message.success("Đã cập nhật câu thoại!");
      setEditingUtteranceId(null);
      setEditingUtteranceText("");
    } catch (error) {
      console.error("Lỗi khi cập nhật câu thoại:", error);
      message.error("Lỗi khi cập nhật câu thoại");
    }
  };

  const handleConfirmAndContinue = async () => {
    setIsSubmitting(true);
    try {
      // Xay dung danh sach (payload) cac cau phat ngon da duoc map voi user ID cu the
      const payload = utterances
        .filter((u) => u.speaker_label && mapping[u.speaker_label])
        .map((u) => ({
          id: u.id,
          resolved_user_id: mapping[u.speaker_label],
        }));

      await confirmSpeakersAPI(id, payload);
      message.success(
        "Xác nhận người nói thành công! AI đang tiến hành phân tích...",
      );
      navigate(`/meetings/${id}/review-ai`);
    } catch (error) {
      console.error("Lỗi khi xác nhận người nói:", error);
      message.error("Lỗi xác nhận người nói");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getSpeakerName = (speakerLabel) => {
    const userId = mapping[speakerLabel];
    if (!userId) return speakerLabel;
    const member = companyMembers.find(
      (m) => m.id === userId || m.account_id === userId,
    );
    return member ? member.full_name : `User ${userId.substring(0, 6)}`;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 mapping-page">
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40 px-8 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(-1)}
              className="border-none shadow-none bg-slate-50 hover:bg-slate-100"
            />
            <div>
              <Title level={4} style={{ margin: 0, fontWeight: 700 }}>
                Review Transcript & Speakers
              </Title>
              <Space className="text-slate-400 text-[10px] uppercase tracking-wider">
                <Badge status={isTranscribing ? "processing" : "success"} />
                <span className="mr-2">
                  {isTranscribing
                    ? "Đang phân tích & phân tách giọng..."
                    : "Hoàn tất phân tách giọng nói"}
                </span>
                {!isTranscribing && (
                  <>
                    <Divider type="vertical" />
                    <Space>
                      <ClockCircleOutlined />
                      <span>
                        Thời lượng:{" "}
                        <strong className="font-bold text-slate-700">
                          {formatTime(duration)}
                        </strong>
                      </span>
                    </Space>
                    <Divider type="vertical" />
                    <Space>
                      <UserOutlined />
                      <span>
                        Số người nói:{" "}
                        <strong className="font-bold text-slate-700">
                          {Object.keys(mapping).length}
                        </strong>
                      </span>
                    </Space>
                  </>
                )}
              </Space>
            </div>
          </div>

          <Space size="middle" className="hidden sm:flex">
            <Button
              type="primary"
              loading={isSubmitting}
              disabled={isTranscribing}
              icon={<ArrowRightOutlined />}
              className="!bg-primary border-none px-6 h-10 font-bold rounded-xl shadow-lg shadow-indigo-100 disabled:bg-slate-100"
              onClick={handleConfirmAndContinue}
            >
              Tiếp tục
            </Button>
          </Space>
        </div>
      </div>

      {/* Steps */}
      <div className="max-w-6xl mx-auto mb-12 mt-8">
        <MeetingSteps
          current={isTranscribing ? 1 : 2}
          loadingStep={isSubmitting ? 3 : isTranscribing ? 1 : null}
        />
      </div>

      {isTranscribing ? (
        <TranscriptMappingSkeleton />
      ) : (
        <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Full Transcript */}
          <div className="lg:col-span-8">
            <div className="flex justify-between items-center mb-4">
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>
                Full Audio
              </Title>
              <Button
                icon={<SoundOutlined />}
                size="middle"
                className="rounded-xl border-indigo-200 text-indigo-600 font-bold hover:!bg-indigo-50 hover:!text-primary"
                onClick={() => handlePlaySegment(0)}
              >
                Listen All
              </Button>
            </div>

            {/* Audio Bar UI Section */}
            <div className="mb-6 flex items-center gap-6">
              <Button
                type="primary"
                shape="circle"
                size="large"
                icon={isPlaying ? <PauseCircleFilled /> : <PlayCircleFilled />}
                className="!bg-primary border-none flex-shrink-0"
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
                  <Text className="text-[10px] text-slate-400 font-bold">
                    {formatTime(currentTime)}
                  </Text>
                  <Text className="text-[10px] text-slate-400 font-bold">
                    {formatTime(duration)}
                  </Text>
                </div>
              </div>
              <Space className="flex-shrink-0">
                <Button
                  icon={<StepBackwardOutlined />}
                  className="border-none bg-slate-50 hover:!bg-indigo-50 hover:!text-primary rounded-lg transition-colors"
                  onClick={() => handleSeek(currentTime - 10)}
                />
                <Button
                  icon={<StepForwardOutlined />}
                  className="border-none bg-slate-50 hover:!bg-indigo-50 hover:!text-primary rounded-lg transition-colors"
                  onClick={() => handleSeek(currentTime + 10)}
                />
              </Space>
            </div>

            <div className="mb-4">
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>
                Full Transcript
              </Title>
            </div>

            <div className="bg-white p-5 rounded-[12px] border border-slate-100 shadow-sm max-h-[600px] overflow-y-auto custom-scrollbar">
              <div className="space-y-2">
                {utterances.map((item, index) => {
                  const isCurrent =
                    currentTime >= (item.start_time_ms || 0) / 1000 &&
                    currentTime <
                      (utterances[index + 1]?.start_time_ms ||
                        item.end_time_ms ||
                        duration * 1000) /
                        1000;
                  return (
                    <div
                      key={item.id}
                      className={`flex gap-4 p-4 transition-all duration-300 rounded-[12px] ${
                        isCurrent
                          ? "bg-primary-50 ring-1 ring-primary-100"
                          : "hover:bg-neutral-50"
                      }`}
                    >
                      {/* Left: Avatar */}
                      <div className="flex-shrink-0 pt-1">
                        <MemberAvatar
                          fullName={getSpeakerName(item.speaker_label)}
                          userId={
                            mapping[item.speaker_label] || item.speaker_label
                          }
                          size={42}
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
                              {getSpeakerName(item.speaker_label)}
                            </Text>
                            <Text className="text-[10px] text-neutral-400 flex items-center gap-1 opacity-80">
                              <ClockCircleOutlined className="text-[9px]" />
                              {formatTime(
                                (item.start_time_ms || 0) / 1000,
                              )} - {formatTime((item.end_time_ms || 0) / 1000)}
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
                          {editingUtteranceId === item.id ? (
                            <div className="space-y-3">
                              <TextArea
                                rows={3}
                                value={editingUtteranceText}
                                onChange={(e) =>
                                  setEditingUtteranceText(e.target.value)
                                }
                                className="rounded-xl border-indigo-200 focus:border-indigo-500 font-medium text-[14.5px] leading-relaxed text-neutral-600 p-3"
                              />
                              <Space>
                                <Button
                                  type="primary"
                                  size="small"
                                  icon={<SaveOutlined />}
                                  onClick={() => handleSaveUtterance(item.id)}
                                  className="bg-indigo-600 hover:bg-indigo-700 border-none rounded-lg"
                                >
                                  Lưu
                                </Button>
                                <Button
                                  size="small"
                                  icon={<CloseOutlined />}
                                  onClick={handleCancelEditUtterance}
                                  className="rounded-lg"
                                >
                                  Hủy
                                </Button>
                              </Space>
                            </div>
                          ) : (
                            <div className="flex justify-between items-start gap-1">
                              <div className="flex-1">
                                <Paragraph className="text-neutral-600 leading-relaxed mb-0 text-[14.5px] font-medium opacity-90">
                                  {item.is_edited && item.original_text ? (
                                    <span className="inline-block">
                                      {getWordDiff(
                                        item.original_text,
                                        item.text,
                                      ).map((w, idx) => {
                                        if (w.type === "added") {
                                          return (
                                            <ins
                                              key={idx}
                                              className="text-emerald-600 bg-emerald-50 border border-emerald-100 px-1 rounded font-semibold no-underline inline-block mx-0.5"
                                            >
                                              {w.value}
                                            </ins>
                                          );
                                        }
                                        if (w.type === "removed") {
                                          return (
                                            <del
                                              key={idx}
                                              className="text-red-400 bg-red-50 border border-red-100 px-1 rounded line-through inline-block mx-0.5"
                                            >
                                              {w.value}
                                            </del>
                                          );
                                        }
                                        return (
                                          <span
                                            key={idx}
                                            className="text-slate-700 mx-0.5"
                                          >
                                            {w.value}
                                          </span>
                                        );
                                      })}
                                    </span>
                                  ) : (
                                    item.text
                                  )}
                                </Paragraph>
                                {item.is_edited && (
                                  <div className="flex justify-end mt-2">
                                    <div className="text-[10px] text-amber-600 font-bold flex items-center gap-1.5 bg-amber-50 border border-amber-100 rounded-lg px-2.5 py-0.5 w-fit uppercase tracking-wider">
                                      <span>Đã chỉnh sửa</span>
                                    </div>
                                  </div>
                                )}
                              </div>
                              <Tooltip title="Chỉnh sửa câu thoại này">
                                <Button
                                  type="text"
                                  size="small"
                                  icon={<EditOutlined />}
                                  className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg"
                                  onClick={() => handleStartEditUtterance(item)}
                                />
                              </Tooltip>
                            </div>
                          )}

                          {isCurrent && (
                            <div className="absolute -left-1 top-2 w-1 h-8 bg-primary-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Speaker Mapping */}
          <div className="lg:col-span-4">
            <div className="sticky top-28">
              <div className="mb-6">
                <Title level={5} style={{ margin: 0, fontWeight: 700 }}>
                  Gán nhãn giọng nói
                </Title>
                <Text type="secondary" className="text-xs font-medium">
                  Xác định danh tính người nói để tăng độ chính xác phân tích
                  của AI.
                </Text>
              </div>

              <div className="space-y-4">
                {Object.keys(confidence).map((sId) => {
                  const isIdentified = mapping[sId] !== null;
                  const confScore = confidence[sId];

                  return (
                    <div
                      key={sId}
                      className="rounded-[12px] border-1 border-slate-100 bg-white p-5 shadow-sm transition-all"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <Space>
                          <MemberAvatar
                            fullName={getSpeakerName(sId)}
                            userId={mapping[sId] || sId}
                            size={40}
                            style={{ borderRadius: "12px" }}
                          />
                          <div>
                            <Text strong className="text-slate-800">
                              {isIdentified
                                ? getSpeakerName(sId)
                                : `Giọng nói ${sId.replace("Speaker_", "").replace("S", "")}`}
                            </Text>
                            <div className="text-[10px] text-slate-400 font-bold uppercase">
                              Confidence: {confScore}%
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
                          className="w-full custom-select-premium"
                          value={mapping[sId]}
                          onChange={(val) => handleMapSpeaker(sId, val)}
                          allowClear
                        >
                          {companyMembers.map((m) => (
                            <Option key={m.id} value={m.id}>
                              <Space>
                                <MemberAvatar
                                  fullName={m.full_name}
                                  userId={m.id}
                                  size="small"
                                />
                                <div>
                                  <div className="text-sm font-bold">
                                    {m.full_name}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {m.role || "Participant"}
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
                          strokeColor={confScore > 80 ? "#10B981" : "#F59E0B"}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Footer */}
      {!isTranscribing && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div />
            <Button
              type="primary"
              size="large"
              loading={isSubmitting}
              icon={<ArrowRightOutlined />}
              className="!bg-primary border-none rounded-xl font-bold px-10 h-12 shadow-lg shadow-indigo-100 flex items-center gap-2"
              onClick={handleConfirmAndContinue}
            >
              Tiếp tục → Xem kết quả AI
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TranscriptMapping;
