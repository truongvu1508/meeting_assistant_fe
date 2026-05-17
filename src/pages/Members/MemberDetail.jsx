import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Button, Input, Select, Typography, Tag, Tooltip,
  Progress, message, Spin,
} from 'antd';
import {
  UserOutlined, MailOutlined, IdcardOutlined,
  ProjectOutlined, TeamOutlined, CameraOutlined,
  CheckCircleFilled, LoadingOutlined, DeleteOutlined,
  ReloadOutlined, AudioOutlined, 
  // ShieldCheckOutlined,
  RocketOutlined, InboxOutlined, WarningFilled,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { getMemberByIdAPI, createMemberAPI, updateMemberAPI } from '../../api/company';

const { Title, Text } = Typography;

const MEMBER_ROLES = ['owner', 'admin', 'member'];

const AVATAR_COLORS = [
  '#1f108e', '#3730a3', '#0052CC', '#0369a1',
  '#047857', '#b45309', '#be123c', '#6d28d9',
];

// ── Field components ──────────────────────────────────────────────────────────
const FieldLabel = ({ children, required, optional }) => (
  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#777584', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>
    {children}
    {required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
    {optional && <span style={{ color: '#aaa7b8', fontWeight: 400, marginLeft: 4 }}>(tuỳ chọn)</span>}
  </label>
);

// ── Voice file row ────────────────────────────────────────────────────────────
const VoiceFileRow = ({ file, index, uploading, onRemove, onRetry }) => {
  const statusConfig = {
    done:    { color: '#16a34a', label: 'HOÀN TẤT',     icon: <CheckCircleFilled style={{ color: '#16a34a' }} />,  progress: 100, progressColor: '#16a34a' },
    uploading:{ color: '#1f108e', label: `ĐANG XỬ LÝ ${uploading}%`, icon: <LoadingOutlined style={{ color: '#1f108e' }} />, progress: uploading, progressColor: '#1f108e' },
    error:   { color: '#d97706', label: 'CHẤT LƯỢNG THẤP', icon: <WarningFilled style={{ color: '#d97706' }} />,  progress: 100, progressColor: '#d97706' },
  };

  const s = statusConfig[file.status] || statusConfig.done;
  const ext = file.name?.split('.').pop()?.toUpperCase();

  return (
    <div style={{
      border: `1.5px solid ${file.status === 'error' ? '#fde68a' : '#e0ddf0'}`,
      borderRadius: 10, padding: '10px 14px',
      background: file.status === 'error' ? '#fffbeb' : 'white',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Icon */}
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: file.status === 'error' ? '#fef3c7' : '#eff4ff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <AudioOutlined style={{ color: file.status === 'error' ? '#d97706' : '#1f108e', fontSize: 14 }} />
        </div>

        {/* Name + progress */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text strong style={{ fontSize: 13, color: '#0b1c30', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {file.name}
          </Text>
          <Progress
            percent={s.progress}
            strokeColor={s.progressColor}
            trailColor="#f0eef9"
            showInfo={false}
            size={['100%', 3]}
            style={{ marginTop: 4, marginBottom: 0 }}
          />
          {file.status === 'error' && (
            <Text style={{ fontSize: 11, color: '#d97706' }}>
              Phát hiện nhiều tạp âm, nên tải lên bản thu rõ hơn
            </Text>
          )}
        </div>

        {/* Status + action */}
        <Tag color={file.status === 'error' ? 'warning' : file.status === 'uploading' ? 'processing' : 'success'}
          style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.5, flexShrink: 0 }}>
          {s.label}
        </Tag>
        {file.status === 'error'
          ? <Tooltip title="Thử lại"><Button type="text" size="small" icon={<ReloadOutlined />} onClick={onRetry} /></Tooltip>
          : <Tooltip title="Xoá"><Button type="text" size="small" icon={<DeleteOutlined />} danger onClick={onRemove} /></Tooltip>
        }
      </div>
    </div>
  );
};

// ── Drop zone ─────────────────────────────────────────────────────────────────
const DropZone = ({ onFiles, disabled }) => {
  const inputRef = useRef();
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('audio/'));
    if (files.length) onFiles(files);
  };

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      style={{
        border: `2px dashed ${dragging ? '#1f108e' : '#c4c0f0'}`,
        borderRadius: 12, padding: '28px 20px',
        textAlign: 'center', cursor: disabled ? 'not-allowed' : 'pointer',
        background: dragging ? '#eff4ff' : '#fafafa',
        transition: 'all 0.2s',
      }}
    >
      <input ref={inputRef} type="file" multiple accept="audio/*" hidden
        onChange={(e) => onFiles(Array.from(e.target.files))} />
      <InboxOutlined style={{ fontSize: 32, color: '#1f108e', marginBottom: 8 }} />
      <Text style={{ display: 'block', fontWeight: 600, color: '#0b1c30' }}>
        Tải lên file âm thanh mẫu
      </Text>
      <Text type="secondary" style={{ fontSize: 12 }}>
        Kéo vào 3-5 file âm thanh (MP3, WAV) tại đây hoặc{' '}
        <span style={{ color: '#1f108e', fontWeight: 600 }}>Duyệt file</span>
      </Text>
      <div style={{ marginTop: 8, fontSize: 11, color: '#aaa7b8' }}>
        DUNG LƯỢNG TỐI ĐA: 10MB/FILE • THỜI LƯỢNG TỐI ƯU: 15-30 GIÂY
      </div>
    </div>
  );
};

// ── Main ──────────────────────────────────────────────────────────────────────
const MemberDetail = () => {
  const { id }    = useParams();
  const isEdit    = !!id;
  const navigate  = useNavigate();
  const { user, companyId } = useSelector((s) => s.auth);  

  const [loading,  setLoading]  = useState(isEdit);
  const [saving,   setSaving]   = useState(false);
  const [avatar,   setAvatar]   = useState(null);
  const [preview,  setPreview]  = useState(null);
  const avatarRef = useRef();

  const [form, setForm] = useState({
    fullName: '', googleEmail: '', role: '',
    trelloUserId: '', trelloUsername: '',
  });
  const [voiceFiles, setVoiceFiles] = useState([]); // [{ name, file, status }]

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  // ── Load member nếu edit mode ─────────────────────────────────────────────
  useEffect(() => {
    if (!isEdit) return;
    getMemberByIdAPI(id)
      .then((res) => {
        const m = res;
        setForm({
          fullName:      m.full_name      || '',
          googleEmail:   m.google_email   || '',
          role:          m.role           || '',
          trelloUserId:  m.trello_user_id || '',
          trelloUsername: m.trello_username || '',
        });
        if (m.avatar_url) setPreview(m.avatar_url);
      })
      .catch(() => message.error('Không thể tải thông tin thành viên.'))
      .finally(() => setLoading(false));
  }, [id]);

  // ── Avatar ────────────────────────────────────────────────────────────────
  const handleAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const initials = form.fullName
    ? form.fullName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : null;

  const avatarBg = AVATAR_COLORS[(form.fullName?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

  // ── Voice files ───────────────────────────────────────────────────────────
  const handleVoiceFiles = (files) => {
    const newFiles = files.slice(0, 5 - voiceFiles.length).map((f) => ({
      name: f.name, file: f, status: 'done',
    }));
    setVoiceFiles((p) => [...p, ...newFiles]);
  };

  const removeVoice = (i) => setVoiceFiles((p) => p.filter((_, idx) => idx !== i));

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!form.fullName.trim()) return message.error('Vui lòng nhập họ tên.');
    if (!form.role)            return message.error('Vui lòng chọn chức vụ.');

    setSaving(true);
    try {
      const fd = new FormData();
      if (!isEdit) {
        fd.append('company_id', companyId);
        fd.append('account_id', user.id);
      }
      fd.append('full_name', form.fullName.trim());
      fd.append('role',      form.role);
      if (form.googleEmail)   fd.append('google_email',    form.googleEmail.trim());
      if (form.trelloUserId)  fd.append('trello_user_id',  form.trelloUserId.trim());
      if (form.trelloUsername) fd.append('trello_username', form.trelloUsername.trim());
      if (avatar) fd.append('avatar_file', avatar);

      const VOICE_KEYS = ['voice_file_1', 'voice_file_2', 'voice_file_3'];
      voiceFiles.forEach(({ file }, i) => {
        if (i < 3 && file) fd.append(VOICE_KEYS[i], file);
      });

      if (isEdit) await updateMemberAPI(id, fd);
      else        await createMemberAPI(fd);

      message.success(isEdit ? 'Cập nhật thành công!' : 'Thêm thành viên thành công!');
      navigate('/members');
    } catch (e) {
      message.error(e?.response?.data?.detail || 'Có lỗi xảy ra.');
    } finally {
      setSaving(false);
    }
  };

  const doneCount = voiceFiles.filter((f) => f.status === 'done').length;

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <Spin size="large" />
    </div>
  );

  return (
    <div style={{ padding: '24px', background: '#f8f7ff', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <Title level={2} style={{ margin: 0, color: '#0b1c30' }}>
            {isEdit ? 'Chỉnh sửa thành viên' : 'Thêm thành viên'}
          </Title>
          <Text type="secondary">
            {isEdit
              ? 'Cập nhật thông tin cá nhân và dữ liệu sinh trắc học giọng nói.'
              : 'Thêm thành viên mới và thiết lập nhận dạng giọng nói.'}
          </Text>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button size="large" style={{ borderRadius: 10, height: 44 }} onClick={() => navigate('/members')}>
            Huỷ
          </Button>
          <Button
            type="primary" size="large" loading={saving}
            onClick={handleSave}
            style={{ background: '#1f108e', borderColor: '#1f108e', borderRadius: 10, fontWeight: 600, height: 44 }}
          >
            {isEdit ? 'Lưu thay đổi' : 'Thêm thành viên'}
          </Button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 24, alignItems: 'start' }}>
        {/* ── LEFT: Profile card ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #f0eef9', padding: '24px 20px' }}>
            {/* Avatar */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ position: 'relative', marginBottom: 12 }}>
                {preview
                  ? <img src={preview} alt="avatar"
                      style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '3px solid #ebe9f4' }} />
                  : <div style={{
                      width: 80, height: 80, borderRadius: '50%',
                      background: avatarBg, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: 'white', fontSize: 24, fontWeight: 700,
                      border: '3px solid #ebe9f4',
                    }}>
                      {initials ?? <UserOutlined />}
                    </div>
                }
                <button
                  onClick={() => avatarRef.current?.click()}
                  style={{
                    position: 'absolute', bottom: 0, right: 0,
                    width: 26, height: 26, borderRadius: '50%',
                    background: '#1f108e', border: '2px solid white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <CameraOutlined style={{ color: 'white', fontSize: 11 }} />
                </button>
                <input ref={avatarRef} type="file" accept="image/*" hidden onChange={handleAvatar} />
              </div>
              <Text strong style={{ fontSize: 15, color: '#0b1c30' }}>{form.fullName || 'Tên thành viên'}</Text>
              {form.role && (
                <Tag color="blue" style={{ marginTop: 4, borderRadius: 20, fontWeight: 500 }}>{form.role}</Tag>
              )}
            </div>

            {/* Fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <FieldLabel required>Họ tên</FieldLabel>
                <Input
                  prefix={<UserOutlined style={{ color: '#aaa7b8' }} />}
                  placeholder="Lê Minh Anh"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel optional>Email</FieldLabel>
                <Input
                  prefix={<MailOutlined style={{ color: '#aaa7b8' }} />}
                  placeholder="email@meetingai.vn"
                  value={form.googleEmail}
                  onChange={(e) => setField('googleEmail', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel required>Chức vụ</FieldLabel>
                <Select
                  value={form.role || undefined}
                  placeholder="Chọn chức vụ"
                  onChange={(v) => setField('role', v)}
                  style={{ width: '100%' }}
                  options={MEMBER_ROLES.map((r) => ({ value: r, label: r }))}
                  suffixIcon={<IdcardOutlined style={{ color: '#aaa7b8' }} />}
                />
              </div>
              <div>
                <FieldLabel optional>Trello User ID</FieldLabel>
                <Input
                  prefix={<ProjectOutlined style={{ color: '#aaa7b8' }} />}
                  placeholder="trello-user-id"
                  value={form.trelloUserId}
                  onChange={(e) => setField('trelloUserId', e.target.value)}
                  style={{ fontFamily: 'monospace' }}
                />
              </div>
              <div>
                <FieldLabel optional>Trello Username</FieldLabel>
                <Input
                  prefix={<TeamOutlined style={{ color: '#aaa7b8' }} />}
                  placeholder="@username"
                  value={form.trelloUsername}
                  onChange={(e) => setField('trelloUsername', e.target.value)}
                  style={{ fontFamily: 'monospace' }}
                />
              </div>
            </div>
          </div>

          {/* Status card */}
          <div style={{
            background: 'linear-gradient(135deg, #1f108e 0%, #3730a3 100%)',
            borderRadius: 16, padding: '18px 20px', color: 'white',
          }}>
            <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
              Trạng thái hệ thống
            </Text>
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {/* <ShieldCheckOutlined style={{ color: '#a5f3fc' }} /> */}
                <Text style={{ color: 'white', fontSize: 13 }}>Tài khoản đã xác thực</Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <RocketOutlined style={{ color: doneCount >= 3 ? '#86efac' : 'rgba(255,255,255,0.4)' }} />
                <Text style={{ color: doneCount >= 3 ? '#86efac' : 'rgba(255,255,255,0.6)', fontSize: 13 }}>
                  {doneCount >= 3 ? 'AI Ready: Có thể nhận diện' : `AI Ready: Cần thêm ${3 - doneCount} mẫu`}
                </Text>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Voice Enrollment ── */}
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #f0eef9', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 20 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: '#eff4ff', display: 'flex', alignItems: 'center',
              justifyContent: 'center', flexShrink: 0,
            }}>
              <AudioOutlined style={{ color: '#1f108e', fontSize: 18 }} />
            </div>
            <div>
              <Title level={4} style={{ margin: 0, color: '#0b1c30' }}>Voice Enrollment</Title>
              <Text type="secondary" style={{ fontSize: 13 }}>
                Dữ liệu âm thanh dùng cho việc định danh người nói trong cuộc họp.
              </Text>
            </div>
          </div>

          {/* Drop zone */}
          {voiceFiles.length < 5 && (
            <div style={{ marginBottom: 20 }}>
              <DropZone onFiles={handleVoiceFiles} disabled={voiceFiles.length >= 5} />
            </div>
          )}

          {/* File list */}
          {voiceFiles.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <Text strong style={{ color: '#0b1c30' }}>
                  Danh sách tệp ({doneCount}/{voiceFiles.length})
                </Text>
                {doneCount >= 3 && <CheckCircleFilled style={{ color: '#16a34a' }} />}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {voiceFiles.map((f, i) => (
                  <VoiceFileRow
                    key={i}
                    file={f}
                    index={i}
                    uploading={75}
                    onRemove={() => removeVoice(i)}
                    onRetry={() => {}}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Hint */}
          <div style={{
            background: '#eff4ff', border: '1px solid #c4c0f0',
            borderRadius: 10, padding: '12px 14px',
            display: 'flex', alignItems: 'flex-start', gap: 8,
          }}>
            <InfoCircleOutlined style={{ color: '#1f108e', marginTop: 2, flexShrink: 0 }} />
            <Text style={{ fontSize: 13, color: '#464553' }}>
              <strong>Hướng dẫn:</strong> Hệ thống cần tối thiểu 3 mẫu giọng nói sạch để tạo mô hình sinh trắc học chính xác.
              Hiện tại bạn đã có <strong>{doneCount} mẫu</strong> đạt chuẩn.
            </Text>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberDetail;