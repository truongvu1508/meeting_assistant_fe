import React from "react";
import { Steps, Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";

const MeetingSteps = ({ current = 0, loadingStep = null }) => {
  const stepsItems = [
    { title: "Upload & Info", description: "Details" },
    { title: "AI Processing", description: "Speech to Text" },
    { title: "Speaker Mapping", description: "Identity" },
    { title: "AI Analyzing", description: "Extract Summary & Tasks" },
    { title: "Review AI", description: "Insights" },
  ];

  const items = stepsItems.map((item, index) => {
    const isStepLoading = loadingStep === index;
    return {
      title: item.title,
      description: item.description,
      icon: isStepLoading ? (
        <Spin
          indicator={
            <LoadingOutlined
              style={{ fontSize: 18, color: "#4F46E5" }}
              spin
            />
          }
        />
      ) : undefined,
    };
  });

  return (
    <Steps
      current={current}
      items={items}
      className="custom-steps"
    />
  );
};

export default MeetingSteps;
