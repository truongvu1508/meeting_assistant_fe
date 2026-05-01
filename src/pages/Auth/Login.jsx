import React from 'react';
import { Button, Card } from 'antd';
import { LoginOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginSuccess } from '../../redux/slices/authSlice';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleMockLogin = () => {
    dispatch(loginSuccess({
      user: { name: 'Admin User', email: 'admin@meeting.ai' },
      token: 'mock_token_123'
    }));
    navigate('/');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <Card className="w-full max-w-md text-center shadow-xl border-none rounded-3xl p-6">
        <div className="w-16 h-16 bg-indigo-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-200">
          <LoginOutlined style={{ fontSize: 32 }} />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Login Page</h1>
        <p className="text-gray-500 mb-8">Tính năng đăng nhập đang được xây dựng.</p>
        
        <div className="p-10 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/50 mb-8">
          <p className="text-gray-400">Coming Soon...</p>
        </div>

        <Button 
          type="primary" 
          size="large" 
          block 
          onClick={handleMockLogin}
          className="rounded-xl h-12 font-bold"
        >
          Mock Login (Vào Dashboard)
        </Button>
      </Card>
    </div>
  );
};

export default Login;
