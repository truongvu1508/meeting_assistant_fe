import React, { useState } from "react";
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
  Steps,
  Badge,
  Input,
  Select,
  DatePicker,
  Modal,
  Form,
} from "antd";
import dayjs from "dayjs";
import "./Meetings.css";

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

const ReviewAI = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [addTaskForm] = Form.useForm();

  const [summary, setSummary] = useState({
    content:
      "Cuộc họp tập trung vào việc xử lý các lỗ hổng bảo mật được phát hiện sau đợt Pentest vừa qua và lộ trình chuyển đổi toàn bộ hạ tầng từ Monolithic sang Microservices trên AWS. Nhóm kỹ thuật đã thống nhất việc áp dụng kiến trúc Event-Driven sử dụng RabbitMQ để giảm độ trễ giữa các service và triển khai Redis Sentinel để đảm bảo tính sẵn sàng cao cho tầng Cache. Ngoài ra, việc tích hợp CI/CD tự động bằng Jenkins sẽ được ưu tiên hoàn thiện trong Sprint này để rút ngắn thời gian Deployment.",
    keyPoints: [
      "Triển khai xác thực đa nhân tố (MFA) và OAuth2 cho toàn bộ hệ thống nội bộ.",
      "Tái cấu trúc Database: Chuyển đổi các bảng lớn sang phân vùng (Partitioning) để tối ưu truy vấn.",
      "Thiết lập Monitor tập trung bằng Prometheus và Grafana cho cụm Kubernetes.",
      "Xây dựng API Gateway sử dụng Kong để quản lý Rate Limiting và Load Balancing.",
      "Đào tạo nội bộ về chuẩn Coding Secure (OWASP Top 10) cho team Frontend.",
    ],
  });
  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [tempSummary, setTempSummary] = useState("");

  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: "Migrate Auth-Service sang kiến trúc Microservices",
      assignee: "Lê Hoàng Nam",
      status: "SUGGESTED",
      priority: "HIGH",
      dueDate: "2026-05-18",
    },
    {
      id: 2,
      title: "Thiết lập Pipeline CI/CD tự động trên môi trường Staging",
      assignee: "Trần Minh Tâm",
      status: "CONFIRMED",
      priority: "MEDIUM",
      dueDate: "2026-05-22",
    },
    {
      id: 3,
      title: "Viết Unit Test cho module thanh toán (Coverage > 80%)",
      assignee: "Nguyễn Trường Vũ",
      status: "SUGGESTED",
      priority: "MEDIUM",
      dueDate: "2026-05-20",
    },
    {
      id: 4,
      title: "Fix bug rò rỉ bộ nhớ (Memory Leak) trên Production",
      assignee: "Lê Hoàng Nam",
      status: "SUGGESTED",
      priority: "HIGH",
      dueDate: "2026-05-12",
    },
  ]);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [tempTask, setTempTask] = useState(null);
  const [isAddTaskModalVisible, setIsAddTaskModalVisible] = useState(false);

  const [speakers] = useState([
    {
      name: "Nguyễn Trường Vũ",
      percent: 40,
      color: "#4F46E5",
      sentiment: "Positive",
      contribution:
        "Tech Lead: Đưa ra quyết định cuối cùng về kiến trúc Microservices và chuẩn bảo mật.",
    },
    {
      name: "Trần Minh Tâm",
      percent: 35,
      color: "#10B981",
      sentiment: "Constructive",
      contribution:
        "DevOps Engineer: Đề xuất giải pháp về CI/CD và Monitoring hạ tầng Kubernetes.",
    },
    {
      name: "Lê Hoàng Nam",
      percent: 25,
      color: "#F59E0B",
      sentiment: "Neutral",
      contribution:
        "Backend Developer: Báo cáo về các khó khăn khi tách database và xử lý legacy code.",
    },
  ]);

  // --- Summary Handlers ---
  const startEditSummary = () => {
    setTempSummary(summary.content);
    setIsEditingSummary(true);
  };

  const saveSummary = () => {
    setSummary({ ...summary, content: tempSummary });
    setIsEditingSummary(false);
    message.success("Đã lưu bản tóm tắt!");
  };

  // --- Task Handlers ---
  const handleConfirmTask = (taskId) => {
    setTasks(
      tasks.map((t) => (t.id === taskId ? { ...t, status: "CONFIRMED" } : t)),
    );
    message.success("Task đã được xác nhận!");
  };

  const handleDeleteTask = (taskId) => {
    setTasks(tasks.filter((t) => t.id !== taskId));
    message.info("Đã loại bỏ task.");
  };

  const startEditTask = (task) => {
    setEditingTaskId(task.id);
    setTempTask({ ...task });
  };

  const saveEditedTask = () => {
    setTasks(tasks.map((t) => (t.id === editingTaskId ? tempTask : t)));
    setEditingTaskId(null);
    setTempTask(null);
    message.success("Đã cập nhật task!");
  };

  const showAddTaskModal = () => {
    addTaskForm.resetFields();
    setIsAddTaskModalVisible(true);
  };

  const handleAddTask = (values) => {
    const newTask = {
      ...values,
      id: Date.now(),
      dueDate: values.dueDate.format("YYYY-MM-DD"),
      status: "SUGGESTED",
    };
    setTasks([...tasks, newTask]);
    setIsAddTaskModalVisible(false);
    message.success("Đã thêm task mới!");
  };

  const handleFinalize = () => {
    Modal.confirm({
      title: "Hoàn tất đánh giá?",
      content:
        "Sau khi hoàn tất, các dữ liệu sẽ được lưu chính thức vào hệ thống.",
      okText: "Hoàn tất",
      onOk: () => {
        message.success("Đã lưu kết quả phân tích!");
        navigate(`/meetings`);
      },
    });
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
            <Button icon={<SyncOutlined />}>Regenerate</Button>
            <Button
              type="primary"
              icon={<CheckOutlined />}
              className="bg-indigo-600 border-none px-6"
              onClick={handleFinalize}
            >
              Finalize Review
            </Button>
          </Space>
        </div>
      </div>

      <div className="max-w-4xl mx-auto mb-12">
        <Steps
          current={3}
          items={[
            { title: "Upload & Info", content: "Details" },
            { title: "AI Processing", content: "Analysis" },
            { title: "Speaker Mapping", content: "Identity" },
            { title: "Review AI", content: "Insights" },
          ]}
          className="custom-steps"
        />
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 px-8">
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
                            value={tempTask.assignee}
                            onChange={(val) =>
                              setTempTask({ ...tempTask, assignee: val })
                            }
                            className="text-[11px] w-1/2 rounded-md"
                            placeholder="Chọn người"
                          >
                            {speakers.map((s) => (
                              <Select.Option key={s.name} value={s.name}>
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
                            ))}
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
                          <Tooltip title={`Assignee: ${task.assignee}`}>
                            <Avatar
                              size="small"
                              className="bg-indigo-100 text-indigo-600 text-[10px]"
                            >
                              {task.assignee[0]}
                            </Avatar>
                          </Tooltip>
                          <Text className="text-[11px] font-semibold text-slate-600 mr-2">
                            {task.assignee}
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
              className="h-12 bg-white text-[#1F108E] font-black rounded-xl border-none"
            >
              Sync Now
            </Button>
          </Card>
        </div>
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
              name="assignee"
              label="Người phụ trách"
              rules={[{ required: true, message: "Chọn người phụ trách" }]}
            >
              <Select placeholder="Chọn thành viên" className="rounded-xl h-10">
                {speakers.map((s) => (
                  <Select.Option key={s.name} value={s.name}>
                    <Space>
                      <Avatar size="small" style={{ backgroundColor: s.color }}>
                        {s.name[0]}
                      </Avatar>
                      {s.name}
                    </Space>
                  </Select.Option>
                ))}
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
