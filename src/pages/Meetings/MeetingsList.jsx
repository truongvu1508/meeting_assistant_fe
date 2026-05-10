import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { Button } from 'antd';

const MeetingsList = () => {
  const navigate = useNavigate();

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Cuộc họp</h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">Quản lý và xem lại các bản ghi cuộc họp của bạn.</p>
        </div>
        <Button 
          type="primary" 
          size="large"
          icon={<PlusOutlined />}
          onClick={() => navigate('/meetings/new')}
          className="bg-indigo-600 hover:bg-indigo-700 h-12 px-6 rounded-xl flex items-center border-none shadow-lg shadow-indigo-200 font-bold transition-all hover:scale-[1.02]"
        >
          Tạo cuộc họp mới
        </Button>
      </div>

      <div className="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center mb-6">
          <VideoCameraOutlined className="text-3xl text-slate-300" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Chưa có cuộc họp nào</h3>
        <p className="text-slate-500 max-w-xs mb-8">
          Bắt đầu ghi âm hoặc tải lên bản ghi để nhận được tóm tắt và danh sách công việc từ AI.
        </p>
        <Button 
          type="default" 
          onClick={() => navigate('/meetings/new')}
          className="h-11 px-8 rounded-xl border-slate-200 text-slate-600 font-semibold hover:border-indigo-400 hover:text-indigo-600"
        >
          Tải lên bản ghi đầu tiên
        </Button>
      </div>
    </div>
  );
};

export default MeetingsList;

