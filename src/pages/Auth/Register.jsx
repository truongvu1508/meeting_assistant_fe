import React from 'react';
import { Card, Button } from 'antd';
import { UserAddOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';

const Register = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <Card className="w-full max-w-md text-center shadow-xl border-none rounded-3xl p-6">
        <div className="w-16 h-16 bg-cyan-500 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-cyan-200">
          <UserAddOutlined style={{ fontSize: 32 }} />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Register Page</h1>
        <p className="text-gray-500 mb-8">Tính năng đăng ký đang được xây dựng.</p>
        
        <div className="p-10 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/50 mb-8">
          <p className="text-gray-400">Coming Soon...</p>
        </div>

        <Link to="/login">
          <Button type="default" block size="large" className="rounded-xl h-12 font-medium">
            Quay lại Đăng nhập
          </Button>
        </Link>
      </Card>
    </div>
  );
};

export default Register;
