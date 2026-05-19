import React from "react";
import { Button, Skeleton } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";

const MeetingDetailSkeleton = () => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      {/* Skeleton Header Section */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 px-8 py-5">
        <div className="max-w-7xl mx-auto flex justify-between items-center animate-pulse">
          <div className="flex items-center gap-4">
            <Button
              icon={<ArrowLeftOutlined />}
              disabled
              className="border-none bg-slate-50 rounded-xl"
            />
            <div className="space-y-2">
              <Skeleton.Input active style={{ width: 300, height: 24 }} />
              <div className="flex items-center gap-2 mt-1 text-slate-200 text-xs">
                <Skeleton.Input active style={{ width: 125, height: 13 }} />
                <span>|</span>
                <Skeleton.Input active style={{ width: 95, height: 13 }} />
                <span>|</span>
                <Skeleton.Input active style={{ width: 85, height: 13 }} />
              </div>
            </div>
          </div>
        </div>
        <div className="-mx-8 -mb-5 mt-5 px-8">
          <div className="max-w-7xl mx-auto flex gap-8">
            <div className="flex items-center gap-2 py-3.5 px-1 border-b-[3px] border-indigo-600/40">
              <Skeleton.Input
                active
                style={{ width: 100, height: 16, borderRadius: 4 }}
              />
            </div>
            <div className="flex items-center gap-2 py-3.5 px-1 border-b-[3px] border-transparent">
              <Skeleton.Input
                active
                style={{ width: 110, height: 16, borderRadius: 4 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Skeleton Body Container */}
      <div className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Content Skeleton */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-[12px] shadow-sm p-5">
              <div className="flex items-center gap-3 mb-6">
                <Skeleton.Button
                  active
                  size="small"
                  style={{ width: 40, height: 40, borderRadius: 12 }}
                />
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 160, height: 24, borderRadius: 6 }}
                />
              </div>
              <Skeleton active paragraph={{ rows: 4 }} title={false} />

              <div className="mb-4 mt-8">
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 100, height: 16, borderRadius: 4 }}
                />
              </div>
              <Skeleton active paragraph={{ rows: 3 }} title={false} />

              <div className="mb-4 mt-8">
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 100, height: 16, borderRadius: 4 }}
                />
              </div>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton.Button
                    key={i}
                    active
                    size="small"
                    style={{ width: 80, borderRadius: 8 }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Content Skeleton */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-[12px] shadow-sm p-5">
              <div className="flex items-center gap-3 mb-6">
                <Skeleton.Button
                  active
                  size="small"
                  style={{ width: 40, height: 40, borderRadius: 12 }}
                />
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 180, height: 24, borderRadius: 6 }}
                />
              </div>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3"
                  >
                    <div className="flex justify-between">
                      <Skeleton.Input
                        active
                        style={{ width: 50, height: 16 }}
                      />
                      <Skeleton.Input
                        active
                        style={{ width: 70, height: 14 }}
                      />
                    </div>
                    <Skeleton active paragraph={{ rows: 1 }} title={true} />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-[12px] shadow-sm p-5">
              <div className="mb-6">
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 160, height: 24, borderRadius: 6 }}
                />
              </div>
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i}>
                    <div className="flex justify-between mb-2">
                      <Skeleton.Input
                        active
                        style={{ width: 80, height: 14 }}
                      />
                      <Skeleton.Input
                        active
                        style={{ width: 30, height: 14 }}
                      />
                    </div>
                    <Skeleton.Button
                      active
                      block
                      style={{ height: 8, borderRadius: 4 }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeetingDetailSkeleton;
