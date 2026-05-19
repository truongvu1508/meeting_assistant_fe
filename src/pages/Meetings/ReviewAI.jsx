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
  CheckCircleFilled,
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
import ReviewAISkeleton from "../../components/ReviewAISkeleton";
import dayjs from "dayjs";
import { getMembersAPI } from "../../api/member";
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
import MemberAvatar from "../../components/MemberAvatar";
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
  const [members, setMembers] = useState([]);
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
      let companyId = null;
      try {
        const { fetchMeetingDetailAPI } = await import("../../api/meeting");
        const meetingRes = await fetchMeetingDetailAPI(id);
        if (meetingRes) {
          companyId = meetingRes.company_id;
        }
        if (isMounted) {
          setParticipants(meetingRes.participants || []);
        }
      } catch (err) {
        console.error("Failed to load meeting details", err);
      }

      try {
        const membersRes = companyId
          ? await getMembersAPI({ company_id: companyId })
          : await getMembersAPI();
        if (isMounted) {
          if (Array.isArray(membersRes)) {
            setMembers(membersRes);
          } else if (membersRes && Array.isArray(membersRes.items)) {
            setMembers(membersRes.items);
          }
        }
      } catch (err) {
        console.error("Failed to load company members", err);
      }

      const checkAnalysis = async () => {
        if (!isMounted) return;
        try {
          const res = await fetchMeetingAnalysisAPI(id);
          if (res.status === "done") {
            if (isMounted) {
              setSummaryId(res.summary?.id);
              setSummary({
                content:
                  res.summary?.edited_summary ||
                  res.summary?.summary_text ||
                  "No summary yet.",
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
                })),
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

  // Compute speakers list from participants and company members
  const speakers = participants.map((p, idx) => {
    const m = members.find(
      (m) => m.account_id === p.user_id || m.id === p.user_id,
    );
    return {
      name: m ? m.full_name : p.speaker_label || `Member ${idx + 1}`,
      percent: idx === 0 ? 45 : idx === 1 ? 35 : 20,
      color: idx === 0 ? "#4F46E5" : idx === 1 ? "#10B981" : "#F59E0B",
      sentiment: idx === 0 ? "Positive" : "Constructive",
      contribution: m ? m.role : "Participant",
      userId: p.user_id || p.id,
    };
  });

  const getAssigneeName = (userId) => {
    if (!userId) return "Unassigned";
    const m = members.find((m) => m.account_id === userId || m.id === userId);
    if (m) return m.full_name;
    const p = participants.find((p) => p.user_id === userId || p.id === userId);
    return p ? p.speaker_label || "Member" : "Unassigned";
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
      message.success("Summary saved!");
    } catch (err) {
      console.error("Failed to save summary", err);
      message.error("Error saving summary");
    }
  };

  // --- Task Handlers ---
  const handleConfirmTask = async (taskId) => {
    try {
      await confirmTaskAPI(taskId);
      setTasks(
        tasks.map((t) => (t.id === taskId ? { ...t, status: "CONFIRMED" } : t)),
      );
      message.success("Task confirmed!");
    } catch (err) {
      console.error("Error confirming task:", err);
      message.error("Error confirming task");
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await rejectTaskAPI(taskId, { reason: "User manually removed" });
      setTasks(tasks.filter((t) => t.id !== taskId));
      message.info("Task rejected.");
    } catch (err) {
      console.error("Error rejecting task:", err);
      message.error("Error rejecting task");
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
        resolved_user_id: tempTask.assigneeId || null,
        deadline_date: tempTask.dueDate || null,
      };
      await updateTaskAPI(editingTaskId, payload);
      setTasks(tasks.map((t) => (t.id === editingTaskId ? tempTask : t)));
      setEditingTaskId(null);
      setTempTask(null);
      message.success("Task updated!");
    } catch (err) {
      console.error("Error updating task:", err);
      message.error("Error updating task");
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
        resolved_user_id: values.assigneeId || null,
        deadline_date: values.dueDate
          ? values.dueDate.format("YYYY-MM-DD")
          : null,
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
      message.success("New task added!");
    } catch (err) {
      console.error("Error adding task:", err);
      message.error("Error adding task");
    }
  };

  const handleFinalize = () => {
    Modal.confirm({
      title: "Finish review?",
      content:
        "After finishing, the data will be officially saved to the system.",
      okText: "Finish",
      onOk: async () => {
        try {
          const res = await confirmAllTasksAPI(id);
          if (res && res.confirmed_count === 0 && res.skipped_count > 0) {
            message.warning(
              `Cannot finish: There are ${res.skipped_count} tasks missing assignee or deadline!`,
            );
            return;
          }
          message.success("Meeting review completed!");
          navigate(`/meetings`);
        } catch (err) {
          console.error("Error finishing review:", err);
          message.error("Error finishing review");
        }
      },
    });
  };

  const handleConfirmAll = async () => {
    try {
      message.loading({
        content: "Confirming all tasks...",
        key: "confirmAll",
      });
      const res = await confirmAllTasksAPI(id);
      if (res && res.confirmed_count === 0 && res.skipped_count > 0) {
        message.warning({
          content: `Cannot confirm all: There are ${res.skipped_count} tasks missing assignee or deadline!`,
          key: "confirmAll",
          duration: 4,
        });
        return;
      }
      // Update state to CONFIRMED
      setTasks(tasks.map((t) => ({ ...t, status: "CONFIRMED" })));
      message.success({
        content: `Successfully confirmed ${res.confirmed_count} tasks!`,
        key: "confirmAll",
      });
    } catch (err) {
      console.error("Error confirming all tasks:", err);
      message.error({
        content: "Error confirming all tasks",
        key: "confirmAll",
      });
    }
  };

  const handleSync = async () => {
    try {
      message.loading({ content: "Syncing to Trello...", key: "sync" });
      await syncTasksAPI(id);
      message.success({ content: "Trello synced successfully!", key: "sync" });
    } catch (err) {
      console.error("Sync error:", err);
      message.error({ content: "Sync error sang Trello", key: "sync" });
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
                AI Insights Review
              </Title>
              <Text type="secondary" className="text-xs">
                Meeting ID: {id} • Analysis Date: 10/05/2026
              </Text>
            </div>
          </div>
          <Space>
            <Button
              type="primary"
              icon={<CheckOutlined />}
              disabled={isLoading}
              className="!bg-primary border-none px-6"
              onClick={handleFinalize}
            >
              Finalize Review
            </Button>
          </Space>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mb-12">
        <MeetingSteps
          current={isLoading ? 3 : 4}
          loadingStep={isLoading ? 3 : null}
        />
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 px-8">
        {isLoading ? (
          <ReviewAISkeleton />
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
                    <Tooltip title="Edit summary">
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
                      <Tooltip title="Save changes">
                        <Button
                          type="primary"
                          icon={<SaveOutlined />}
                          onClick={saveSummary}
                          className="bg-indigo-600"
                        >
                          Save
                        </Button>
                      </Tooltip>
                      <Tooltip title="Cancel">
                        <Button onClick={() => setIsEditingSummary(false)}>
                          Cancel
                        </Button>
                      </Tooltip>
                    </Space>
                  </div>
                ) : (
                  <div className="border-l-[4px] !border-primary bg-slate-50 rounded-r-xl px-5 py-4 my-6">
                    <Paragraph className="text-base text-slate-600 leading-relaxed italic mb-0">
                      "{summary.content}"
                    </Paragraph>
                  </div>
                )}

                <div className="mt-8">
                  <span className="text-xs font-extrabold tracking-wider text-primary uppercase mb-4 block">
                    Key Decisions
                  </span>
                  <div className="space-y-4">
                    {summary.keyPoints && summary.keyPoints.length > 0 ? (
                      summary.keyPoints.map((point, idx) => (
                        <div key={idx} className="flex gap-3 items-start">
                          <CheckCircleFilled className="!text-primary text-lg mt-0.5 flex-shrink-0" />
                          <span className="text-[15px] text-slate-700 font-medium leading-relaxed">
                            {point}
                          </span>
                        </div>
                      ))
                    ) : (
                      <Text type="secondary" className="italic text-slate-400">
                        No key decisions have been recorded.
                      </Text>
                    )}
                  </div>
                </div>
              </Card>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-5 space-y-6">
              <Card
                title={
                  <Space>
                    <OrderedListOutlined className="text-indigo-600" /> Tasks &
                    Assignments
                  </Space>
                }
                extra={
                  <Button
                    type="link"
                    onClick={handleConfirmAll}
                    icon={<CheckOutlined />}
                    className="text-emerald-600 font-semibold p-0 hover:text-emerald-700 flex items-center gap-1"
                    disabled={tasks.length === 0}
                  >
                    Confirm All
                  </Button>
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
                                <Select.Option value="MEDIUM">
                                  Medium
                                </Select.Option>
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
                            <Tooltip title="Save changes">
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
                                placeholder="Select user"
                              >
                                {speakers.map((s) => (
                                  <Select.Option
                                    key={s.userId}
                                    value={s.userId}
                                  >
                                    <Space>
                                      <MemberAvatar
                                        fullName={s.name}
                                        userId={s.userId}
                                        size="small"
                                      />
                                      {s.name}
                                    </Space>
                                  </Select.Option>
                                ))}
                              </Select>
                              <DatePicker
                                size="small"
                                value={
                                  tempTask.dueDate
                                    ? dayjs(tempTask.dueDate)
                                    : null
                                }
                                onChange={(date) =>
                                  setTempTask({
                                    ...tempTask,
                                    dueDate: date
                                      ? date.format("YYYY-MM-DD")
                                      : "",
                                  })
                                }
                                className="text-[11px] w-1/2 rounded-md"
                              />
                            </div>
                            <Tooltip title="Cancel">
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
                                color={
                                  task.priority === "HIGH" ? "red" : "blue"
                                }
                                className="text-[9px] font-bold border-none rounded-full mb-1"
                              >
                                {task.priority}
                              </Tag>
                              <div className="font-bold text-slate-800 text-sm">
                                {task.title}
                              </div>
                            </div>
                            <Tooltip title="Edit task">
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
                              <Tooltip
                                title={`Assignee: ${getAssigneeName(task.assigneeId)}`}
                              >
                                <MemberAvatar
                                  fullName={getAssigneeName(task.assigneeId)}
                                  userId={task.assigneeId}
                                  size="small"
                                />
                              </Tooltip>
                              <Text className="text-[11px] font-semibold text-slate-600 mr-2">
                                {getAssigneeName(task.assigneeId)}
                              </Text>
                              <Text className="text-[10px] text-slate-400">
                                <CalendarOutlined /> {task.dueDate}
                              </Text>
                            </Space>
                            <Space>
                              {(task.status === "SUGGESTED" ||
                                task.status === "PENDING") && (
                                <Tooltip title="Confirm task">
                                  <Button
                                    size="small"
                                    shape="circle"
                                    icon={<CheckOutlined />}
                                    className="text-emerald-500 border-emerald-100"
                                    onClick={() => handleConfirmTask(task.id)}
                                  />
                                </Tooltip>
                              )}
                              <Tooltip title="Reject task">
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
                  Push results to Trello & Calendar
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
            <PlusOutlined className="text-indigo-600" /> Add Manual Task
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
            label="Task title"
            rules={[{ required: true, message: "Please enter a title" }]}
          >
            <Input
              placeholder="Example: Update API documentation"
              className="rounded-xl h-10"
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="assigneeId"
              label="Assignee"
              rules={[{ required: true, message: "Select an assignee" }]}
            >
              <Select placeholder="Select members" className="rounded-xl h-10">
                {speakers.map((s) => (
                  <Select.Option key={s.userId} value={s.userId}>
                    <Space>
                      <MemberAvatar
                        fullName={s.name}
                        userId={s.userId}
                        size="small"
                      />
                      {s.name}
                    </Space>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="priority"
              label="Priority"
              initialValue="MEDIUM"
            >
              <Select className="rounded-xl h-10">
                <Select.Option value="HIGH">High</Select.Option>
                <Select.Option value="MEDIUM">Medium</Select.Option>
                <Select.Option value="LOW">Low</Select.Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item name="dueDate" label="Deadline" initialValue={dayjs()}>
            <DatePicker className="w-full rounded-xl h-10" />
          </Form.Item>

          <div className="flex justify-end gap-2 mt-6">
            <Button
              onClick={() => setIsAddTaskModalVisible(false)}
              className="rounded-xl h-10 px-6"
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              className="bg-indigo-600 rounded-xl h-10 px-8 shadow-md"
            >
              Add
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ReviewAI;
