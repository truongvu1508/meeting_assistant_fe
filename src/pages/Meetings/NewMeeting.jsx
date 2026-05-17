import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getMembersAPI } from "../../api/member";
import { createMeetingAPI } from "../../api/meeting";
import {
  ArrowLeftOutlined,
  CloudUploadOutlined,
  CheckCircleFilled,
  PaperClipOutlined,
  CloseOutlined,
  ArrowRightOutlined,
  BulbOutlined,
  GlobalOutlined,
  LinkOutlined,
  TeamOutlined,
  BellOutlined,
  QuestionCircleOutlined,
  AppstoreOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import {
  Input,
  DatePicker,
  TimePicker,
  Select,
  Button,
  Progress,
  Upload,
  Avatar,
  Badge,
  Divider,
  Space,
  Typography,
  message,
} from "antd";
import dayjs from "dayjs";
import MeetingSteps from "../../components/MeetingSteps";
import "./Meetings.css";

const { Option } = Select;
const { Title, Paragraph, Text } = Typography;

const NewMeeting = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [fileList, setFileList] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const [participants, setParticipants] = useState([]);

  const [meetingData, setMeetingData] = useState({
    title: "",
    date: null,
    time: null,
    language_code: "vi", // Mac dinh la tieng Viet
    participant_user_ids: [],
    company_id: user?.company_id || "",
    trello_board_id: null,
    trello_board_name: "",
    trello_list_id: null,
  });

  // Tu dong dien company_id khi thong tin user trong Redux da tai xong
  useEffect(() => {
    if (user?.company_id) {
      setMeetingData((prev) => ({ ...prev, company_id: user.company_id }));
    }
  }, [user]);

  // call member api
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await getMembersAPI();
        if (Array.isArray(res)) {
          setParticipants(res);
        }
      } catch (error) {
        console.error("Failed to load members:", error);
      }
    };
    fetchMembers();
  }, []);

  const mockTrelloBoards = [
    { id: "b1", name: "Dự án Phát triển App" },
    { id: "b2", name: "Kế hoạch Marketing Q3" },
  ];

  const mockTrelloLists = {
    b1: [
      { id: "l1", name: "Cần làm" },
      { id: "l2", name: "Đang làm" },
    ],
    b2: [
      { id: "l3", name: "Ý tưởng" },
      { id: "l4", name: "Đã duyệt" },
    ],
  };

  const handleUpload = ({ file, onSuccess }) => {
    setTimeout(() => {
      onSuccess("ok");
    }, 0);
  };

  // chi cho phep chon 1 file
  const onFileChange = (info) => {
    setFileList(info.fileList.slice(-1));
  };

  // Xoa file da chon va reset cac trang thai upload
  const removeFile = () => {
    setFileList([]);
    setUploadProgress(0);
    setIsUploading(false);
  };

  // Xu ly gui thong tin va file cuoc hop len server
  const handleProceed = async () => {
    if (!fileList.length || !meetingData.title || !meetingData.company_id) {
      message.error("Vui lòng điền tiêu đề và chọn file cuộc họp!");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("title", meetingData.title);
    formData.append("company_id", meetingData.company_id);
    formData.append("language_code", meetingData.language_code);

    // convert mang ID member thanh chuoi JSON
    formData.append(
      "participant_user_ids",
      JSON.stringify(meetingData.participant_user_ids),
    );

    // Gop date va time lai thanh dinh dang ISO 8601 UTC
    if (meetingData.date && meetingData.time) {
      const dateStr = meetingData.date.format("YYYY-MM-DD");
      const timeStr = meetingData.time.format("HH:mm:ss");
      const scheduledAt = `${dateStr}T${timeStr}Z`;
      formData.append("scheduled_at", scheduledAt);
    }

    // Them cac truong lien ket Trello neu co
    if (meetingData.trello_board_id)
      formData.append("trello_board_id", meetingData.trello_board_id);
    if (meetingData.trello_board_name)
      formData.append("trello_board_name", meetingData.trello_board_name);
    if (meetingData.trello_list_id)
      formData.append("trello_list_id", meetingData.trello_list_id);

    formData.append("file", fileList[0].originFileObj);

    try {
      const res = await createMeetingAPI(formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );
          // Giu lai o muc 95% de cho phan hoi tu server, sau do moi set len 100% o khoi try
          setUploadProgress(percentCompleted > 95 ? 95 : percentCompleted);
        },
      });

      setUploadProgress(100);
      message.success("Tải lên cuộc họp thành công!");

      navigate(`/meetings/${res.id}/transcript`);
    } catch (error) {
      console.error("Upload failed", error);
      message.error("Có lỗi xảy ra khi tải lên!");
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-20">
      {/* Sticky Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20 px-8 py-4 mb-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(-1)}
              className="border-none bg-slate-50"
            />
            <div>
              <Title level={4} style={{ margin: 0, fontWeight: 800 }}>
                Tạo cuộc họp mới
              </Title>
              <Text type="secondary" className="text-xs">
                Bước 0: Tải lên và nhập thông tin cơ bản
              </Text>
            </div>
          </div>
          <Space>
            <Button
              type="primary"
              icon={<ArrowRightOutlined />}
              className="bg-indigo-600 border-none px-6"
              onClick={handleProceed}
              disabled={fileList.length === 0 || !meetingData.title}
            >
              Tiếp tục
            </Button>
          </Space>
        </div>
      </div>

      {/* Steps */}
      <div className="max-w-4xl mx-auto mb-12 mt-4 px-4">
        <MeetingSteps current={0} loadingStep={isUploading ? 1 : null} />
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <InfoCircleOutlined className="text-indigo-500" /> General
              Information
            </h2>

            <div className="space-y-5">
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">
                  Meeting Title
                </label>
                <Input
                  placeholder="e.g. Q3 Strategic Planning"
                  className="h-12 rounded-xl border-slate-200"
                  value={meetingData.title}
                  onChange={(e) =>
                    setMeetingData({ ...meetingData, title: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    Date
                  </label>
                  <DatePicker
                    className="w-full h-12 rounded-xl border-slate-200"
                    value={meetingData.date}
                    onChange={(val) =>
                      setMeetingData({ ...meetingData, date: val })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    Time
                  </label>
                  <TimePicker
                    className="w-full h-12 rounded-xl border-slate-200"
                    format="HH:mm"
                    value={meetingData.time}
                    onChange={(val) =>
                      setMeetingData({ ...meetingData, time: val })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">
                  Language
                </label>
                <Select
                  defaultValue="vi"
                  className="w-full h-12 custom-select"
                  onChange={(val) =>
                    setMeetingData({ ...meetingData, language_code: val })
                  }
                >
                  <Option value="vi">
                    <Space>
                      <GlobalOutlined /> Tiếng Việt
                    </Space>
                  </Option>
                  <Option value="en">
                    <Space>
                      <GlobalOutlined /> English
                    </Space>
                  </Option>
                </Select>
              </div>

              <Divider className="my-2" />

              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">
                  Participants
                </label>
                <Select
                  mode="multiple"
                  placeholder="Select members"
                  className="w-full custom-select-multi"
                  style={{ minHeight: "48px" }}
                  onChange={(ids) =>
                    setMeetingData({
                      ...meetingData,
                      participant_user_ids: ids,
                    })
                  }
                >
                  {participants.map((p) => (
                    <Option key={p.account_id} value={p.account_id}>
                      <Space>
                        <Avatar
                          size="small"
                          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${p.account_id}`}
                        />
                        {p.full_name || p.account_id}
                      </Space>
                    </Option>
                  ))}
                </Select>
              </div>
            </div>
          </div>

          {/* Trello Integration Card */}
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <LinkOutlined className="text-blue-500" /> Trello Integration
            </h2>
            <div className="space-y-4">
              <Select
                placeholder="Select Board"
                className="w-full h-11 custom-select"
                onChange={(val) => {
                  const board = mockTrelloBoards.find((b) => b.id === val);
                  setMeetingData({
                    ...meetingData,
                    trello_board_id: val,
                    trello_board_name: board ? board.name : "",
                    trello_list_id: null,
                  });
                }}
              >
                {mockTrelloBoards.map((b) => (
                  <Option key={b.id} value={b.id}>
                    {b.name}
                  </Option>
                ))}
              </Select>
              <Select
                placeholder="Select List"
                className="w-full h-11 custom-select"
                disabled={!meetingData.trello_board_id}
                value={meetingData.trello_list_id}
                onChange={(val) =>
                  setMeetingData({ ...meetingData, trello_list_id: val })
                }
              >
                {meetingData.trello_board_id &&
                  mockTrelloLists[meetingData.trello_board_id].map((l) => (
                    <Option key={l.id} value={l.id}>
                      {l.name}
                    </Option>
                  ))}
              </Select>
            </div>
          </div>
        </div>

        {/* Right Column: Upload Area */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl p-1 border-2 border-dashed border-slate-200 h-full min-h-[500px] flex flex-col items-center justify-center bg-slate-50/30">
            {!fileList.length ? (
              <div className="text-center p-12">
                <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                  <CloudUploadOutlined className="text-4xl text-indigo-500" />
                </div>
                <h3 className="text-2xl font-black text-slate-800 mb-3 tracking-tight">
                  Upload meeting recording
                </h3>
                <p className="text-slate-500 mb-10 max-w-sm mx-auto font-medium">
                  Supported formats:{" "}
                  <span className="text-indigo-600">
                    .mp4, .mp3, .webm, .wav
                  </span>
                  . <br />
                  Maximum file size:{" "}
                  <span className="text-red-500 font-bold">45MB</span> (Backend
                  limit).
                </p>
                <Upload
                  customRequest={handleUpload}
                  fileList={fileList}
                  onChange={onFileChange}
                  showUploadList={false}
                  accept=".mp4,.mp3,.webm,.wav"
                >
                  <Button
                    type="primary"
                    icon={<PaperClipOutlined />}
                    className="bg-[#1F108E] h-14 px-10 rounded-2xl border-none shadow-xl shadow-indigo-100 font-bold text-lg hover:scale-105 transition-transform"
                  >
                    Select Local File
                  </Button>
                </Upload>
              </div>
            ) : (
              <div className="w-full max-w-xl p-8">
                <div className="bg-white rounded-[32px] p-8 border border-indigo-100 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600" />
                  <div className="flex items-center gap-6 mb-6">
                    <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500 text-2xl shadow-sm">
                      <PaperClipOutlined />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-black text-slate-800 text-lg truncate mb-1">
                        {fileList[0].name}
                      </h4>
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-bold uppercase tracking-wider">
                          {(fileList[0].size / (1024 * 1024)).toFixed(1)} MB
                        </span>
                        <span className="text-xs font-bold text-indigo-500">
                          {isUploading
                            ? "UPLOADING..."
                            : "READY FOR AI ANALYSIS"}
                        </span>
                      </div>
                    </div>
                    {!isUploading && (
                      <Button
                        type="text"
                        shape="circle"
                        icon={<CloseOutlined className="text-slate-400" />}
                        onClick={removeFile}
                        className="hover:bg-red-50 hover:text-red-500"
                      />
                    )}
                  </div>

                  {isUploading && (
                    <div className="mt-8">
                      <Progress
                        percent={uploadProgress}
                        strokeColor={{ "0%": "#4F46E5", "100%": "#06B6D4" }}
                        trailColor="#F1F5F9"
                        showInfo={false}
                        strokeWidth={10}
                        className="mb-3"
                      />
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-black text-indigo-600 tracking-tight">
                          {uploadProgress}% COMPLETE
                        </span>
                        <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-lg">
                          ~15s left
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 p-6 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-4">
                  <BulbOutlined className="text-amber-500 text-xl mt-1" />
                  <p className="text-sm text-amber-800 font-medium">
                    <span className="font-bold">Pro Tip:</span> Dữ liệu sẽ được
                    lưu trữ bảo mật trên Supabase. Sau khi hoàn tất, AI sẽ tự
                    động phân tích và tạo tóm tắt cho bạn.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-6">
        <Button
          type="text"
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-slate-500 font-bold h-12 px-0 hover:text-indigo-600 group"
        >
          <ArrowLeftOutlined className="group-hover:-translate-x-1 transition-transform" />
          Cancel and return
        </Button>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          <Button className="flex-1 sm:flex-none h-14 px-10 rounded-2xl border-2 border-slate-200 text-slate-600 font-bold hover:border-indigo-400 hover:text-indigo-600 transition-all">
            Save as Draft
          </Button>
          <Button
            type="primary"
            disabled={!fileList.length || isUploading || !meetingData.title}
            loading={isUploading}
            onClick={handleProceed}
            className="flex-1 sm:flex-none h-14 px-10 rounded-2xl bg-[#1F108E] border-none shadow-xl shadow-indigo-100 font-bold flex items-center justify-center gap-2"
          >
            Proceed to Analysis {!isUploading && <ArrowRightOutlined />}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NewMeeting;
