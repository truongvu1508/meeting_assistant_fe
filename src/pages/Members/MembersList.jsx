import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Table, Button, Tag, Avatar, Input, Select, Space,
  Typography, Card, Tooltip, message,
} from 'antd';
import {
  UserAddOutlined, SearchOutlined,
  DownloadOutlined, CheckCircleFilled, WarningFilled,
  CloseCircleFilled, EditOutlined, DeleteOutlined,
  TeamOutlined, AudioOutlined, RobotOutlined,
} from '@ant-design/icons';
import { getAllMembersAPI } from '../../api/company';

const { Title, Text } = Typography;

const ROLE_COLORS = {
  owner:   'purple',
  admin:   'red',
  member:  'blue',
};

const AVATAR_COLORS = [
  '#1f108e', '#3730a3', '#0052CC', '#0369a1',
  '#047857', '#b45309', '#be123c', '#6d28d9',
];

// ── Voice Status Tag ──────────────────────────────────────────────────────────
const VoiceStatusTag = ({ embedding }) => {
  if (embedding)
    return <Tag icon={<CheckCircleFilled />} color="success">Đủ samples</Tag>;
  return <Tag icon={<CloseCircleFilled />} color="error">Chưa upload</Tag>;
};

// ── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ title, value, icon, color, suffix }) => (
  <Card
    size="small"
    style={{ borderRadius: 12, border: '1px solid #f0eef9', flex: 1 }}
    styles={{ body: { padding: '16px 20px' } }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        background: `${color}18`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18, color,
      }}>
        {icon}
      </div>
      <div>
        <Text type="secondary" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>
          {title}
        </Text>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <Title level={3} style={{ margin: 0, color: '#0b1c30', lineHeight: 1.2 }}>
            {value ?? '—'}
          </Title>
          {suffix && <Text type="secondary" style={{ fontSize: 12 }}>{suffix}</Text>}
        </div>
      </div>
    </div>
  </Card>
);

