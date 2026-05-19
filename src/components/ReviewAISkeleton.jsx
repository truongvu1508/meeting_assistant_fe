import React from "react";
import { Skeleton, Card, Space } from "antd";

const ReviewAISkeleton = () => {
  return (
    <>
      {/* Left Column Skeleton */}
      <div className="lg:col-span-7 space-y-6">
        <Card
          title={
            <Space className="animate-pulse">
              <Skeleton.Avatar
                active
                size="small"
                shape="square"
                style={{ width: 24, height: 24, borderRadius: 6, minWidth: 24 }}
              />
              <Skeleton.Input
                active
                style={{ width: 140, height: 20, borderRadius: 6 }}
              />
            </Space>
          }
          className="rounded-3xl border-slate-200"
          variant="borderless"
        >
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 italic space-y-2">
            <Skeleton active paragraph={{ rows: 3 }} title={false} />
          </div>

          <div className="mt-8">
            <div className="mb-4">
              <Skeleton.Input
                active
                style={{ width: 100, height: 16, borderRadius: 4 }}
              />
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3 items-start animate-pulse">
                  <Skeleton.Avatar
                    active
                    size="small"
                    shape="circle"
                    style={{ width: 18, height: 18, minWidth: 18 }}
                  />
                  <Skeleton.Input
                    active
                    style={{ width: 250, height: 16 }}
                  />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Right Column Skeleton */}
      <div className="lg:col-span-5 space-y-6">
        <Card
          title={
            <Space className="animate-pulse">
              <Skeleton.Avatar
                active
                size="small"
                shape="square"
                style={{ width: 24, height: 24, borderRadius: 6, minWidth: 24 }}
              />
              <Skeleton.Input
                active
                style={{ width: 160, height: 20, borderRadius: 6 }}
              />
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
                  <Skeleton.Input
                    active
                    style={{ width: 60, height: 22 }}
                  />
                  <Skeleton.Input
                    active
                    style={{ width: 120, height: 18 }}
                  />
                </div>
                <Skeleton active paragraph={{ rows: 2 }} title={false} />
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
                  <Space>
                    <Skeleton.Avatar active size="small" shape="circle" />
                    <Skeleton.Input
                      active
                      style={{ width: 80, height: 14 }}
                    />
                  </Space>
                  <Skeleton.Input
                    active
                    style={{ width: 85, height: 14 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
};

export default ReviewAISkeleton;
