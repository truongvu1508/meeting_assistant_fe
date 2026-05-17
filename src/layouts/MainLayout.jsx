import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout, setUser } from "../redux/slices/authSlice";
import { getMeAPI } from "../api/auth";
import { Button, Input, Badge, Avatar, Dropdown, Spin } from "antd";
import {
  AudioOutlined,
  VideoCameraOutlined,
  TeamOutlined,
  SettingOutlined,
  QuestionCircleOutlined,
  LogoutOutlined,
  SearchOutlined,
  BellOutlined,
  HistoryOutlined,
  UserOutlined,
  DashboardOutlined,
  LoadingOutlined,
} from "@ant-design/icons";

const MainLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [initializing, setInitializing] = useState(true);
  const initializedRef = React.useRef(false);

  useEffect(() => {
    const initUser = async () => {
      if (initializedRef.current) return;
      initializedRef.current = true;

      try {
        const res = await getMeAPI();
        if (res && res.id) {
          dispatch(setUser(res));
        } else {
          navigate("/login");
        }
      } catch (error) {
        console.error("Failed to initialize user session:", error);
        if (error.status === 401 || error.status === 404) {
          dispatch(logout());
          navigate("/login");
        }
      } finally {
        setInitializing(false);
      }
    };

    if (!user || !user.company_id) {
      initUser();
    } else {
      setInitializing(false);
    }
  }, [dispatch, navigate, user]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const menuItems = [
    { label: "Dashboard", path: "/", icon: <DashboardOutlined /> },
    { label: "Meetings", path: "/meetings", icon: <VideoCameraOutlined /> },
    { label: "Members", path: "/members", icon: <TeamOutlined /> },
    { label: "Settings", path: "/settings", icon: <SettingOutlined /> },
  ];

  const userMenuItems = [
    {
      key: "1",
      label: "Profile",
      icon: <UserOutlined />,
    },
    {
      key: "2",
      label: "Logout",
      icon: <LogoutOutlined />,
      onClick: handleLogout,
    },
  ];

  if (initializing) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#f8f9ff]">
        <Spin
          indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />}
          className="text-indigo-600 mb-4"
        />
        <p className="text-slate-400 font-bold animate-pulse">
          Initializing Secure Session...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9ff]">
      {/* SideNavBar */}
      <aside className="w-64 h-screen fixed left-0 top-0 bg-[#0f172a] flex flex-col py-6 z-50 shadow-2xl">
        <div className="px-6 mb-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <AudioOutlined className="text-white text-xl" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">
              MeetingAI
            </h1>
            <p className="text-[10px] text-indigo-300 uppercase tracking-widest font-bold">
              Enterprise Hub
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-2 px-3">
          {menuItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== "/" && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? "bg-indigo-600/20 text-white border-l-4 border-cyan-500"
                    : "text-indigo-300 hover:bg-indigo-900/40 hover:text-white"
                }`}
              >
                <span
                  className={`text-lg mr-3 transition-colors ${isActive ? "text-cyan-400" : "group-hover:text-white"}`}
                >
                  {item.icon}
                </span>
                <span className="font-semibold tracking-wide">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-1 border-t border-indigo-900/50 pt-6 px-3">
          <Link
            to="/help"
            className="flex items-center px-4 py-3 text-indigo-300 hover:bg-indigo-900/40 hover:text-white rounded-xl transition-all"
          >
            <QuestionCircleOutlined className="mr-3 text-lg" />
            <span className="font-medium">Help Center</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-all"
          >
            <LogoutOutlined className="mr-3 text-lg" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="ml-64 flex flex-col min-h-screen">
        {/* TopNavBar */}
        <header className="h-16 bg-white/70 backdrop-blur-md sticky top-0 border-b border-slate-200/60 flex items-center justify-between px-8 z-40">
          <div className="flex-1 max-w-md">
            <Input
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Search meetings, tasks..."
              className="bg-slate-100/50 hover:bg-slate-100 focus:bg-white transition-all rounded-xl py-2 px-4 border border-slate-300"
            />
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <Badge count={3} size="small" offset={[-2, 2]}>
                <Button
                  type="text"
                  icon={<BellOutlined className="text-slate-500 text-lg" />}
                  className="hover:text-indigo-600 transition-colors flex items-center justify-center"
                />
              </Badge>
              <Button
                type="text"
                icon={<HistoryOutlined className="text-slate-500 text-lg" />}
                className="hover:text-indigo-600 transition-colors flex items-center justify-center"
              />
            </div>

            <div className="h-8 w-[1px] bg-slate-200"></div>

            <Dropdown
              menu={{ items: userMenuItems }}
              trigger={["click"]}
              placement="bottomRight"
            >
              <div className="flex items-center gap-3 cursor-pointer group">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-indigo-950 leading-none mb-1">
                    {user?.company_name || "Organization"}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Premium Plan
                  </p>
                </div>
                <Avatar
                  size={40}
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.full_name || user?.email}`}
                  className="border-2 border-white shadow-sm group-hover:border-indigo-200 transition-all"
                />
              </div>
            </Dropdown>
          </div>
        </header>

        {/* Dashboard Canvas */}
        <div className="flex-1 p-1 overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
