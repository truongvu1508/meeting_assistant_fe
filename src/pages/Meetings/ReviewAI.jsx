import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FileTextOutlined,
  CheckOutlined,
  CloseOutlined,
  EditOutlined,
  PieChartOutlined,
  OrderedListOutlined,
  SyncOutlined,
  ArrowLeftOutlined,
  LinkOutlined,
  CalendarOutlined,
  ThunderboltOutlined,
  SaveOutlined,
  PlusOutlined,
  UserOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Tag,
  Avatar,
  Divider,
  Space,
  Typography,
  Tooltip,
  message,
  Badge,
  Input,
  Select,
  DatePicker,
  Modal,
  Form,
  Spin,
  Skeleton,
} from "antd";
import MeetingSteps from "../../components/MeetingSteps";
import dayjs from "dayjs";
import {
  fetchMeetingAnalysisAPI,
  updateSummaryAPI,
  createTaskAPI,
  updateTaskAPI,
  confirmTaskAPI,
  rejectTaskAPI,
  confirmAllTasksAPI,
  syncTasksAPI,
} from "../../api/ai";
import "./Meetings.css";

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

const ReviewAI = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [addTaskForm] = Form.useForm();

  // Loading and Polling state
  const [isLoading, setIsLoading] = useState(true);
  const [analysisStatus, setAnalysisStatus] = useState("queued");

  // Dynamic states
  const [participants, setParticipants] = useState([]);
  const [summaryId, setSummaryId] = useState(null);
  const [summary, setSummary] = useState({
    content: "",
    keyPoints: [],
  });
  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [tempSummary, setTempSummary] = useState("");

  const [tasks, setTasks] = useState([]);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [tempTask, setTempTask] = useState(null);
  const [isAddTaskModalVisible, setIsAddTaskModalVisible] = useState(false);

  // Polling logic
  useEffect(() => {
    let isMounted = true;
    let timer;

    const loadMeetingAndAnalysis = async () => {
      try {
        const { fetchMeetingDetailAPI } = await import("../../api/meeting");
        const meetingRes = await fetchMeetingDetailAPI(id);
        if (isMounted) {
          setParticipants(meetingRes.participants || []);
        }
      } catch (err) {
        console.error("Failed to load meeting details", err);
      }

      const checkAnalysis = async () => {
        if (!isMounted) return;
        try {
          const res = await fetchMeetingAnalysisAPI(id);
          if (res.status === "done") {
            if (isMounted) {
              setSummaryId(res.summary?.id);
              setSummary({
                content: res.summary?.edited_summary || res.summary?.summary_text || "Chưa có bản tóm tắt.",
                keyPoints: res.summary?.key_decisions || [],
              });
              setTasks(
                (res.tasks || []).map((t) => ({
                  id: t.id,
                  title: t.title,
                  description: t.description || "",
                  assigneeId: t.resolved_user_id,
                  status: t.status?.toUpperCase(),
                  priority: t.priority?.toUpperCase() || "MEDIUM",
                  dueDate: t.deadline_date || "",
                }))
              );
              setIsLoading(false);
            }
          } else {
            if (isMounted) {
              setAnalysisStatus(res.status);
            }
            timer = setTimeout(checkAnalysis, 3000);
          }
        } catch (err) {
          console.error("Failed to fetch analysis", err);
          timer = setTimeout(checkAnalysis, 3000);
        }
      };

      checkAnalysis();
    };

    loadMeetingAndAnalysis();

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [id]);

  // Compute speakers list from participants
  const speakers = participants.map((p, idx) => ({
    name: p.name || p.email || `Member ${idx + 1}`,
    percent: idx === 0 ? 45 : idx === 1 ? 35 : 20,
    color: idx === 0 ? "#4F46E5" : idx === 1 ? "#10B981" : "#F59E0B",
    sentiment: idx === 0 ? "Positive" : "Constructive",
    contribution: p.role || "Participant",
  }));

  const getAssigneeName = (userId) => {
    if (!userId) return "Chưa phân công";
    const p = participants.find((p) => p.user_id === userId || p.id === userId);
    return p ? (p.name || p.email || "Thành viên") : "Chưa phân công";
  };

  // --- Summary Handlers ---
  const startEditSummary = () => {
    setTempSummary(summary.content);
    setIsEditingSummary(true);
  };

  const saveSummary = async () => {
    try {
      await updateSummaryAPI(summaryId, {
        edited_summary: tempSummary,
        key_decisions: summary.keyPoints,
      });
      setSummary({ ...summary, content: tempSummary });
      setIsEditingSummary(false);
      message.success("Đã lưu bản tóm tắt!");
    } catch (err) {
      console.error("Failed to save summary", err);
      message.error("Lỗi khi lưu bản tóm tắt");
    }
  };

  // --- Task Handlers ---
  const handleConfirmTask = async (taskId) => {
    try {
      await confirmTaskAPI(taskId);
      setTasks(
        tasks.map((t) => (t.id === taskId ? { ...t, status: "CONFIRMED" } : t))
      );
      message.success("Task đã được xác nhận!");
    } catch (err) {
      console.error("Lỗi khi xác nhận task:", err);
      message.error("Lỗi khi xác nhận task");
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await rejectTaskAPI(taskId, { reason: "User manually removed" });
      setTasks(tasks.filter((t) => t.id !== taskId));
      message.info("Đã loại bỏ task.");
    } catch (err) {
      console.error("Lỗi khi loại bỏ task:", err);
      message.error("Lỗi khi loại bỏ task");
    }
  };

  const startEditTask = (task) => {
    setEditingTaskId(task.id);
    setTempTask({ ...task });
  };

  const saveEditedTask = async () => {
    try {
      const payload = {
        title: tempTask.title,
        priority: tempTask.priority,
        resolved_user_id: tempTask.assigneeId,
        deadline_date: tempTask.dueDate,
      };
      await updateTaskAPI(editingTaskId, payload);
      setTasks(tasks.map((t) => (t.id === editingTaskId ? tempTask : t)));
      setEditingTaskId(null);
      setTempTask(null);
      message.success("Đã cập nhật task!");
    } catch (err) {
      console.error("Lỗi khi cập nhật task:", err);
      message.error("Lỗi khi cập nhật task");
    }
  };

  const showAddTaskModal = () => {
    addTaskForm.resetFields();
    setIsAddTaskModalVisible(true);
  };

  const handleAddTask = async (values) => {
    try {
      const payload = {
        meeting_id: id,
        title: values.title,
        priority: values.priority,
        resolved_user_id: values.assigneeId,
        deadline_date: values.dueDate.format("YYYY-MM-DD"),
        status: "suggested",
      };
      const res = await createTaskAPI(payload);
      const newTask = {
        id: res.id,
        title: res.title,
        assigneeId: res.resolved_user_id,
        dueDate: res.deadline_date,
        status: "SUGGESTED",
        priority: res.priority || "MEDIUM",
      };
      setTasks([...tasks, newTask]);
      setIsAddTaskModalVisible(false);
      message.success("Đã thêm task mới!");
    } catch (err) {
      console.error("Lỗi khi thêm task:", err);
      message.error("Lỗi khi thêm task");
    }
  };

  const handleFinalize = () => {
    Modal.confirm({
      title: "Hoàn tất đánh giá?",
      content:
        "Sau khi hoàn tất, các dữ liệu sẽ được lưu chính thức vào hệ thống.",
      okText: "Hoàn tất",
      onOk: async () => {
        try {
          await confirmAllTasksAPI(id);
          message.success("Đã hoàn tất đánh giá cuộc họp!");
          navigate(`/meetings`);
        } catch (err) {
          console.error("Lỗi khi hoàn tất đánh giá:", err);
          message.error("Lỗi khi hoàn tất đánh giá");
        }
      },
    });
  };

  const handleSync = async () => {
    try {
      message.loading({ content: "Đang đồng bộ sang Trello...", key: "sync" });
      await syncTasksAPI(id);
      message.success({ content: "Đồng bộ Trello thành công!", key: "sync" });
    } catch (err) {
      console.error("Lỗi đồng bộ:", err);
      message.error({ content: "Lỗi đồng bộ sang Trello", key: "sync" });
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
                AI Insights Review
              </Title>
              <Text type="secondary" className="text-xs">
                Meeting ID: {id} • Analysis Date: 10/05/2026
              </Text>
            </div>
          </div>
          <Space>
            <Button icon={<SyncOutlined />} disabled={isLoading}>Regenerate</Button>
            <Button
              type="primary"
              icon={<CheckOutlined />}
              disabled={isLoading}
              className="bg-indigo-600 border-none px-6"
              onClick={handleFinalize}
            >
              Finalize Review
            </Button>
          </Space>
        </div>
      </div>

      <div className="max-w-4xl mx-auto mb-12">
        <MeetingSteps current={4} loadingStep={isLoading ? 3 : null} />
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 px-8">
        {isLoading ? (
          <>
            {/* Left Column Skeleton */}
            <div className="lg:col-span-7 space-y-6">
              <Card
                title={
                  <Space>
                    <FileTextOutlined className="text-indigo-600" /> Executive
                    Summary
                  </Space>
                }
                className="rounded-3xl border-slate-200"
                variant="borderless"
              >
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 italic space-y-2">
                  <Skeleton active paragraph={{ rows: 3 }} title={false} />
                </div>

                <div className="mt-8">
                  <Title level={5} className="mb-4 flex items-center gap-2">
                    <ThunderboltOutlined className="text-amber-500" /> Key Takeaways
                  </Title>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="flex gap-3 p-3 rounded-xl">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-200 mt-2 flex-shrink-0" />
                        <Skeleton.Input active style={{ width: 150, height: 16 }} />
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <Card
                title={
                  <Space>
                    <PieChartOutlined className="text-indigo-600" /> Speaker
                    Analytics
                  </Space>
                }
                className="rounded-3xl border-slate-200"
                variant="borderless"
              >
                <div className="space-y-8 animate-pulse">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="space-y-3">
                      <div className="flex justify-between items-start mb-3">
                        <Space>
                          <Skeleton.Avatar active size="small" shape="circle" />
                          <Skeleton.Input active style={{ width: 120, height: 16 }} />
                        </Space>
                        <Skeleton.Input active style={{ width: 40, height: 14 }} />
                      </div>
                      <Skeleton.Button active block style={{ height: 6, borderRadius: 3 }} />
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Right Column Skeleton */}
            <div className="lg:col-span-5 space-y-6">
              <Card
                title={
                  <Space>
                    <OrderedListOutlined className="text-indigo-600" /> Smart Action
                    Items
                  </Space>
                }
                className="rounded-3xl border-slate-200 animate-pulse"
                variant="borderless"
              >
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <Skeleton.Input active style={{ width: 60, height: 22 }} />
                        <Skeleton.Input active style={{ width: 120, height: 18 }} />
                      </div>
                      <Skeleton active paragraph={{ rows: 2 }} title={false} />
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
                        <Space>
                          <Skeleton.Avatar active size="small" shape="circle" />
                          <Skeleton.Input active style={{ width: 80, height: 14 }} />
                        </Space>
                        <Skeleton.Input active style={{ width: 85, height: 14 }} />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </>
        ) : (
          <>
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          <Card
            title={
              <Space>
                <FileTextOutlined className="text-indigo-600" /> Executive
                Summary
              </Space>
            }
            extra={
              !isEditingSummary && (
                <Tooltip title="Chỉnh sửa tóm tắt">
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={startEditSummary}
                  />
                </Tooltip>
              )
            }
            className="rounded-3xl border-slate-200"
            variant="borderless"
          >
            {isEditingSummary ? (
              <div className="space-y-4">
                <TextArea
                  rows={6}
                  value={tempSummary}
                  onChange={(e) => setTempSummary(e.target.value)}
                  className="rounded-xl border-indigo-200 focus:border-indigo-500"
                />
                <Space>
                  <Tooltip title="Lưu thay đổi">
                    <Button
                      type="primary"
                      icon={<SaveOutlined />}
                      onClick={saveSummary}
                      className="bg-indigo-600"
                    >
                      Lưu
                    </Button>
                  </Tooltip>
                  <Tooltip title="Hủy bỏ">
                    <Button onClick={() => setIsEditingSummary(false)}>
                      Hủy
                    </Button>
                  </Tooltip>
                </Space>
              </div>
            ) : (
              <Paragraph className="text-base text-slate-700 leading-relaxed p-6 bg-slate-50 rounded-2xl border border-slate-100 italic">
                "{summary.content}"
              </Paragraph>
            )}

            <div className="mt-8">
              <Title level={5} className="mb-4 flex items-center gap-2">
                <ThunderboltOutlined className="text-amber-500" /> Key Takeaways
              </Title>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {summary.keyPoints.map((point, idx) => (
                  <div
                    key={idx}
                    className="flex gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
                    <Text className="text-slate-600 text-sm">{point}</Text>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card
            title={
              <Space>
                <PieChartOutlined className="text-indigo-600" /> Speaker
                Analytics
              </Space>
            }
            className="rounded-3xl border-slate-200"
            variant="borderless"
          >
            <div className="space-y-8">
              {speakers.map((s, idx) => (
                <div key={idx} className="group">
                  <div className="flex justify-between items-start mb-3">
                    <Space>
                      <Badge
                        dot
                        color={s.sentiment === "Positive" ? "green" : "gold"}
                      >
                        <Avatar style={{ backgroundColor: s.color }}>
                          {s.name[0]}
                        </Avatar>
                      </Badge>
                      <div>
                        <Text strong className="text-sm">
                          {s.name}
                        </Text>
                        <div className="text-[10px] text-slate-400 italic">
                          {s.contribution}
                        </div>
                      </div>
                    </Space>
                    <Text className="text-xs font-bold text-slate-400">
                      {s.percent}%
                    </Text>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${s.percent}%`,
                        backgroundColor: s.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 space-y-6">
          <Card
            title={
              <Space>
                <OrderedListOutlined className="text-indigo-600" /> Smart Action
                Items
              </Space>
            }
            className="rounded-3xl border-slate-200"
            variant="borderless"
          >
            <div className="space-y-4">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm"
                >
                  {editingTaskId === task.id ? (
                    /* Inline Task Edit Form - Matched Layout */
                    <div className="space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1 flex flex-col gap-2">
                          <Select
                            size="small"
                            value={tempTask.priority}
                            onChange={(val) =>
                              setTempTask({ ...tempTask, priority: val })
                            }
                            className="w-24 custom-select-small"
                          >
                            <Select.Option value="HIGH">High</Select.Option>
                            <Select.Option value="MEDIUM">Medium</Select.Option>
                            <Select.Option value="LOW">Low</Select.Option>
                          </Select>
                          <Input
                            size="small"
                            value={tempTask.title}
                            onChange={(e) =>
                              setTempTask({
                                ...tempTask,
                                title: e.target.value,
                              })
                            }
                            className="font-bold text-slate-800 text-sm rounded-lg"
                          />
                        </div>
                        <Tooltip title="Lưu thay đổi">
                          <Button
                            type="primary"
                            size="small"
                            shape="circle"
                            icon={<SaveOutlined />}
                            onClick={saveEditedTask}
                            className="bg-indigo-600 flex-shrink-0"
                          />
                        </Tooltip>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
                        <div className="flex-1 flex items-center gap-2">
                          <Select
                            size="small"
                            value={tempTask.assigneeId}
                            onChange={(val) =>
                              setTempTask({ ...tempTask, assigneeId: val })
                            }
                            className="text-[11px] w-1/2 rounded-md"
                            placeholder="Chọn người"
                          >
                            {speakers.map((s) => {
                              const p = participants.find(p => p.name === s.name || p.email === s.name);
                              const valId = p?.user_id || p?.id || s.name;
                              return (
                                <Select.Option key={valId} value={valId}>
                                  <Space>
                                    <Avatar
                                      size="small"
                                      style={{
                                        backgroundColor: s.color,
                                        fontSize: "10px",
                                      }}
                                    >
                                      {s.name[0]}
                                    </Avatar>
                                    {s.name}
                                  </Space>
                                </Select.Option>
                              );
                            })}
                          </Select>
                          <DatePicker
                            size="small"
                            value={dayjs(tempTask.dueDate)}
                            onChange={(date) =>
                              setTempTask({
                                ...tempTask,
                                dueDate: date ? date.format("YYYY-MM-DD") : "",
                              })
                            }
                            className="text-[11px] w-1/2 rounded-md"
                          />
                        </div>
                        <Tooltip title="Hủy bỏ">
                          <Button
                            size="small"
                            shape="circle"
                            icon={<CloseOutlined />}
                            onClick={() => setEditingTaskId(null)}
                            className="ml-2"
                          />
                        </Tooltip>
                      </div>
                    </div>
                  ) : (
                    /* Task Display View */
                    <>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <Tag
                            color={task.priority === "HIGH" ? "red" : "blue"}
                            className="text-[9px] font-bold border-none rounded-full mb-1"
                          >
                            {task.priority}
                          </Tag>
                          <div className="font-bold text-slate-800 text-sm">
                            {task.title}
                          </div>
                        </div>
                        <Tooltip title="Chỉnh sửa công việc">
                          <Button
                            type="text"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => startEditTask(task)}
                          />
                        </Tooltip>
                      </div>
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
                        <Space size={4}>
                          <Tooltip title={`Assignee: ${getAssigneeName(task.assigneeId)}`}>
                            <Avatar
                              size="small"
                              className="bg-indigo-100 text-indigo-600 text-[10px]"
                            >
                              {getAssigneeName(task.assigneeId)[0]}
                            </Avatar>
                          </Tooltip>
                          <Text className="text-[11px] font-semibold text-slate-600 mr-2">
                            {getAssigneeName(task.assigneeId)}
                          </Text>
                          <Text className="text-[10px] text-slate-400">
                            <CalendarOutlined /> {task.dueDate}
                          </Text>
                        </Space>
                        <Space>
                          {task.status === "SUGGESTED" && (
                            <Tooltip title="Xác nhận công việc">
                              <Button
                                size="small"
                                shape="circle"
                                icon={<CheckOutlined />}
                                className="text-emerald-500 border-emerald-100"
                                onClick={() => handleConfirmTask(task.id)}
                              />
                            </Tooltip>
                          )}
                          <Tooltip title="Loại bỏ công việc">
                            <Button
                              size="small"
                              shape="circle"
                              icon={<CloseOutlined />}
                              danger
                              className="border-red-50"
                              onClick={() => handleDeleteTask(task.id)}
                            />
                          </Tooltip>
                        </Space>
                      </div>
                    </>
                  )}
                </div>
              ))}

              <Button
                block
                type="dashed"
                icon={<PlusOutlined />}
                onClick={showAddTaskModal}
                className="rounded-2xl h-12 border-slate-200 text-slate-400 hover:border-indigo-400 hover:text-indigo-600 transition-all"
              >
                Add Manual Task
              </Button>
            </div>
          </Card>

          <Card
            className="rounded-[32px] border-none bg-[#1F108E] shadow-xl text-center p-6"
            variant="borderless"
          >
            <LinkOutlined className="text-3xl text-white mb-4" />
            <Title level={5} style={{ color: "white", margin: 0 }}>
              Sync to External Tools
            </Title>
            <Paragraph className="text-white/60 text-[12px] mb-6 mt-2">
              Đẩy kết quả sang Trello & Calendar
            </Paragraph>
            <Button
              block
              className="h-12 bg-white text-[#1F108E] font-black rounded-xl border-none hover:bg-slate-100 transition-colors"
              onClick={handleSync}
            >
              Sync Now
            </Button>
          </Card>
        </div>
          </>
        )}
      </div>

      {/* Add Task Modal */}
      <Modal
        title={
          <Space>
            <PlusOutlined className="text-indigo-600" /> Thêm Task mới thủ công
          </Space>
        }
        open={isAddTaskModalVisible}
        onCancel={() => setIsAddTaskModalVisible(false)}
        footer={null}
        className="rounded-2xl overflow-hidden"
      >
        <Form
          form={addTaskForm}
          onFinish={handleAddTask}
          layout="vertical"
          className="mt-4"
        >
          <Form.Item
            name="title"
            label="Tiêu đề công việc"
            rules={[{ required: true, message: "Vui lòng nhập tiêu đề" }]}
          >
            <Input
              placeholder="Ví dụ: Cập nhật tài liệu API"
              className="rounded-xl h-10"
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="assigneeId"
              label="Người phụ trách"
              rules={[{ required: true, message: "Chọn người phụ trách" }]}
            >
              <Select placeholder="Chọn thành viên" className="rounded-xl h-10">
                {speakers.map((s) => {
                  const p = participants.find(p => p.name === s.name || p.email === s.name);
                  const valId = p?.user_id || p?.id || s.name;
                  return (
                    <Select.Option key={valId} value={valId}>
                      <Space>
                        <Avatar size="small" style={{ backgroundColor: s.color }}>
                          {s.name[0]}
                        </Avatar>
                        {s.name}
                      </Space>
                    </Select.Option>
                  );
                })}
              </Select>
            </Form.Item>
            <Form.Item
              name="priority"
              label="Mức độ ưu tiên"
              initialValue="MEDIUM"
            >
              <Select className="rounded-xl h-10">
                <Select.Option value="HIGH">High</Select.Option>
                <Select.Option value="MEDIUM">Medium</Select.Option>
                <Select.Option value="LOW">Low</Select.Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item name="dueDate" label="Hạn chốt" initialValue={dayjs()}>
            <DatePicker className="w-full rounded-xl h-10" />
          </Form.Item>

          <div className="flex justify-end gap-2 mt-6">
            <Button
              onClick={() => setIsAddTaskModalVisible(false)}
              className="rounded-xl h-10 px-6"
            >
              Hủy
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              className="bg-indigo-600 rounded-xl h-10 px-8 shadow-md"
            >
              Thêm mới
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ReviewAI;
