import React from "react";
import { Skeleton, Button, Space } from "antd";
import {
  PlayCircleFilled,
  StepBackwardOutlined,
  StepForwardOutlined,
} from "@ant-design/icons";

const TranscriptMappingSkeleton = () => {
  return (
    <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Column Skeleton */}
      <div className="lg:col-span-8">
        <div className="flex justify-between items-center mb-4">
          <Skeleton.Input
            active
            style={{ width: 120, height: 24, borderRadius: 6 }}
          />
          <Skeleton.Button
            active
            style={{ width: 100, height: 32, borderRadius: 10 }}
          />
        </div>

        {/* Audio Bar Skeleton */}
        <div className="mb-6 flex items-center gap-6">
          <Button
            type="primary"
            shape="circle"
            size="large"
            disabled
            icon={<PlayCircleFilled />}
            className="bg-indigo-200 border-none flex-shrink-0"
          />
          <div className="flex-1 space-y-2">
            <Skeleton.Button
              active
              block
              style={{ height: 12, borderRadius: 6 }}
            />
            <div className="flex justify-between -mt-1">
              <Skeleton.Input active style={{ width: 40, height: 12 }} />
              <Skeleton.Input active style={{ width: 40, height: 12 }} />
            </div>
          </div>
          <Space className="flex-shrink-0">
            <Button
              disabled
              icon={<StepBackwardOutlined />}
              className="border-none bg-slate-50 rounded-lg text-slate-300"
            />
            <Button
              disabled
              icon={<StepForwardOutlined />}
              className="border-none bg-slate-50 rounded-lg text-slate-300"
            />
          </Space>
        </div>

        <div className="mb-4">
          <Skeleton.Input
            active
            style={{ width: 140, height: 24, borderRadius: 6 }}
          />
        </div>

        {/* Transcript Skeletons */}
        <div className="bg-white p-5 rounded-[12px] border border-slate-100 shadow-sm max-h-[600px] overflow-y-auto custom-scrollbar space-y-2 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex gap-4 p-4 rounded-[12px] border border-transparent"
            >
              <div className="flex-shrink-0 pt-1">
                <Skeleton.Avatar
                  active
                  size={42}
                  shape="circle"
                  className="shadow-sm border-2 border-white ring-1 ring-neutral-100"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex justify-between items-center mb-1.5 px-1">
                  <Space size={10}>
                    <Skeleton.Input
                      active
                      style={{ width: 100, height: 16 }}
                    />
                    <Skeleton.Input
                      active
                      style={{ width: 60, height: 12 }}
                    />
                  </Space>
                </div>
                {/* Chat Bubble Box */}
                <div className="p-5 rounded-tr-[16px] rounded-br-[16px] rounded-bl-[16px] rounded-tl-[4px] border border-primary-100 bg-white shadow-sm space-y-2">
                  <Skeleton active paragraph={{ rows: 2 }} title={false} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column Skeleton */}
      <div className="lg:col-span-4">
        <div className="sticky top-28">
          <div className="mb-6 space-y-2 flex flex-col">
            <Skeleton.Input
              active
              style={{ width: 150, height: 24, borderRadius: 6 }}
            />
            <Skeleton.Input
              active
              style={{ width: 280, height: 16, borderRadius: 4 }}
            />
          </div>

          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-[12px] border-1 border-slate-100 bg-white p-5 shadow-sm transition-all animate-pulse"
              >
                <div className="flex justify-between items-start mb-4">
                  <Space>
                    <Skeleton.Avatar
                      active
                      size="large"
                      shape="square"
                      className="rounded-xl"
                    />
                    <div className="space-y-1">
                      <Skeleton.Input
                        active
                        style={{ width: 90, height: 16 }}
                      />
                      <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                        <Skeleton.Input
                          active
                          style={{ width: 60, height: 10 }}
                        />
                      </div>
                    </div>
                  </Space>
                  <Skeleton.Input
                    active
                    style={{ width: 80, height: 20, borderRadius: 9999 }}
                  />
                </div>

                <div className="mb-4 space-y-2 flex flex-col">
                  <Skeleton.Input active style={{ width: 80, height: 12 }} />
                  <Skeleton.Button
                    active
                    block
                    style={{ height: 40, borderRadius: 12 }}
                  />
                </div>

                <div className="bg-white/50 p-3 rounded-2xl border border-slate-100 space-y-1">
                  <div className="flex justify-between items-center mb-1">
                    <Skeleton.Input
                      active
                      style={{ width: 60, height: 10 }}
                    />
                    <Skeleton.Input
                      active
                      style={{ width: 30, height: 10 }}
                    />
                  </div>
                  <Skeleton.Button
                    active
                    block
                    style={{ height: 8, borderRadius: 4 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranscriptMappingSkeleton;
