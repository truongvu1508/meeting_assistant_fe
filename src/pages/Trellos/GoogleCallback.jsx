import { useEffect, useState } from "react";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  LoadingOutlined,
} from "@ant-design/icons";
import { saveGoogleCodeAPI } from "../../api/company";

const GoogleCallback = () => {
  const [phase, setPhase] = useState("connecting");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const companyId = params.get("state") || params.get("companyId");
    const googleError = params.get("error");

    if (googleError) {
      setErrorMsg(googleError);
      setPhase("error");
      return;
    }
    if (!code) {
      setErrorMsg("Authorization code not found.");
      setPhase("error");
      return;
    }
    if (!companyId) {
      setErrorMsg("Company not found.");
      setPhase("error");
      return;
    }

    const run = async () => {
      try {
        setPhase("connecting");
        await saveGoogleCodeAPI(companyId, code);
        setPhase("success");
        setTimeout(() => window.close(), 1200);
      } catch (e) {
        setErrorMsg(
          e?.detail ||
            e?.response?.data?.detail ||
            "Unable to connect Google Calendar.",
        );
        setPhase("error");
      }
    };

    run();
  }, []);

  const phases = {
    connecting: {
      icon: <LoadingOutlined style={{ fontSize: 32, color: "#1a73e8" }} spin />,
      title: "Connecting Google Calendar...",
      sub: "Please do not close this window.",
    },
    success: {
      icon: <CheckCircleFilled style={{ fontSize: 32, color: "#16a34a" }} />,
      title: "Connected successfully!",
      sub: "This window will close automatically...",
    },
    error: {
      icon: <CloseCircleFilled style={{ fontSize: 32, color: "#ef4444" }} />,
      title: "Connection failed",
      sub: errorMsg,
    },
  };

  const current = phases[phase];

  return (
    <div className="min-h-screen bg-[#f5f4fb] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg px-10 py-10 flex flex-col items-center gap-4 max-w-sm w-full text-center">
        <div className="w-12 h-12 rounded-xl bg-[#1a73e8] flex items-center justify-center mb-1">
          <span className="text-white text-xl font-bold">G</span>
        </div>

        {current.icon}

        <div>
          <p className="text-base font-bold text-[#0b1c30]">{current.title}</p>
          <p className="text-sm text-[#777584] mt-1">{current.sub}</p>
        </div>

        {phase === "error" && (
          <button
            type="button"
            onClick={() => window.close()}
            className="mt-2 h-10 px-6 bg-[#1f108e] hover:bg-[#3730a3] text-white rounded-lg text-sm font-semibold transition-all"
          >
            Close window
          </button>
        )}
      </div>
    </div>
  );
};

export default GoogleCallback;
