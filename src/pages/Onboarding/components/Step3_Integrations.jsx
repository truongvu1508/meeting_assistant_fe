import {
  CheckOutlined,
  CheckCircleFilled,
  NotificationOutlined,
  LoadingOutlined,
  LockOutlined,
  ReloadOutlined,
  LinkOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { INTEGRATIONS } from '../constants';
import {
  getTrelloAuthURL,
  updateCompanyTrelloKey,
  getCompanyTrelloBoardsAPI,
  getGoogleAuthURL,
  getGoogleCalendarsAPI,
  updateGoogleCalendarAPI,
} from '../../../api/company';
import FieldLabel from './FieldLabel';
import FieldInput from './FieldInput';

// ── Trello Icon ───────────────────────────────────────────────────────────────
const TrelloIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
    <rect x="2.5" y="2.5" width="8.5" height="14" rx="1.5" />
    <rect x="13" y="2.5" width="8.5" height="9" rx="1.5" />
  </svg>
);

// ── Board List ────────────────────────────────────────────────────────────────
const TrelloBoardList = ({ boards, loading, onRefresh }) => {
  if (loading) {
    return (
      <div className="flex items-center gap-2 text-[12px] text-[#777584] py-1">
        <LoadingOutlined style={{ fontSize: 12 }} spin />
        <span>Loading board list…</span>
      </div>
    );
  }

  if (!boards || boards.length === 0) {
    return (
      <div className="flex items-center justify-between text-[12px] text-[#777584]">
        <span>No boards have been synced yet.</span>
        <button
          type="button"
          onClick={onRefresh}
          className="flex items-center gap-1 text-[#1f108e] hover:underline text-[11px]"
        >
          <ReloadOutlined style={{ fontSize: 10 }} /> Try again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between mb-0.5">
        <p className="text-[11px] font-semibold text-[#464553] uppercase tracking-wide">
          {boards.length} Board{boards.length !== 1 ? 's' : ''} have been synced.
        </p>
        <button
          type="button"
          onClick={onRefresh}
          className="flex items-center gap-1 text-[#1f108e] hover:underline text-[11px]"
        >
          <ReloadOutlined style={{ fontSize: 10 }} /> Refresh
        </button>
      </div>
      <div className="max-h-40 overflow-y-auto flex flex-col gap-1 pr-0.5">
        {boards.map((board) => (
          <div
            key={board.id}
            className="flex items-center justify-between px-3 py-2 bg-[#f5f4fb] rounded-lg hover:bg-[#ebe9f4] transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-2 h-2 rounded-sm bg-[#0052CC] flex-shrink-0" />
              <span className="text-[12px] text-[#0b1c30] font-medium truncate">{board.name}</span>
            </div>
            {board.trello_url && (
              <a
                href={board.trello_url}
                target="_blank"
                rel="noreferrer"
                className="text-[#1f108e] hover:text-[#3730a3] flex-shrink-0 ml-2"
                title="Mở trong Trello"
              >
                <LinkOutlined style={{ fontSize: 11 }} />
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Trello Setup Card ─────────────────────────────────────────────────────────
const TrelloSetupCard = ({ data, onChange, companyId }) => {
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [boards, setBoards]         = useState([]);
  const [boardsLoading, setBoardsLoading] = useState(false);

  const isConnected = data.connected.includes('trello');

  // Fetch boards khi đã connected
  const fetchBoards = async () => {
    if (!companyId) return;
    setBoardsLoading(true);
    try {
      const res = await getCompanyTrelloBoardsAPI(companyId);
      // res.data hoặc res tùy axios interceptor của bạn
      setBoards(res.data ?? res ?? []);
    } catch {
      setBoards([]);
    } finally {
      setBoardsLoading(false);
    }
  };

  // Load boards ngay khi component mount nếu đã connected
  useEffect(() => {
    if (isConnected) {
      fetchBoards();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected]);

  const handleDisconnect = () => {
    onChange('connected', data.connected.filter((x) => x !== 'trello'));
    onChange('trelloApiKey', '');
    onChange('trelloWorkspaceId', '');
    setBoards([]);
  };

  const handleAuth = async () => {
    if (!data.trelloApiKey?.trim()) {
      setError('Vui lòng nhập Trello API Key.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      // 1. Lưu API key
      await updateCompanyTrelloKey(
        companyId,
        data.trelloApiKey.trim(),
        data.trelloWorkspaceId.trim(),
      );

      // 2. Lấy auth URL
      const res = await getTrelloAuthURL(companyId);

      // 3. Mở popup OAuth
      const popup = window.open(res.auth_url, 'trello_auth', 'width=600,height=700');

      // 4. Detect popup đóng → mark connected + fetch boards
      const timer = setInterval(async () => {
        if (popup?.closed) {
          clearInterval(timer);
          onChange('connected', [...data.connected, 'trello']);

          // Fetch boards — TrelloCallback đã sync rồi, lấy luôn
          // Thêm delay nhỏ phòng trường hợp DB chưa commit kịp
          await new Promise((r) => setTimeout(r, 800));
          setBoardsLoading(true);
          try {
            const boardRes = await getCompanyTrelloBoardsAPI(companyId);
            setBoards(boardRes.data ?? boardRes ?? []);
          } catch {
            setBoards([]);
          } finally {
            setBoardsLoading(false);
          }

          setLoading(false);
        }
      }, 500);
    } catch (e) {
      setError(
        e?.response?.data?.detail || 'Không thể kết nối Trello. Vui lòng thử lại.',
      );
      setLoading(false);
    }
  };

  return (
    <div
      className={`rounded-xl border-2 p-5 transition-all duration-200 ${
        isConnected ? 'border-[#1f108e] bg-[#eff4ff]' : 'border-[#ebe9f4] bg-white'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0052CC] flex items-center justify-center flex-shrink-0">
            <TrelloIcon />
          </div>
          <div>
            <p className="font-semibold text-[#0b1c30] text-sm">Trello</p>
            <p className="text-[11px] text-[#777584]">Sync meeting action items to boards</p>
          </div>
        </div>
        {isConnected ? (
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-green-100 text-green-700 flex items-center gap-1">
              <CheckOutlined style={{ fontSize: 10 }} /> Connected
            </span>
            <button
              type="button"
              onClick={handleDisconnect}
              className="text-[11px] text-[#999] hover:text-red-500 transition-colors"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <div className="w-5 h-5 rounded-full border-2 border-[#c8c4d5]" />
        )}
      </div>

      {/* Form — chỉ hiện khi chưa connect */}
      {!isConnected && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5 text-[12px] text-[#464553] bg-[#f5f4fb] rounded-lg px-3 py-2.5">
            <p>
              <span className="font-semibold text-[#1f108e]">1. Get API Key</span>
              {' — '}Visit{' '}
              <a
                href="https://trello.com/power-ups/admin"
                target="_blank"
                rel="noreferrer"
                className="text-[#1f108e] underline"
              >
                Trello Power-Up Admin
              </a>{' '}
              and copy your API Key.
            </p>
            <p>
              <span className="font-semibold text-[#1f108e]">2. Authenticate</span>
              {' — '}Click the button below to authorize access.
            </p>
          </div>

          <div>
            <FieldLabel required>Trello API Key</FieldLabel>
            <FieldInput
              type="text"
              placeholder="Paste your 32-character key"
              value={data.trelloApiKey || ''}
              mono
              onChange={(e) => { onChange('trelloApiKey', e.target.value); setError(''); }}
            />
          </div>

          <div>
            <FieldLabel required>Trello Workspace ID</FieldLabel>
            <FieldInput
              type="text"
              placeholder="Paste your workspace ID"
              value={data.trelloWorkspaceId || ''}
              mono
              onChange={(e) => { onChange('trelloWorkspaceId', e.target.value); setError(''); }}
            />
          </div>

          {error && <p className="text-[12px] text-red-600">{error}</p>}

          <button
            type="button"
            onClick={handleAuth}
            disabled={loading}
            className="h-10 px-5 bg-[#1f108e] hover:bg-[#3730a3] text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading
              ? <><LoadingOutlined /> Connecting…</>
              : '⚡ Authenticate & Connect'
            }
          </button>

          <div className="flex items-start gap-2 text-[11px] text-[#777584]">
            <LockOutlined style={{ fontSize: 11, marginTop: 1, flexShrink: 0 }} />
            <span>
              We only use these credentials to sync tasks created during your meetings.
              Your data is encrypted at rest.
            </span>
          </div>
        </div>
      )}

      {/* Connected state — success message + board list */}
      {isConnected && (
        <div className="flex flex-col gap-3">
          <p className="text-[13px] text-green-700 font-medium">
            ✓ Trello has been connected. Action items will automatically sync after each meeting.
          </p>

          {/* Board list */}
          <div className="bg-white rounded-xl border border-[#ddd9f3] px-3 py-3">
            <TrelloBoardList
              boards={boards}
              loading={boardsLoading}
              onRefresh={fetchBoards}
            />
          </div>
        </div>
      )}
    </div>
  );
};

const GoogleCalendarCard = ({ data, onChange, companyId }) => {
  const [loading, setLoading] = useState(false);
  const [calendarsLoading, setCalendarsLoading] = useState(false);
  const [calendars, setCalendars] = useState([]);
  const [error, setError] = useState('');

  const isConnected = data.connected.includes('google_calendar');
  const selectedCalendarId = data.googleCalendarId || '';

  const fetchCalendars = async () => {
    if (!companyId) return;
    setCalendarsLoading(true);
    setError('');
    try {
      const res = await getGoogleCalendarsAPI(companyId);
      const list = res.calendars ?? res.data?.calendars ?? [];
      setCalendars(list);

      const current =
        data.googleCalendarId ||
        list.find((calendar) => calendar.is_primary)?.id ||
        list[0]?.id ||
        '';

      if (current && current !== data.googleCalendarId) {
        await updateGoogleCalendarAPI(companyId, current);
        onChange('googleCalendarId', current);
      }
    } catch (e) {
      setCalendars([]);
      setError(e?.detail || e?.response?.data?.detail || 'Không thể tải danh sách calendar.');
      return false;
    } finally {
      setCalendarsLoading(false);
    }
    return true;
  };

  useEffect(() => {
    if (isConnected) fetchCalendars();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected]);

  const handleDisconnect = () => {
    onChange('connected', data.connected.filter((x) => x !== 'google_calendar'));
    onChange('googleCalendarId', '');
    setCalendars([]);
    setError('');
  };

  const handleAuth = async () => {
    if (!companyId) {
      setError('Không tìm thấy company.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await getGoogleAuthURL(companyId);
      const popup = window.open(res.auth_url, 'google_calendar_auth', 'width=600,height=720');
      if (!popup) {
        setError('Trình duyệt đã chặn popup. Vui lòng cho phép popup rồi thử lại.');
        setLoading(false);
        return;
      }

      const timer = setInterval(async () => {
        if (popup.closed) {
          clearInterval(timer);
          await new Promise((resolve) => setTimeout(resolve, 800));
          const ok = await fetchCalendars();
          if (ok) {
            onChange(
              'connected',
              data.connected.includes('google_calendar')
                ? data.connected
                : [...data.connected, 'google_calendar'],
            );
          }
          setLoading(false);
        }
      }, 500);
    } catch (e) {
      setError(e?.detail || e?.response?.data?.detail || 'Không thể kết nối Google Calendar.');
      setLoading(false);
    }
  };

  const handleCalendarChange = async (calendarId) => {
    onChange('googleCalendarId', calendarId);
    setError('');
    try {
      await updateGoogleCalendarAPI(companyId, calendarId);
    } catch (e) {
      setError(e?.detail || e?.response?.data?.detail || 'Không thể lưu calendar đã chọn.');
    }
  };

  return (
    <div
      className={`rounded-xl border-2 p-5 transition-all duration-200 ${
        isConnected ? 'border-[#1a73e8] bg-[#eef5ff]' : 'border-[#ebe9f4] bg-white'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1a73e8] flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold leading-none">G</span>
          </div>
          <div>
            <p className="font-semibold text-[#0b1c30] text-sm">Google Calendar</p>
            <p className="text-[11px] text-[#777584]">Choose a calendar for meeting action items</p>
          </div>
        </div>
        {isConnected ? (
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-green-100 text-green-700 flex items-center gap-1">
              <CheckOutlined style={{ fontSize: 10 }} /> Connected
            </span>
            <button
              type="button"
              onClick={handleDisconnect}
              className="text-[11px] text-[#999] hover:text-red-500 transition-colors"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <div className="w-5 h-5 rounded-full border-2 border-[#c8c4d5]" />
        )}
      </div>

      {!isConnected && (
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-2 text-[12px] text-[#464553] bg-[#f5f4fb] rounded-lg px-3 py-2.5">
            <CalendarOutlined style={{ color: '#1a73e8', marginTop: 2 }} />
            <span>Connect your Google account, then select which calendar MeetingAI should sync to.</span>
          </div>

          {error && <p className="text-[12px] text-red-600">{error}</p>}

          <button
            type="button"
            onClick={handleAuth}
            disabled={loading}
            className="h-10 px-5 bg-[#1a73e8] hover:bg-[#1558b0] text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? <><LoadingOutlined /> Connecting...</> : 'Connect Google Calendar'}
          </button>
        </div>
      )}

      {isConnected && (
        <div className="flex flex-col gap-3">
          <p className="text-[13px] text-green-700 font-medium">
            Google Calendar is connected. Select the calendar used for synced action items.
          </p>

          <div className="bg-white rounded-xl border border-[#d8e6fb] px-3 py-3">
            {calendarsLoading ? (
              <div className="flex items-center gap-2 text-[12px] text-[#777584]">
                <LoadingOutlined style={{ fontSize: 12 }} spin />
                <span>Loading calendars...</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={selectedCalendarId}
                    onChange={(e) => handleCalendarChange(e.target.value)}
                    className="h-10 min-w-0 flex-1 rounded-lg border border-[#d8d3ea] bg-white px-3 text-sm text-[#0b1c30] outline-none focus:border-[#1a73e8]"
                  >
                    <option value="" disabled>Select a calendar</option>
                    {calendars.map((calendar) => (
                      <option key={calendar.id} value={calendar.id}>
                        {calendar.name}{calendar.is_primary ? ' (Primary)' : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={fetchCalendars}
                    className="h-10 w-10 rounded-lg border border-[#d8d3ea] text-[#1a73e8] hover:bg-[#eef5ff] flex items-center justify-center"
                    title="Refresh calendars"
                  >
                    <ReloadOutlined style={{ fontSize: 13 }} />
                  </button>
                </div>
                {selectedCalendarId && (
                  <p className="text-[11px] text-[#777584] truncate">
                    Selected: {selectedCalendarId}
                  </p>
                )}
              </div>
            )}
          </div>

          {error && <p className="text-[12px] text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
};

// ── Other Integration Card ────────────────────────────────────────────────────
const OtherIntegrationCard = ({ id, name, icon, bg, description, connected, onToggle }) => {
  const on = connected.includes(id);
  return (
    <div
      onClick={onToggle}
      className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
        on ? 'border-[#1f108e] bg-[#eff4ff]' : 'border-[#ebe9f4] bg-white hover:border-[#c8c4d5]'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: bg }}
          >
            {icon}
          </div>
          <span className="font-semibold text-[#0b1c30] text-sm">{name}</span>
        </div>
        <div
          className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
            on ? 'bg-[#1f108e]' : 'border-2 border-[#c8c4d5]'
          }`}
        >
          {on && <CheckOutlined style={{ fontSize: 10, color: 'white' }} />}
        </div>
      </div>
      <p className="text-[12px] text-[#777584] leading-relaxed">{description}</p>
    </div>
  );
};

// ── Step 3 Root ───────────────────────────────────────────────────────────────
const Step3_Integrations = ({ data, onChange, companyId }) => {
  const otherIntegrations = INTEGRATIONS.filter((i) => !['trello', 'google_calendar'].includes(i.id));

  const toggleOther = (id) => {
    const next = data.connected.includes(id)
      ? data.connected.filter((x) => x !== id)
      : [...data.connected, id];
    onChange('connected', next);
  };

  return (
    <div className="flex flex-col gap-4">
      <TrelloSetupCard data={data} onChange={onChange} companyId={companyId} />
      <GoogleCalendarCard data={data} onChange={onChange} companyId={companyId} />

      {otherIntegrations.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {otherIntegrations.map(({ id, name, icon, bg, description }) => (
            <OtherIntegrationCard
              key={id}
              id={id}
              name={name}
              icon={icon}
              bg={bg}
              description={description}
              connected={data.connected}
              onToggle={() => toggleOther(id)}
            />
          ))}
        </div>
      )}

      {data.connected.length > 0 && (
        <div className="bg-[#f0fdf4] border border-green-200 rounded-xl px-4 py-3 flex items-center gap-2.5">
          <CheckCircleFilled style={{ color: '#16a34a', fontSize: 15 }} />
          <p className="text-sm text-green-700">
            <strong>
              {data.connected.length} integration{data.connected.length > 1 ? 's' : ''}
            </strong>{' '}
            selected — configure details after setup.
          </p>
        </div>
      )}

      <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#fffbeb] border border-yellow-200">
        <NotificationOutlined
          style={{ color: '#b45309', fontSize: 14, flexShrink: 0, marginTop: 2 }}
        />
        <p className="text-[12px] text-yellow-800">
          Integrations can be connected later from Settings. Selecting them now just marks your preference.
        </p>
      </div>
    </div>
  );
};

export default Step3_Integrations;
