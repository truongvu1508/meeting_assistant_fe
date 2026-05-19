import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getMembersAPI } from "../../api/member";
import { createMeetingAPI } from "../../api/meeting";
import {
  getCompanyTrelloBoardsAPI,
  fetchCompanyInfoAPI,
} from "../../api/company";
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
  Form,
} from "antd";
import dayjs from "dayjs";
import MeetingSteps from "../../components/MeetingSteps";
import MemberAvatar from "../../components/MemberAvatar";
import "./Meetings.css";

const { Option } = Select;
const { Title, Paragraph, Text } = Typography;

const NewMeeting = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [fileList, setFileList] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [previewUrl, setPreviewUrl] = useState(null);

  // Create and clean up the preview URL for the selected recording file
  useEffect(() => {
    if (fileList.length > 0) {
      const fileObj = fileList[0].originFileObj || fileList[0];
      if (fileObj instanceof File) {
        const url = URL.createObjectURL(fileObj);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
      }
    }
    setPreviewUrl(null);
  }, [fileList]);

  const { user } = useSelector((state) => state.auth);
  const [participants, setParticipants] = useState([]);

  const [meetingData, setMeetingData] = useState({
    title: "",
    date: null,
    time: null,
    language_code: "vi", // Default language is Vietnamese
    participant_user_ids: [],
    company_id: user?.company_id || "",
    trello_board_id: null,
    trello_board_name: "",
    trello_list_id: null,
  });

  // Auto-fill company_id once user information has loaded in Redux
  useEffect(() => {
    if (user?.company_id) {
      setMeetingData((prev) => ({ ...prev, company_id: user.company_id }));
    }
  }, [user]);

  // call member api
  useEffect(() => {
    const fetchMembers = async () => {
      const activeCompanyId = user?.company_id || user?.companyId;
      if (!activeCompanyId) return;
      try {
        const res = await getMembersAPI({ company_id: activeCompanyId });
        if (Array.isArray(res)) {
          setParticipants(res);
        } else if (res && Array.isArray(res.items)) {
          setParticipants(res.items);
        }
      } catch (error) {
        console.error("Failed to load members:", error);
      }
    };
    fetchMembers();
  }, [user]);

  // Sync meetingData into the Ant Design form
  useEffect(() => {
    form.setFieldsValue({
      title: meetingData.title,
      date: meetingData.date,
      time: meetingData.time,
      participants: meetingData.participant_user_ids,
      trello_board: meetingData.trello_board_id,
      trello_list: meetingData.trello_list_id,
    });
  }, [meetingData, form]);

  const [trelloBoards, setTrelloBoards] = useState([]);
  const [trelloLists, setTrelloLists] = useState([]);
  const [trelloKeys, setTrelloKeys] = useState(null);

  // fetch trello boards and keys
  useEffect(() => {
    const loadTrelloData = async () => {
      const activeCompanyId = user?.company_id || user?.companyId;
      if (!activeCompanyId) return;
      try {
        // 1. Get saved Trello boards
        const boards = await getCompanyTrelloBoardsAPI(activeCompanyId);
        if (Array.isArray(boards)) {
          setTrelloBoards(boards);
        }

        // 2. Get company keys for direct Trello API fetch for lists
        const company = await fetchCompanyInfoAPI(activeCompanyId);
        if (company) {
          setTrelloKeys({
            apiKey: company.trello_api_key,
            token: company.trello_token,
          });
        }
      } catch (error) {
        console.error("Failed to load Trello data:", error);
      }
    };
    loadTrelloData();
  }, [user]);

  const handleBoardChange = async (boardTrelloId) => {
    // find board name
    const board = trelloBoards.find((b) => b.trello_board_id === boardTrelloId);
    setMeetingData((prev) => ({
      ...prev,
      trello_board_id: boardTrelloId,
      trello_board_name: board ? board.name : "",
      trello_list_id: null,
    }));
    setTrelloLists([]);
    form.setFieldsValue({
      trello_board: boardTrelloId,
      trello_list: null,
    });

    if (!boardTrelloId || !trelloKeys?.apiKey || !trelloKeys?.token) return;

    try {
      const res = await fetch(
        `https://api.trello.com/1/boards/${boardTrelloId}/lists?key=${trelloKeys.apiKey}&token=${trelloKeys.token}`,
      );
      if (res.ok) {
        const data = await res.json();
        setTrelloLists(data); // returns list of { id, name }
      } else {
        console.error("Failed to fetch lists from Trello:", res.statusText);
      }
    } catch (error) {
      console.error("Error fetching Trello lists:", error);
    }
  };

  const handleUpload = ({ file, onSuccess }) => {
    setTimeout(() => {
      onSuccess("ok");
    }, 0);
  };

  // Allow only one file
  const onFileChange = (info) => {
    const list = info.fileList.slice(-1);
    setFileList(list);
    if (list.length > 0) {
      setErrors((prev) => ({ ...prev, file: false }));
    }
  };

  // Remove the selected file and reset upload state
  const removeFile = () => {
    setFileList([]);
    setUploadProgress(0);
    setIsUploading(false);
  };

  // Submit meeting information and the recording file to the server
  const handleProceed = async () => {
    if (!fileList.length) {
      setErrors({ file: true });
      message.error("Please select or drag and drop a meeting recording file!");
      return;
    }

    setErrors({});

    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("title", meetingData.title);
    formData.append("company_id", meetingData.company_id);
    formData.append("language_code", meetingData.language_code);

    // Convert member ID array to a JSON string
    formData.append(
      "participant_user_ids",
      JSON.stringify(meetingData.participant_user_ids),
    );

    // Combine date and time into an ISO 8601 UTC timestamp
    if (meetingData.date && meetingData.time) {
      const dateStr = meetingData.date.format("YYYY-MM-DD");
      const timeStr = meetingData.time.format("HH:mm:ss");
      const scheduledAt = `${dateStr}T${timeStr}Z`;
      formData.append("scheduled_at", scheduledAt);
    }

    // Add Trello integration fields when present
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
      message.success("Meeting uploaded successfully!");

      navigate(`/meetings/${res.id}/transcript`);
    } catch (error) {
      console.error("Upload failed", error);
      message.error("An error occurred while uploading!");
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
              <Title level={4} style={{ margin: 0, fontWeight: 700 }}>
                Create New Meeting
              </Title>
              <Text type="secondary" className="text-xs">
                Step 1: Upload and enter meeting information
              </Text>
            </div>
          </div>
          <Space>
            <Button
              type="primary"
              icon={<ArrowRightOutlined />}
              className="!bg-primary border-none px-6 hover:scale-105 transition-transform"
              onClick={() => form.submit()}
              loading={isUploading}
            >
              Continue
            </Button>
          </Space>
        </div>
      </div>

      {/* Steps */}
      <div className="max-w-6xl mx-auto mb-12 mt-4 px-4">
        <MeetingSteps current={0} loadingStep={isUploading ? 1 : null} />
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form Info */}
        <div className="lg:col-span-1 space-y-6">
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            validateTrigger={["onChange", "onBlur"]}
            onFinish={handleProceed}
            className="space-y-6"
          >
            {/* General Info Card */}
            <div className="bg-white rounded-[12px] p-5 border border-slate-100 shadow-sm">
              <h2 className="font-bold !text-primary text-slate-800 mb-6 flex items-center gap-2">
                <InfoCircleOutlined className="!text-primary" /> General
                Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold tracking-widest mb-2">
                    Meeting Title
                  </label>
                  <Form.Item
                    name="title"
                    rules={[
                      {
                        required: true,
                        message: "Please enter the meeting title!",
                      },
                    ]}
                    style={{ marginBottom: 0 }}
                  >
                    <Input
                      placeholder="e.g. BHTV Corp"
                      className="h-12 rounded-xl border-slate-200"
                      value={meetingData.title}
                      onChange={(e) => {
                        setMeetingData({
                          ...meetingData,
                          title: e.target.value,
                        });
                        form.setFieldsValue({ title: e.target.value });
                      }}
                    />
                  </Form.Item>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold tracking-widest mb-2">
                      Date
                    </label>
                    <Form.Item
                      name="date"
                      rules={[
                        { required: true, message: "Please select a date!" },
                      ]}
                      style={{ marginBottom: 0 }}
                    >
                      <DatePicker
                        className="w-full h-12 rounded-xl border-slate-200"
                        value={meetingData.date}
                        onChange={(val) => {
                          setMeetingData({ ...meetingData, date: val });
                          form.setFieldsValue({ date: val });
                        }}
                      />
                    </Form.Item>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold tracking-widest mb-2">
                      Time
                    </label>
                    <Form.Item
                      name="time"
                      rules={[
                        { required: true, message: "Please select a time!" },
                      ]}
                      style={{ marginBottom: 0 }}
                    >
                      <TimePicker
                        className="w-full h-12 rounded-xl border-slate-200"
                        format="HH:mm"
                        value={meetingData.time}
                        onChange={(val) => {
                          setMeetingData({ ...meetingData, time: val });
                          form.setFieldsValue({ time: val });
                        }}
                      />
                    </Form.Item>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-widest mb-2">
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
                        <GlobalOutlined /> Vietnamese
                      </Space>
                    </Option>
                    <Option value="en">
                      <Space>
                        <GlobalOutlined /> English
                      </Space>
                    </Option>
                  </Select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold tracking-widest mb-2">
                    Participants
                  </label>
                  <Form.Item
                    name="participants"
                    rules={[
                      {
                        required: true,
                        message: "Please select meeting participants!",
                      },
                    ]}
                    style={{ marginBottom: 0 }}
                  >
                    <Select
                      mode="multiple"
                      placeholder="Select members"
                      className="w-full custom-select-multi"
                      style={{ minHeight: "48px" }}
                      onChange={(ids) => {
                        setMeetingData({
                          ...meetingData,
                          participant_user_ids: ids,
                        });
                        form.setFieldsValue({ participants: ids });
                      }}
                    >
                      {participants.map((p) => (
                        <Option key={p.id} value={p.id}>
                          <Space>
                            <MemberAvatar
                              fullName={p.full_name}
                              userId={p.id}
                              size="small"
                            />
                            {p.full_name || p.id}
                          </Space>
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </div>

                <Divider className="my-3 !border-slate-100" />

                <div>
                  <h3 className="!text-primary font-bold text-sm text-slate-800 mb-3 flex items-center gap-2">
                    <LinkOutlined className="!text-primary" /> Trello
                    Integration
                  </h3>
                  <div className="space-y-3">
                    <Form.Item
                      name="trello_board"
                      rules={[
                        {
                          required: true,
                          message: "Please select a Trello board!",
                        },
                      ]}
                      style={{ marginBottom: "8px" }}
                    >
                      <Select
                        placeholder="Select Board"
                        className="w-full h-11 custom-select"
                        value={meetingData.trello_board_id || undefined}
                        onChange={(val) => {
                          handleBoardChange(val);
                          form.setFieldsValue({
                            trello_board: val,
                            trello_list: null,
                          });
                        }}
                      >
                        {trelloBoards.map((b) => (
                          <Option
                            key={b.trello_board_id}
                            value={b.trello_board_id}
                          >
                            {b.name}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>

                    <Form.Item
                      name="trello_list"
                      rules={[
                        {
                          required: true,
                          message: "Please select a Trello list!",
                        },
                      ]}
                      style={{ marginBottom: 0 }}
                    >
                      <Select
                        placeholder="Select List"
                        className="w-full h-11 custom-select"
                        disabled={
                          !meetingData.trello_board_id ||
                          trelloLists.length === 0
                        }
                        value={meetingData.trello_list_id || undefined}
                        onChange={(val) => {
                          setMeetingData((prev) => ({
                            ...prev,
                            trello_list_id: val,
                          }));
                          form.setFieldsValue({ trello_list: val });
                        }}
                      >
                        {trelloLists.map((l) => (
                          <Option key={l.id} value={l.id}>
                            {l.name}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </div>
                </div>
              </div>
            </div>
          </Form>
        </div>

        {/* Right Column: Upload Area */}
        <div className="lg:col-span-2">
          <div
            className={`bg-white rounded-3xl p-1 border-2 border-dashed h-full min-h-[500px] flex flex-col items-center justify-center transition-all ${
              errors.file
                ? "border-red-400 bg-red-50/5 shadow-md shadow-red-100/50"
                : "border-slate-200 bg-slate-50/30"
            }`}
          >
            {!fileList.length ? (
              <div className="text-center p-12">
                <div
                  className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner transition-colors ${
                    errors.file
                      ? "bg-red-50 text-red-500"
                      : "bg-indigo-50 text-indigo-500"
                  }`}
                >
                  <CloudUploadOutlined className="text-4xl" />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-3 tracking-tight">
                  Upload meeting recording
                </h3>
                <p className="text-slate-500 mb-10 max-w-sm mx-auto">
                  Supported formats:{" "}
                  <span className="text-primary">.mp4, .mp3, .webm, .wav</span>
                  . <br />
                  Maximum file size:{" "}
                  <span className="text-red-500 font-bold">45MB</span>
                </p>
                {errors.file && (
                  <div className="text-red-500 font-bold text-sm mb-6 animate-pulse">
                    * Please select or drag and drop a meeting recording file!
                  </div>
                )}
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
                    className="!bg-primary h-14 px-10 rounded-2xl border-none shadow-xl shadow-indigo-100 font-bold text-lg hover:scale-105 transition-transform"
                  >
                    Select Local File
                  </Button>
                </Upload>
              </div>
            ) : (
              <div className="w-full max-w-xl p-8">
                <div className="relative overflow-hidden">
                  <div className="flex items-center gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-primary text-lg shadow-sm">
                      <PaperClipOutlined />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-800 text-base truncate mb-1">
                        {fileList[0].name}
                      </h4>
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-bold uppercase tracking-wider">
                          {(fileList[0].size / (1024 * 1024)).toFixed(1)} MB
                        </span>
                        <span className="text-xs font-bold text-primary">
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

                  {/* Media Preview Player */}
                  {previewUrl && !isUploading && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <div className="text-[10px] font-bold !text-slate-400 uppercase tracking-widest mb-3">
                        File Preview
                      </div>
                      {fileList[0]?.name?.toLowerCase().endsWith(".mp4") ||
                      fileList[0]?.name?.toLowerCase().endsWith(".webm") ? (
                        <video
                          src={previewUrl}
                          controls
                          className="w-full rounded-2xl border border-slate-200 bg-slate-950 max-h-[220px] shadow-inner"
                        />
                      ) : (
                        <audio
                          src={previewUrl}
                          controls
                          className="w-full rounded-xl"
                          style={{ outline: "none" }}
                        />
                      )}
                    </div>
                  )}

                  {isUploading && (
                    <div className="mt-6">
                      <Progress
                        percent={uploadProgress}
                        strokeColor="#4338ca"
                        trailColor="#F1F5F9"
                        showInfo={false}
                        strokeWidth={8}
                        className="mb-2"
                      />
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-primary tracking-tight">
                          {uploadProgress}% COMPLETE
                        </span>
                        <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg">
                          ~15s left
                        </span>
                      </div>
                    </div>
                  )}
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
          <Button
            type="primary"
            disabled={!fileList.length || isUploading || !meetingData.title}
            loading={isUploading}
            onClick={handleProceed}
            className="flex-1 sm:flex-none h-14 px-10 rounded-2xl !bg-primary border-none shadow-xl shadow-indigo-100 font-bold flex items-center justify-center gap-2"
          >
            Proceed to Analysis {!isUploading && <ArrowRightOutlined />}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NewMeeting;