// ── Main Component ────────────────────────────────────────────────────────────
const MembersList = () => {
  const navigate  = useNavigate();
  const { companyId } = useSelector((state) => state.auth);

  const [members,     setMembers]     = useState([]);
  const [total,       setTotal]       = useState(0);
  const [loading,     setLoading]     = useState(false);
  const [search,      setSearch]      = useState('');
  const [roleFilter,  setRoleFilter]  = useState(undefined);
  const [activeTab,   setActiveTab]   = useState('all');
  const [page,        setPage]        = useState(1);
  const [pageSize,    setPageSize]    = useState(10);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        page_size: pageSize,
        ...(companyId  && { company_id: companyId }),
        ...(search     && { search }),
        ...(roleFilter && { role: roleFilter }),
      };
      const res = await getAllMembersAPI(params);
      console.log(res);
      setMembers(res.items ?? []);
      setTotal(res.total ?? 0);
    } catch (err) {
      message.error('Không thể tải danh sách thành viên.');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, roleFilter, companyId]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  // Reset page khi filter thay đổi
  useEffect(() => { setPage(1); }, [search, roleFilter, activeTab]);

  // ── Tab filter ─────────────────────────────────────────────────────────────
  const handleTab = (tab) => {
    setActiveTab(tab);
    if (tab === 'admin')  setRoleFilter('admin');
    else if (tab === 'member') setRoleFilter('member');
    else setRoleFilter(undefined);
  };

  // ── Stats from current data ────────────────────────────────────────────────
  const withEmbedding    = members.filter((m) => m.voice_embedding).length;
  const withoutEmbedding = members.filter((m) => !m.voice_embedding).length;

  // ── Columns ────────────────────────────────────────────────────────────────
  const columns = [
    {
      title: 'HỌ TÊN & EMAIL',
      key: 'name',
      render: (_, record) => {
        const initials = record.full_name
          ?.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
        const colorIdx = record.id?.charCodeAt(0) % AVATAR_COLORS.length ?? 0;
        return (
          <Space>
            <Avatar
              size={38}
              style={{ background: AVATAR_COLORS[colorIdx], fontWeight: 700, fontSize: 13 }}
            >
              {initials}
            </Avatar>
            <div>
              <Text strong style={{ display: 'block', color: '#0b1c30' }}>
                {record.full_name}
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {record.google_email || '—'}
              </Text>
            </div>
          </Space>
        );
      },
    },
    {
      title: 'CHỨC VỤ',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={ROLE_COLORS[role] || 'default'} style={{ borderRadius: 20, fontWeight: 500 }}>
          {role}
        </Tag>
      ),
    },
    {
      title: 'VOICE ENROLLMENT',
      key: 'voice',
      render: (_, record) => <VoiceStatusTag embedding={record.voice_embedding} />,
    },
    {
      title: 'NGÀY THÊM',
      dataIndex: 'joined_at',
      key: 'joined_at',
      render: (date) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {date ? new Date(date).toLocaleDateString('vi-VN') : '—'}
        </Text>
      ),
    },
    {
      title: 'HÀNH ĐỘNG',
      key: 'actions',
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text" size="small" icon={<EditOutlined />}
              style={{ color: '#1f108e' }}
              onClick={() => navigate(`/members/${record.id}/edit`)}
            />
          </Tooltip>
          <Tooltip title="Xóa">
            <Button
              type="text" size="small" icon={<DeleteOutlined />}
              danger
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: '24px', background: '#f8f7ff', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <Title level={2} style={{ margin: 0, color: '#0b1c30' }}>Thành viên hệ thống</Title>
          <Text type="secondary">Quản lý và cấp quyền truy cập cho đội ngũ của bạn.</Text>
        </div>
        <Button
          type="primary"
          icon={<UserAddOutlined />}
          size="large"
          onClick={() => navigate('/members/add')}
          style={{
            background: '#1f108e', borderColor: '#1f108e',
            borderRadius: 10, fontWeight: 600, height: 44,
          }}
        >
          Thêm thành viên
        </Button>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <StatCard title="Tổng thành viên" value={total}          icon={<TeamOutlined />}  color="#1f108e" />
        <StatCard title="Đủ samples"      value={withEmbedding}   icon={<AudioOutlined />} color="#16a34a" />
        <StatCard title="Thiếu samples"   value={withoutEmbedding} icon={<WarningFilled />} color="#d97706" />
        <StatCard title="AI Insight"      value={98} suffix="%"   icon={<RobotOutlined />} color="#0052CC" />
      </div>

      {/* Table Card */}
      <Card
        style={{ borderRadius: 16, border: '1px solid #f0eef9' }}
        styles={{ body: { padding: 0 } }}
      >
        {/* Toolbar */}
        <div style={{
          padding: '16px 20px',
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', gap: 12,
          borderBottom: '1px solid #f0eef9',
        }}>
          <Space wrap>
            <Input
              placeholder="Tìm kiếm thành viên..."
              prefix={<SearchOutlined style={{ color: '#aaa7b8' }} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
              style={{ width: 260, borderRadius: 8 }}
            />
            <Select
              value={roleFilter}
              onChange={setRoleFilter}
              allowClear
              placeholder="Chức vụ"
              style={{ width: 160 }}
              options={[
                { value: 'owner',  label: 'Owner' },
                { value: 'admin',  label: 'Admin' },
                { value: 'member', label: 'Member' },
              ]}
            />
          </Space>
          <Tooltip title="Xuất danh sách">
            <Button icon={<DownloadOutlined />} style={{ borderRadius: 8 }}>Xuất</Button>
          </Tooltip>
        </div>

        {/* Tabs */}
        <div style={{ padding: '12px 20px 0', display: 'flex', gap: 8 }}>
          {[
            { key: 'all',    label: 'Tất cả' },
            { key: 'admin',  label: 'Quản trị viên' },
            { key: 'member', label: 'Nhân viên' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => handleTab(key)}
              style={{
                padding: '6px 16px', borderRadius: 20, border: 'none',
                cursor: 'pointer', fontSize: 13, fontWeight: 500,
                background: activeTab === key ? '#1f108e' : 'transparent',
                color: activeTab === key ? 'white' : '#777584',
                transition: 'all 0.2s',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={members}
          rowKey="id"
          loading={loading}
          style={{ padding: '8px 0' }}
          pagination={{
            current: page,
            pageSize,
            total,
            onChange: (p, ps) => { setPage(p); setPageSize(ps); },
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (t) => `Tổng ${t} thành viên`,
            style: { padding: '12px 20px' },
          }}
          rowClassName={() => 'member-row'}
        />
      </Card>

      <style>{`
        .member-row:hover td { background: #f5f4fb !important; }
        .ant-table-thead > tr > th {
          background: #fafafa !important;
          color: #777584 !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          letter-spacing: 0.5px !important;
        }
      `}</style>
    </div>
  );
};

export default MembersList;