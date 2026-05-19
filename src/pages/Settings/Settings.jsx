import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  CameraOutlined,
  DeleteOutlined,
  SaveOutlined,
  LoadingOutlined,
  CheckCircleFilled,
  LinkOutlined,
  DisconnectOutlined,
  ReloadOutlined,
  LockOutlined,
  CheckOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import {
  fetchCompanyInfoAPI,
  updateCompanyInfoAPI,
  updateCompanyTrelloKey,
  getTrelloAuthURL,
  getCompanyTrelloBoardsAPI,
  getGoogleAuthURL,
  getGoogleCalendarsAPI,
  updateGoogleCalendarAPI,
  disconnectGoogleCalendarAPI,
} from "../../api/company";

// ── Tab IDs ───────────────────────────────────────────────────────────────────
const TABS = [
  { id: "profile", label: "Company Profile" },
  { id: "trello", label: "Trello Integration" },
  { id: "google", label: "Google Integration" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const Label = ({ children, required }) => (
  <label className="block text-[13px] font-medium text-[#464553] mb-1.5">
    {children}
    {required && <span className="text-red-500 ml-0.5">*</span>}
  </label>
);

const Input = ({ className = "", ...props }) => (
  <input
    className={`w-full h-10 px-3 rounded-lg border border-[#ddd9f3] bg-white text-[14px] text-[#0b1c30]
      placeholder:text-[#b0adc0] focus:outline-none focus:ring-2 focus:ring-[#1f108e]/20 focus:border-[#1f108e]
      transition-all ${className}`}
    {...props}
  />
);

const MonoInput = (props) => (
  <Input className="font-mono text-[13px]" {...props} />
);

const Divider = () => <div className="h-px bg-[#f0eef9] my-6" />;

const toSlug = (value = "") =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// ── Tab: Company Profile ──────────────────────────────────────────────────────
const CompanyProfileTab = () => {
  const { companyId, user } = useSelector((state) => state.auth);
  const [info, setInfo] = useState({
    name: "",
    slug: "",
    ownerAccountId: "",
    trelloApiKey: "",
    trelloWorkspaceId: "",
    status: "",
  });
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(() => Boolean(companyId));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef();

  useEffect(() => {
    if (!companyId) return;

    (async () => {
      try {
        const res = await fetchCompanyInfoAPI(companyId);
        const data = res.data ?? res;
        setInfo({
          name: data.name ?? "",
          slug: data.slug ?? "",
          ownerAccountId: data.owner_account_id ?? "",
          trelloApiKey: data.trello_api_key ?? "",
          trelloWorkspaceId: data.trello_workspace_id ?? "",
          status: data.status ?? "",
        });
        if (data.logo_url) setLogoPreview(data.logo_url);
      } catch {
        setError("Failed to load company information.");
      } finally {
        setFetching(false);
      }
    })();
  }, [companyId]);

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Logo must be under 2MB.");
      return;
    }
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setError("");
  };

  const handleSave = async () => {
    if (!companyId) {
      setError("Company is missing. Please sign in again.");
      return;
    }
    if (!info.name.trim()) {
      setError("Company name is required.");
      return;
    }
    const ownerAccountId = info.ownerAccountId || user?.id;
    if (!ownerAccountId) {
      setError("Owner account is missing. Please sign in again.");
      return;
    }

    setLoading(true);
    setError("");
    setSaved(false);
    try {
      const fd = new FormData();
      fd.append("name", info.name.trim());
      fd.append("slug", toSlug(info.name));
      fd.append("owner_account_id", ownerAccountId);
      if (info.trelloApiKey) fd.append("trello_api_key", info.trelloApiKey);
      if (info.trelloWorkspaceId)
        fd.append("trello_workspace_id", info.trelloWorkspaceId);
      if (info.status) fd.append("status", info.status);
      if (logoFile) fd.append("logo_file", logoFile);
      await updateCompanyInfoAPI(companyId, fd);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setError(
        e?.detail || e?.response?.data?.detail || "Failed to save changes.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDiscard = async () => {
    setFetching(true);
    setError("");
    try {
      const res = await fetchCompanyInfoAPI(companyId);
      const data = res.data ?? res;
      setInfo({
        name: data.name ?? "",
        slug: data.slug ?? "",
        ownerAccountId: data.owner_account_id ?? "",
        trelloApiKey: data.trello_api_key ?? "",
        trelloWorkspaceId: data.trello_workspace_id ?? "",
        status: data.status ?? "",
      });
      setLogoPreview(data.logo_url ?? null);
      setLogoFile(null);
    } catch {
      setError("Failed to load company information.");
    } finally {
      setFetching(false);
    }
  };

  if (fetching)
    return (
      <div className="flex items-center justify-center h-48 text-[#777584]">
        <LoadingOutlined spin style={{ fontSize: 20 }} />
      </div>
    );

  return (
    <div className="grid grid-cols-[1fr_220px] gap-8">
      {/* Left */}
      <div>
        <div className="bg-white rounded-2xl border border-[#ebe9f4] p-6">
          <p className="font-semibold text-[#0b1c30] text-[15px] mb-0.5">
            General Information
          </p>
          <p className="text-[13px] text-[#777584] mb-5">
            Displayed across your workspace and in meeting exports.
          </p>

          <div className="flex flex-col gap-4">
            <div>
              <Label required>Company Name</Label>
              <Input
                value={info.name}
                onChange={(e) => {
                  setInfo((p) => ({ ...p, name: e.target.value }));
                  setError("");
                }}
                placeholder="Acme Corporation"
              />
            </div>
          </div>

          {error && <p className="text-[12px] text-red-500 mt-3">{error}</p>}

          <div className="flex items-center gap-3 mt-6">
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="h-10 px-5 bg-[#1f108e] hover:bg-[#3730a3] text-white rounded-lg text-[13px] font-semibold
                flex items-center gap-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <LoadingOutlined /> Saving…
                </>
              ) : saved ? (
                <>
                  <CheckOutlined /> Saved
                </>
              ) : (
                <>
                  <SaveOutlined /> Save Changes
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDiscard}
              className="h-10 px-4 text-[13px] text-[#777584] hover:text-[#464553] transition-colors"
            >
              Discard
            </button>
          </div>
        </div>

        <Divider />

        {/* Privacy card */}
        <div className="bg-white rounded-2xl border border-[#ebe9f4] p-6">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#eff4ff] flex items-center justify-center flex-shrink-0">
              <LockOutlined style={{ color: "#1f108e", fontSize: 15 }} />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-[#0b1c30] text-[14px]">
                Organization Privacy
              </p>
              <p className="text-[12px] text-[#777584] mt-0.5 leading-relaxed">
                Control how meeting data is shared across your domain. Your
                current policy allows internal discovery by default.
              </p>
              <button className="mt-2 text-[12px] text-[#1f108e] font-medium hover:underline">
                Manage Privacy Rules →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right — Logo */}
      <div className="flex flex-col gap-4">
        <div className="bg-white rounded-2xl border border-[#ebe9f4] p-5">
          <p className="font-semibold text-[#0b1c30] text-[14px] mb-4 text-center">
            Company Logo
          </p>
          <div className="relative w-28 h-28 mx-auto mb-4">
            <div className="w-28 h-28 rounded-2xl border-2 border-[#ebe9f4] overflow-hidden bg-[#f5f4fb] flex items-center justify-center">
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="logo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-[#c8c4d5]">
                  {(info.name?.[0] ?? "A").toUpperCase()}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute bottom-1 right-1 w-7 h-7 bg-[#1f108e] rounded-full flex items-center justify-center
                hover:bg-[#3730a3] transition-colors shadow-sm"
            >
              <CameraOutlined style={{ color: "white", fontSize: 12 }} />
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/svg+xml,image/png,image/jpeg"
            className="hidden"
            onChange={handleLogoChange}
          />
          <p className="text-[11px] text-[#aaa7b8] text-center leading-relaxed mb-3">
            SVG, PNG, or JPG (max 2MB).
            <br />
            Recommended: 400×400px.
          </p>
          {logoPreview && (
            <button
              type="button"
              onClick={() => {
                setLogoPreview(null);
                setLogoFile(null);
              }}
              className="w-full h-9 rounded-lg border border-[#ebe9f4] text-[12px] text-[#777584]
                hover:border-red-200 hover:text-red-500 flex items-center justify-center gap-1.5 transition-all"
            >
              <DeleteOutlined style={{ fontSize: 11 }} /> Remove Logo
            </button>
          )}
        </div>

        {/* AI Insights */}
        <div className="bg-[#1f108e] rounded-2xl p-5">
          <p className="text-[11px] font-semibold text-[#a5b4fc] uppercase tracking-widest mb-2">
            ✦ AI Insights
          </p>
          <p className="text-[13px] text-white/80 leading-relaxed">
            Based on your company profile, we recommend enabling the{" "}
            <strong className="text-white">Calendar Auto-Sync</strong> for
            better meeting summaries.
          </p>
          <button className="mt-4 w-full h-8 bg-white rounded-lg text-[12px] font-semibold text-[#1f108e] hover:bg-white/90 transition-colors">
            Try Optimizer
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Tab: Trello Integration ───────────────────────────────────────────────────
const TrelloIntegrationTab = ({ companyId }) => {
  const [connected, setConnected] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [workspaceId, setWorkspaceId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [boards, setBoards] = useState([]);
  const [boardsLoading, setBoardsLoading] = useState(false);

  const fetchBoards = async () => {
    if (!companyId) return;

    setBoardsLoading(true);
    try {
      const res = await getCompanyTrelloBoardsAPI(companyId);
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];

      setBoards(list);
      setConnected(list.length > 0);
    } catch {
      setBoards([]);
      setConnected(false);
    } finally {
      setBoardsLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => {
    fetchBoards();
  }, [companyId]);

  const handleConnect = async () => {
    if (!apiKey.trim()) {
      setError("Please enter your Trello API key.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await updateCompanyTrelloKey(
        companyId,
        apiKey.trim(),
        workspaceId.trim(),
      );
      const res = await getTrelloAuthURL(companyId);
      const popup = window.open(
        res.auth_url,
        "trello_auth",
        "width=600,height=700",
      );
      const timer = setInterval(async () => {
        if (popup?.closed) {
          clearInterval(timer);
          await new Promise((r) => setTimeout(r, 800));
          await fetchBoards();
          setConnected(true);
          setLoading(false);
        }
      }, 500);
    } catch (e) {
      setError(
        e?.response?.data?.detail ||
          "Unable to connect Trello. Please try again.",
      );
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    setConnected(false);
    setApiKey("");
    setWorkspaceId("");
    setBoards([]);
  };

  return (
    <div className="max-w-2xl flex flex-col gap-5">
      {/* Status banner */}
      <div
        className={`rounded-2xl border p-5 flex items-center justify-between
        ${connected ? "bg-[#f0fdf4] border-green-200" : "bg-white border-[#ebe9f4]"}`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0052CC] flex items-center justify-center flex-shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
              <rect x="2.5" y="2.5" width="8.5" height="14" rx="1.5" />
              <rect x="13" y="2.5" width="8.5" height="9" rx="1.5" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-[#0b1c30] text-[14px]">Trello</p>
            <p className="text-[12px] text-[#777584]">
              Sync meeting action items to boards
            </p>
          </div>
        </div>
        {connected ? (
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium px-3 py-1 rounded-full bg-green-100 text-green-700 flex items-center gap-1.5">
              <CheckCircleFilled style={{ fontSize: 11 }} /> Connected
            </span>
            <button
              type="button"
              onClick={handleDisconnect}
              className="text-[12px] text-[#aaa7b8] hover:text-red-500 flex items-center gap-1 transition-colors"
            >
              <DisconnectOutlined style={{ fontSize: 11 }} /> Disconnect
            </button>
          </div>
        ) : (
          <span className="text-[12px] text-[#aaa7b8]">Not connected</span>
        )}
      </div>

      {/* Setup form */}
      {!connected && (
        <div className="bg-white rounded-2xl border border-[#ebe9f4] p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5 text-[12px] text-[#464553] bg-[#f5f4fb] rounded-xl px-4 py-3">
            <p>
              <span className="font-semibold text-[#1f108e]">
                Step 1 — Get API Key
              </span>{" "}
              Visit{" "}
              <a
                href="https://trello.com/power-ups/admin"
                target="_blank"
                rel="noreferrer"
                className="text-[#1f108e] underline"
              >
                Trello Power-Up Admin
              </a>{" "}
              and copy your API Key.
            </p>
            <p>
              <span className="font-semibold text-[#1f108e]">
                Step 2 — Authenticate
              </span>{" "}
              Enter your key below and click Connect.
            </p>
          </div>

          <div>
            <Label required>Trello API Key</Label>
            <MonoInput
              placeholder="Paste your 32-character key"
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setError("");
              }}
            />
          </div>

          <div>
            <Label>Trello Workspace ID</Label>
            <MonoInput
              placeholder="Paste your workspace ID (optional)"
              value={workspaceId}
              onChange={(e) => setWorkspaceId(e.target.value)}
            />
          </div>

          {error && <p className="text-[12px] text-red-500">{error}</p>}

          <button
            type="button"
            onClick={handleConnect}
            disabled={loading}
            className="h-10 px-5 bg-[#1f108e] hover:bg-[#3730a3] text-white rounded-lg text-[13px] font-semibold
              flex items-center justify-center gap-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <LoadingOutlined /> Connecting…
              </>
            ) : (
              "⚡ Authenticate & Connect"
            )}
          </button>

          <div className="flex items-start gap-2 text-[11px] text-[#aaa7b8]">
            <LockOutlined
              style={{ fontSize: 11, marginTop: 1, flexShrink: 0 }}
            />
            <span>
              Credentials are only used to sync tasks created during your
              meetings. Encrypted at rest.
            </span>
          </div>
        </div>
      )}

      {/* Boards list */}
      {connected && (
        <div className="bg-white rounded-2xl border border-[#ebe9f4] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-semibold text-[#0b1c30] text-[14px]">
                Synced Boards
              </p>
              <p className="text-[12px] text-[#777584] mt-0.5">
                Action items will be created in these boards.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchBoards}
              disabled={boardsLoading}
              className="flex items-center gap-1.5 text-[12px] text-[#1f108e] hover:underline disabled:opacity-50"
            >
              <ReloadOutlined style={{ fontSize: 11 }} spin={boardsLoading} />{" "}
              Refresh
            </button>
          </div>

          {boardsLoading ? (
            <div className="flex items-center gap-2 text-[13px] text-[#777584] py-2">
              <LoadingOutlined spin style={{ fontSize: 14 }} /> Loading boards…
            </div>
          ) : boards.length === 0 ? (
            <p className="text-[13px] text-[#aaa7b8]">
              No boards found. Try refreshing.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {boards.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between px-4 py-3 bg-[#f5f4fb] rounded-xl hover:bg-[#ebe9f4] transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-sm bg-[#0052CC] flex-shrink-0" />
                    <span className="text-[13px] font-medium text-[#0b1c30]">
                      {b.name}
                    </span>
                  </div>
                  {b.trello_url && (
                    <a
                      href={b.trello_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#1f108e] hover:text-[#3730a3] transition-colors"
                      title="Open in Trello"
                    >
                      <LinkOutlined style={{ fontSize: 12 }} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Tab: Google (placeholder) ─────────────────────────────────────────────────
/* const GoogleIntegrationTab = () => (
  <div className="max-w-2xl">
    <div className="bg-white rounded-2xl border border-[#ebe9f4] p-8 flex flex-col items-center text-center gap-3">
      <div className="w-12 h-12 rounded-xl bg-[#f5f4fb] flex items-center justify-center text-2xl">🔗</div>
      <p className="font-semibold text-[#0b1c30] text-[15px]">Google Integration</p>
      <p className="text-[13px] text-[#777584] max-w-xs leading-relaxed">
        Connect Google Calendar and Google Meet to auto-join, record, and summarize your meetings.
      </p>
      <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#f5f4fb] text-[#aaa7b8] border border-[#ebe9f4]">
        Coming soon
      </span>
    </div>
  </div>
); */

// ── Root ──────────────────────────────────────────────────────────────────────
const Settings = () => {
  const { companyId } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="min-h-screen bg-[#f5f4fb] p-8">
      <div className="max-w-4xl mx-auto">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#0b1c30] tracking-tight">
            Company Settings
          </h1>
          <p className="text-[14px] text-[#777584] mt-1">
            Manage your organization's core identity and external integrations.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-0 border-b border-[#ebe9f4] mb-8">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-[13px] font-medium transition-all border-b-2 -mb-px
                ${
                  activeTab === tab.id
                    ? "border-[#1f108e] text-[#1f108e]"
                    : "border-transparent text-[#777584] hover:text-[#464553]"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "profile" && <CompanyProfileTab companyId={companyId} />}
        {activeTab === "trello" && (
          <TrelloIntegrationTab companyId={companyId} />
        )}
        {activeTab === "google" && (
          <GoogleCalendarIntegrationTab companyId={companyId} />
        )}
      </div>
    </div>
  );
};

const GoogleCalendarIntegrationTab = ({ companyId }) => {
  const [connected, setConnected] = useState(false);
  const [selectedCalendarId, setSelectedCalendarId] = useState("");
  const [calendars, setCalendars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");

  const fetchCalendars = async ({ quiet = false } = {}) => {
    if (!companyId) return false;
    setFetching(true);
    if (!quiet) setError("");

    try {
      const res = await getGoogleCalendarsAPI(companyId);
      const list = res.calendars ?? res.data?.calendars ?? [];
      setCalendars(list);
      setConnected(true);

      const companyRes = await fetchCompanyInfoAPI(companyId);
      const company = companyRes.data ?? companyRes;
      const current =
        company.google_calendar_id ||
        selectedCalendarId ||
        list.find((calendar) => calendar.is_primary)?.id ||
        list[0]?.id ||
        "";

      setSelectedCalendarId(current);
      if (current && current !== company.google_calendar_id) {
        await updateGoogleCalendarAPI(companyId, current);
      }

      return true;
    } catch (e) {
      setCalendars([]);
      setConnected(false);
      if (!quiet) {
        setError(
          e?.detail ||
            e?.response?.data?.detail ||
            "Unable to load the Google Calendar list.",
        );
      }
      return false;
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (!companyId) return;

    (async () => {
      try {
        const res = await fetchCompanyInfoAPI(companyId);
        const data = res.data ?? res;
        setSelectedCalendarId(data.google_calendar_id ?? "");
      } catch {
        setSelectedCalendarId("");
      }

      await fetchCalendars({ quiet: true });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  const handleConnect = async () => {
    if (!companyId) {
      setError("Company not found. Please log in again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await getGoogleAuthURL(companyId);
      const popup = window.open(
        res.auth_url,
        "google_calendar_auth",
        "width=600,height=720",
      );
      if (!popup) {
        setError(
          "The browser blocked the popup. Please allow popups and try again.",
        );
        setLoading(false);
        return;
      }

      const timer = setInterval(async () => {
        if (popup.closed) {
          clearInterval(timer);
          await new Promise((resolve) => setTimeout(resolve, 800));
          await fetchCalendars();
          setLoading(false);
        }
      }, 500);
    } catch (e) {
      setError(
        e?.detail ||
          e?.response?.data?.detail ||
          "Unable to connect Google Calendar.",
      );
      setLoading(false);
    }
  };

  const handleCalendarChange = async (calendarId) => {
    setSelectedCalendarId(calendarId);
    setError("");
    try {
      await updateGoogleCalendarAPI(companyId, calendarId);
    } catch (e) {
      setError(
        e?.detail ||
          e?.response?.data?.detail ||
          "Unable to save the selected calendar.",
      );
    }
  };

  const handleDisconnect = async () => {
    setError("");
    try {
      await disconnectGoogleCalendarAPI(companyId);
    } catch (e) {
      setError(
        e?.detail ||
          e?.response?.data?.detail ||
          "Unable to disconnect Google Calendar.",
      );
      return;
    }

    setConnected(false);
    setSelectedCalendarId("");
    setCalendars([]);
  };

  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <div
        className={`rounded-2xl border p-5 flex items-center justify-between
        ${connected ? "bg-[#eef5ff] border-[#cfe0fb]" : "bg-white border-[#ebe9f4]"}`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1a73e8] flex items-center justify-center flex-shrink-0">
            <span className="text-white text-base font-bold leading-none">
              G
            </span>
          </div>
          <div>
            <p className="font-semibold text-[#0b1c30] text-[14px]">
              Google Calendar
            </p>
            <p className="text-[12px] text-[#777584]">
              Sync meetings and action items to a selected calendar
            </p>
          </div>
        </div>

        {connected ? (
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium px-3 py-1 rounded-full bg-green-100 text-green-700 flex items-center gap-1.5">
              <CheckCircleFilled style={{ fontSize: 11 }} /> Connected
            </span>
            <button
              type="button"
              onClick={handleDisconnect}
              className="text-[12px] text-[#aaa7b8] hover:text-red-500 flex items-center gap-1 transition-colors"
            >
              <DisconnectOutlined style={{ fontSize: 11 }} /> Disconnect
            </button>
          </div>
        ) : (
          <span className="text-[12px] text-[#aaa7b8]">Not connected</span>
        )}
      </div>

      {!connected && (
        <div className="bg-white rounded-2xl border border-[#ebe9f4] p-6 flex flex-col gap-4">
          <div className="flex items-start gap-2.5 text-[12px] text-[#464553] bg-[#f5f4fb] rounded-xl px-4 py-3">
            <CalendarOutlined
              style={{ color: "#1a73e8", marginTop: 2, flexShrink: 0 }}
            />
            <span>
              Connect your Google account, then choose which calendar Meeting
              Assistant should use for synced meeting tasks.
            </span>
          </div>

          {error && <p className="text-[12px] text-red-500">{error}</p>}

          <button
            type="button"
            onClick={handleConnect}
            disabled={loading || fetching}
            className="h-10 px-5 bg-[#1a73e8] hover:bg-[#1558b0] text-white rounded-lg text-[13px] font-semibold
              flex items-center justify-center gap-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <LoadingOutlined /> Connecting...
              </>
            ) : (
              "Connect Google Calendar"
            )}
          </button>

          <div className="flex items-start gap-2 text-[11px] text-[#aaa7b8]">
            <LockOutlined
              style={{ fontSize: 11, marginTop: 1, flexShrink: 0 }}
            />
            <span>
              Google access is used for calendar selection and event sync only.
            </span>
          </div>
        </div>
      )}

      {connected && (
        <div className="bg-white rounded-2xl border border-[#ebe9f4] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-semibold text-[#0b1c30] text-[14px]">
                Calendar Sync Target
              </p>
              <p className="text-[12px] text-[#777584] mt-0.5">
                Choose where meeting follow-ups should be created.
              </p>
            </div>
            <button
              type="button"
              onClick={() => fetchCalendars()}
              disabled={fetching}
              className="flex items-center gap-1.5 text-[12px] text-[#1a73e8] hover:underline disabled:opacity-50"
            >
              <ReloadOutlined style={{ fontSize: 11 }} spin={fetching} />{" "}
              Refresh
            </button>
          </div>

          {fetching ? (
            <div className="flex items-center gap-2 text-[13px] text-[#777584] py-2">
              <LoadingOutlined spin style={{ fontSize: 14 }} /> Loading
              calendars...
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <select
                value={selectedCalendarId}
                onChange={(e) => handleCalendarChange(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#d8d3ea] bg-white px-3 text-[13px] text-[#0b1c30]
                    outline-none focus:border-[#1a73e8] focus:ring-2 focus:ring-[#1a73e8]/15"
              >
                <option value="" disabled>
                  Select a calendar
                </option>
                {calendars.map((calendar) => (
                  <option key={calendar.id} value={calendar.id}>
                    {calendar.name}
                    {calendar.is_primary ? " (Primary)" : ""}
                  </option>
                ))}
              </select>

              {selectedCalendarId && (
                <p className="text-[11px] text-[#777584] truncate">
                  Selected: {selectedCalendarId}
                </p>
              )}
            </div>
          )}

          {error && <p className="text-[12px] text-red-500 mt-3">{error}</p>}
        </div>
      )}
    </div>
  );
};

export default Settings;
