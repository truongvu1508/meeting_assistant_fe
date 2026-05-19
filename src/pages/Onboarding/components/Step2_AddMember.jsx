import {
  UserOutlined,
  IdcardOutlined,
  MailOutlined,
  ProjectOutlined,
  TeamOutlined,
  SoundOutlined,
  LockOutlined,
  DeleteOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { MEMBER_ROLES } from "../constants";
import FieldLabel from "./FieldLabel";
import FieldInput from "./FieldInput";
import ErrorAlert from "./ErrorAlert";
import VoiceUploadRow from "./VoiceUploadRow";

// ── Single member card ────────────────────────────────────────────────────────
const MemberCard = ({ data, index, total, onChange, onRemove }) => {
  const handleVoice = (idx, file) => {
    const next = [...data.voiceFiles];
    next[idx] = file;
    onChange("voiceFiles", next);
  };

  const initials = data.fullName
    ? data.fullName
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : null;

  return (
    <div className="border border-[#e0ddf0] rounded-xl overflow-hidden">
      {/* Card header */}
      <div className="flex items-center justify-between px-5 py-3 bg-[#f5f4fb] border-b border-[#e0ddf0]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-[#1f108e] flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
            {index + 1}
          </div>
          <span className="text-sm font-semibold text-[#1f108e]">
            {data.fullName || `Member ${index + 1}`}
          </span>
          {data.role && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#1f108e]/10 text-[#1f108e]">
              {data.role}
            </span>
          )}
        </div>
        {total > 1 && (
          <button
            type="button"
            onClick={onRemove}
            className="flex items-center gap-1 text-xs text-[#999] hover:text-red-500 transition-colors"
          >
            <DeleteOutlined /> Remove
          </button>
        )}
      </div>

      {/* Card body */}
      <div className="px-5 py-5 flex flex-col gap-4">
        {/* Full name + Role */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel required>Full Name</FieldLabel>
            <FieldInput
              type="text"
              placeholder="e.g. Sarah Jenkins"
              value={data.fullName}
              prefix={<UserOutlined />}
              onChange={(e) => onChange("fullName", e.target.value)}
            />
          </div>
          <div>
            <FieldLabel required>Member Role</FieldLabel>
            <div className="flex items-center gap-2.5 h-11 px-3.5 border border-[#c8c4d5] rounded-lg bg-white transition-colors focus-within:border-[#1f108e]">
              <IdcardOutlined style={{ color: "#777584", flexShrink: 0 }} />
              <select
                value={data.role}
                onChange={(e) => onChange("role", e.target.value)}
                className="flex-1 border-none outline-none bg-transparent text-[15px] text-[#0b1c30] cursor-pointer"
              >
                <option value="">Select role…</option>
                {MEMBER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Email */}
        <div>
          <FieldLabel optional>Email Address</FieldLabel>
          <FieldInput
            type="email"
            placeholder="sarah.j@company.ai"
            value={data.googleEmail}
            prefix={<MailOutlined />}
            hint="Used for Google Calendar sync and login identification."
            onChange={(e) => onChange("googleEmail", e.target.value)}
          />
        </div>

        {/* Trello */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel optional>Trello User ID</FieldLabel>
            <FieldInput
              type="text"
              placeholder="trello-user-id"
              value={data.trelloUserId}
              mono
              prefix={<ProjectOutlined />}
              onChange={(e) => onChange("trelloUserId", e.target.value)}
            />
          </div>
          <div>
            <FieldLabel optional>Trello Username</FieldLabel>
            <FieldInput
              type="text"
              placeholder="@username"
              value={data.trelloUsername}
              mono
              prefix={<TeamOutlined />}
              onChange={(e) => onChange("trelloUsername", e.target.value)}
            />
          </div>
        </div>

        {/* Voice samples */}
        <div>
          <FieldLabel optional>Voice Samples (up to 3)</FieldLabel>
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2].map((idx) => (
              <VoiceUploadRow
                key={idx}
                index={idx}
                file={data.voiceFiles[idx]}
                onChange={(f) => handleVoice(idx, f)}
                onRemove={() => handleVoice(idx, null)}
              />
            ))}
          </div>
        </div>

        {/* Invite preview */}
        {(data.fullName || data.googleEmail) && (
          <div className="bg-[#f5f4fb] rounded-xl px-4 py-3 flex items-center gap-3 border border-[#ebe9f4]">
            <div className="w-9 h-9 rounded-full bg-[#1f108e] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {initials ?? <UserOutlined style={{ fontSize: 14 }} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#0b1c30] truncate">
                {data.fullName || "Member name"}
              </p>
              <p className="text-[12px] text-[#777584]">
                {data.googleEmail
                  ? `Invite will be sent to ${data.googleEmail}`
                  : "Add an email to send the calibration invite."}
              </p>
            </div>
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#1f108e]/10 text-[#1f108e] flex-shrink-0">
              {data.role || "No role"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Step 2 root ───────────────────────────────────────────────────────────────
const Step2_AddMember = ({
  members,
  onChange,
  onAdd,
  onRemove,
  error,
  user,
}) => (
  <div className="flex flex-col gap-5">
    {error && <ErrorAlert message={error} />}

    {/* Banner */}
    <div className="bg-[#eff4ff] border border-[#c4c0f0] rounded-xl px-4 py-3 flex items-start gap-3">
      <span className="flex-shrink-0 mt-0.5">
        <SoundOutlined style={{ fontSize: 18, color: "#1f108e" }} />
      </span>
      <div>
        <p className="text-sm font-semibold text-[#1f108e]">
          Start your enterprise collaboration
        </p>
        <p className="text-[12px] text-[#464553] mt-0.5">
          Add voice samples to enable speaker diarization. They'll receive a
          calibration link via email.
        </p>
      </div>
    </div>

    {/* Owner auto-added card */}
    {user && (
      <div className="border border-[#c4c0f0] rounded-xl overflow-hidden bg-[#faf9ff]">
        <div className="flex items-center justify-between px-5 py-3 bg-[#eff4ff] border-b border-[#c4c0f0]">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#1f108e]">
              {user.full_name || "Owner"} (You)
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#1f108e] text-white">
              Owner
            </span>
          </div>
          <span className="text-[12px] text-[#777584] italic">
            Auto-created
          </span>
        </div>
        <div className="px-5 py-3.5 text-xs text-[#555] flex flex-col gap-1.5">
          <p>
            <strong>Email:</strong> {user.email || "—"}
          </p>
          <p className="text-[11px] text-[#777584] mt-0.5">
            * Tài khoản của bạn đã được hệ thống tự động ghi nhận làm **Owner**
            (Chủ sở hữu). Bạn chỉ cần khai báo thêm các thành viên khác trong
            nhóm của bạn dưới đây.
          </p>
        </div>
      </div>
    )}

    {/* Member cards */}
    <div className="flex flex-col gap-4">
      {members.map((member, idx) => (
        <MemberCard
          key={idx}
          index={idx}
          total={members.length}
          data={member}
          onChange={(field, value) => onChange(idx, field, value)}
          onRemove={() => onRemove(idx)}
        />
      ))}
    </div>

    {/* Add member button */}
    <button
      type="button"
      onClick={onAdd}
      className="w-full h-11 flex items-center justify-center gap-2 border-2 border-dashed border-[#c4c0f0] rounded-xl text-sm font-medium text-[#1f108e] hover:bg-[#eff4ff] hover:border-[#1f108e] transition-all duration-200"
    >
      <PlusOutlined />
      Add another member
    </button>
  </div>
);

export default Step2_AddMember;
