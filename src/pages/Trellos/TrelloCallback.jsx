import { useEffect, useState } from "react";
import { saveTrelloTokenAPI, syncTrelloBoardsAPI } from "../../api/company";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  LoadingOutlined,
} from "@ant-design/icons";

const TrelloCallback = () => {
  const [phase, setPhase] = useState("connecting"); // connecting | syncing | success | error
  const [syncCount, setSyncCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  const companyId = new URLSearchParams(window.location.search).get(
    "companyId",
  );

  useEffect(() => {
    const hash = window.location.hash;
    const token = new URLSearchParams(hash.replace("#", "?")).get("token");

    if (!token)
      return (setPhase("error"), setErrorMsg("Không tìm thấy token."));
    if (!companyId)
      return (setPhase("error"), setErrorMsg("Không tìm thấy company."));

    const run = async () => {
      try {
        // 1. Lưu token
        setPhase("connecting");
        const company = await saveTrelloTokenAPI(companyId, token);
        // saveTrelloTokenAPI trả về company object có trello_api_key

        // 2. Sync boards ngay — token vừa có, dùng luôn
        setPhase("syncing");
        const result = await syncTrelloBoardsAPI({
          company_id: companyId,
          trello_api_key: company.trello_api_key, // từ response của save
          trello_token: token,
        });

        setSyncCount(result.synced_count);
        setPhase("success");

        // 3. Đóng popup sau 1.5s
        setTimeout(() => window.close(), 1500);
      } catch (e) {
        setErrorMsg(
          e?.response?.data?.detail || "Có lỗi xảy ra. Vui lòng thử lại.",
        );
        setPhase("error");
      }
    };

    run();
  }, [companyId]);

  // ── UI ────────────────────────────────────────────────────────────────────

  const PHASES = {
    connecting: {
      icon: <LoadingOutlined style={{ fontSize: 32, color: "#1f108e" }} spin />,
      title: "Đang lưu kết nối…",
      sub: "Vui lòng không đóng cửa sổ này.",
    },
    syncing: {
      icon: <LoadingOutlined style={{ fontSize: 32, color: "#1f108e" }} spin />,
      title: "Đang đồng bộ boards…",
      sub: "MeetingAI đang lấy danh sách Trello boards của bạn.",
    },
    success: {
      icon: <CheckCircleFilled style={{ fontSize: 32, color: "#16a34a" }} />,
      title: "Kết nối thành công!",
      sub: `Đã sync ${syncCount} board${syncCount !== 1 ? "s" : ""}. Cửa sổ sẽ tự đóng…`,
    },
    error: {
      icon: <CloseCircleFilled style={{ fontSize: 32, color: "#ef4444" }} />,
      title: "Kết nối thất bại",
      sub: errorMsg,
    },
  };

  const current = PHASES[phase];

  return (
    <div className="min-h-screen bg-[#f5f4fb] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg px-10 py-10 flex flex-col items-center gap-4 max-w-sm w-full text-center">
        {/* Trello icon */}
        <div className="w-12 h-12 rounded-xl bg-[#0052CC] flex items-center justify-center mb-1">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <rect x="2.5" y="2.5" width="8.5" height="14" rx="1.5" />
            <rect x="13" y="2.5" width="8.5" height="9" rx="1.5" />
          </svg>
        </div>

        {current.icon}

        <div>
          <p className="text-base font-bold text-[#0b1c30]">{current.title}</p>
          <p className="text-sm text-[#777584] mt-1">{current.sub}</p>
        </div>

        {phase === "error" && (
          <button
            onClick={() => window.close()}
            className="mt-2 h-10 px-6 bg-[#1f108e] hover:bg-[#3730a3] text-white rounded-lg text-sm font-semibold transition-all"
          >
            Đóng cửa sổ
          </button>
        )}
      </div>
    </div>
  );
};

export default TrelloCallback;
