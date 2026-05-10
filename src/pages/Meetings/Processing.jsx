import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LoadingOutlined,
  AudioOutlined,
  FileSearchOutlined,
  BulbOutlined,
  CheckCircleFilled,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { Steps, Spin, Typography, Card, Button } from "antd";
import "./Meetings.css";

const { Title, Text } = Typography;

const Processing = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);

  // mock call AI Analysis API
  useEffect(() => {
    const timers = [
      setTimeout(() => setCurrentStep(1), 3000), // Sau 3s chuyển sang Bước 2
      setTimeout(() => setCurrentStep(2), 7000), // Sau 7s chuyển sang Bước 3
      setTimeout(() => {
        setCurrentStep(3);
        // Sau khi xong hết thì tự động chuyển sang trang Review AI
        setTimeout(() => navigate(`/meetings/${id}/transcript`), 1500);
      }, 10000),
    ];

    return () => timers.forEach((t) => clearTimeout(t));
  }, [id, navigate]);

  const processingSteps = [
    {
      title: "Transcription",
      content: "Chuyển đổi giọng nói thành văn bản",
      icon:
        currentStep === 0 ? (
          <Spin indicator={<LoadingOutlined style={{ fontSize: 18 }} spin />} />
        ) : null,
    },
    {
      title: "AI Analysis",
      content: "Tóm tắt nội dung & phân tích ngữ cảnh",
      icon:
        currentStep === 1 ? (
          <Spin indicator={<LoadingOutlined style={{ fontSize: 18 }} spin />} />
        ) : null,
    },
    {
      title: "Task Extraction",
      content: "Trích xuất các đầu việc cần làm",
      icon:
        currentStep === 2 ? (
          <Spin indicator={<LoadingOutlined style={{ fontSize: 18 }} spin />} />
        ) : null,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Sticky Header Area */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20 px-8 py-4 mb-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(-1)}
              className="border-none shadow-none bg-slate-50 hover:bg-slate-100"
            />
            <div>
              <Title level={4} style={{ margin: 0, fontWeight: 800 }}>
                AI Processing...
              </Title>
              <Text type="secondary" className="text-xs">
                Vui lòng không đóng trình duyệt
              </Text>
            </div>
          </div>
        </div>
      </div>
      {/* Steps */}
      <div className="max-w-4xl mx-auto mb-12">
        <Steps
          current={1}
          items={[
            { title: "Upload & Info", content: "Details" },
            { title: "AI Processing", content: "Analysis" },
            { title: "Speaker Mapping", content: "Identity" },
            { title: "Review AI", content: "Insights" },
          ]}
          className="custom-steps"
        />
      </div>

      <div className="flex flex-col items-center justify-center py-10">
        <div className="max-w-2xl w-full text-center">
          {/* Central Animation */}
          <div className="mb-12">
            <div className="relative inline-block">
              <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-xl border border-slate-100">
                <Spin
                  indicator={
                    <LoadingOutlined
                      style={{ fontSize: 48, color: "#4F46E5" }}
                      spin
                    />
                  }
                />
              </div>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                <AudioOutlined className="text-xl" />
              </div>
            </div>
          </div>

          <Title level={3} className="mb-2 font-black text-slate-800">
            {currentStep === 3
              ? "Analysis Completed!"
              : "AI is Analyzing Your Meeting..."}
          </Title>
          <Text type="secondary" className="block mb-10 text-base">
            Vui lòng đợi trong giây lát. Hệ thống đang xử lý dữ liệu cuộc họp
            của bạn.
          </Text>

          {/* Progress Steps */}
          <Card
            className="rounded-2xl border-slate-200 shadow-sm text-left"
            variant="borderless"
          >
            <Steps
              direction="vertical"
              current={currentStep}
              items={processingSteps.map((step, idx) => ({
                ...step,
                status:
                  currentStep > idx
                    ? "finish"
                    : currentStep === idx
                      ? "process"
                      : "wait",
                icon:
                  currentStep > idx ? (
                    <CheckCircleFilled className="text-emerald-500 text-lg" />
                  ) : (
                    step.icon
                  ),
              }))}
            />
          </Card>

          {/* Pro Tip */}
          <div className="mt-10 p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 flex items-start gap-4 text-left">
            <BulbOutlined className="text-indigo-500 text-xl mt-1" />
            <p className="text-sm text-indigo-800/80 font-medium leading-relaxed">
              <span className="font-bold">Bạn biết không?</span> Công nghệ
              Diarization của chúng tôi có thể phân biệt chính xác từng người
              nói ngay cả khi họ nói chồng chéo lên nhau.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Processing;
