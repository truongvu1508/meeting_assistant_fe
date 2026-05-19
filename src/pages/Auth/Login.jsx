import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  MailOutlined,
  LockOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";

import { loginSuccess, setCompanyID } from "../../redux/slices/authSlice";
import { loginAPI } from "../../api/auth";
import { getCompanyByOwnerAPI } from "../../api/company";

const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const SSOIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="20" height="20" rx="4" />
    <path d="M8 12h8M12 8v8" />
  </svg>
);

// ─── Sub-components ───────────────────────────────────────────────────────────

const SOCIAL_PROOF_AVATARS = ["A", "B", "C"];

const LeftPanel = () => (
  <div
    className="relative flex flex-col justify-between p-10 overflow-hidden"
    style={{
      background:
        "linear-gradient(145deg, #1f108e 0%, #3730a3 60%, #2a28bb 100%)",
    }}
  >
    <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
    <div
      className="absolute bottom-10 -left-20 w-52 h-52 rounded-full pointer-events-none"
      style={{ background: "rgba(118,220,255,0.07)" }}
    />

    <div className="relative z-10 flex items-center gap-2.5">
      <div
        className="w-10 h-10 rounded-[10px] flex items-center justify-center text-xl"
        style={{ background: "rgba(255,255,255,0.15)" }}
      >
        ✦
      </div>
      <span className="text-white text-lg font-bold tracking-tight">
        MeetingAI
      </span>
    </div>

    <div className="relative z-10 flex-1 flex flex-col justify-center py-8">
      <h1 className="text-white text-[32px] font-bold leading-tight tracking-tight mb-4">
        Transform your professional meetings with Cognitive Clarity.
      </h1>
      <p className="text-white/70 text-[15px] leading-relaxed">
        Leverage AI to capture insights, sync with Trello, and keep your team
        aligned effortlessly.
      </p>
    </div>

    <div className="relative z-10 flex items-center gap-3">
      <div className="flex">
        {SOCIAL_PROOF_AVATARS.map((letter, i) => (
          <div
            key={letter}
            className="w-8 h-8 rounded-full border-2 border-white/40 flex items-center justify-center text-xs font-bold text-[#1f108e]"
            style={{
              background: "linear-gradient(135deg, #a9a7ff, #76dcff)",
              marginLeft: i === 0 ? 0 : "-8px",
            }}
          >
            {letter}
          </div>
        ))}
      </div>
      <span className="text-white/65 text-[13px]">
        Joined by 10,000+ enterprise teams worldwide
      </span>
    </div>
  </div>
);

const OAuthButton = ({ label, icon, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="h-[42px] border border-[#c8c4d5] rounded-lg bg-white text-sm font-medium text-[#0b1c30] flex items-center justify-center gap-2 transition-all duration-200 hover:border-[#1f108e] hover:bg-[#eff4ff]"
  >
    {icon}
    {label}
  </button>
);

// ─── Error Alert ──────────────────────────────────────────────────────────────

const ErrorAlert = ({ message }) => (
  <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5">
    <svg
      className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0"
      fill="currentColor"
      viewBox="0 0 20 20"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
        clipRule="evenodd"
      />
    </svg>
    <p className="text-sm text-red-700">{message}</p>
  </div>
);

// ─── Login Page ───────────────────────────────────────────────────────────────

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const data = await loginAPI(email.trim(), password);

      // store token
      if (remember) {
        localStorage.setItem("access_token", data.access_token);
      } else {
        sessionStorage.setItem("access_token", data.access_token);
      }

      console.log(data);
      

      // store in Redux
      dispatch(
        loginSuccess({
          user: data.user,
          token: data.access_token,
        }),
      );

      try {
        const company = await getCompanyByOwnerAPI(data.user.id);
        if (company) dispatch(setCompanyID(company.id));
      } catch (e) {
        // 404 means no company yet, which is expected and needs no handling
      }

      navigate(data.user.is_onboarded ? "/" : "/onboarding");
    } catch (err) {
      console.error(err);

      setError(
        err?.response?.data?.detail || err?.message || "Login failed",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = (provider) => {
    // TODO: implement OAuth flow
    console.log(`OAuth login: ${provider}`);
  };

  return (
    <div className="min-h-screen bg-[#e8eaf6] flex items-center justify-center p-6">
      <div
        className="grid w-full max-w-[960px] min-h-[560px] rounded-[20px] overflow-hidden"
        style={{
          gridTemplateColumns: "1fr 1fr",
          boxShadow:
            "0 24px 64px rgba(31,16,142,0.18), 0 2px 8px rgba(31,16,142,0.08)",
          animation: "fadeUp 0.45s ease both",
        }}
      >
        {/* Branding panel */}
        <LeftPanel />

        {/* Form panel */}
        <div className="bg-white flex flex-col justify-center px-10 py-12">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-[#0b1c30] tracking-tight mb-1.5">
              Welcome back
            </h2>
            <p className="text-sm text-[#464553]">
              Enter your credentials to access your workspace.
            </p>
          </div>

          {/* Error message */}
          {error && <ErrorAlert message={error} />}

          <form onSubmit={handleSignIn} noValidate>
            {/* Email */}
            <div className="mb-[18px]">
              <label
                htmlFor="email"
                className="block text-[13px] font-semibold text-[#0b1c30] mb-1.5"
              >
                Work Email
              </label>
              <div
                className={`flex items-center gap-2.5 h-11 px-3.5 border rounded-lg bg-white transition-colors focus-within:border-[#1f108e] ${error && !email ? "border-red-400" : "border-[#c8c4d5]"}`}
              >
                <MailOutlined className="text-[#777584]" />
                <input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  className="flex-1 border-none outline-none bg-transparent text-[15px] text-[#0b1c30] placeholder-[#777584]"
                  autoComplete="email"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password */}
            <div className="mb-[18px]">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="text-[13px] font-semibold text-[#0b1c30]"
                >
                  Password
                </label>
                <a
                  href="#"
                  className="text-[13px] font-medium text-[#1f108e] hover:underline"
                >
                  Forgot Password?
                </a>
              </div>
              <div className="flex items-center gap-2.5 h-11 px-3.5 border border-[#c8c4d5] rounded-lg bg-white transition-colors focus-within:border-[#1f108e]">
                <LockOutlined className="text-[#777584]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  className="flex-1 border-none outline-none bg-transparent text-[15px] text-[#0b1c30] placeholder-[#777584]"
                  autoComplete="current-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-[#777584] hover:text-[#0b1c30] transition-colors flex items-center"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2 mb-5 text-sm text-[#464553]">
              <input
                id="remember"
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 accent-[#1f108e] cursor-pointer"
                disabled={loading}
              />
              <label htmlFor="remember" className="cursor-pointer select-none">
                Remember this device
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-[46px] bg-[#1f108e] hover:bg-[#3730a3] active:scale-[0.99] text-white rounded-lg text-[15px] font-semibold flex items-center justify-center gap-2 transition-all duration-200 mb-5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Signing in…
                </span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRightOutlined />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 text-[13px] text-[#777584] mb-4">
            <div className="flex-1 h-px bg-[#c8c4d5]" />
            or continue with
            <div className="flex-1 h-px bg-[#c8c4d5]" />
          </div>

          {/* OAuth */}
          <div className="grid grid-cols-2 gap-2.5 mb-6">
            <OAuthButton
              label="Google"
              icon={<GoogleIcon />}
              onClick={() => handleOAuth("google")}
            />
            <OAuthButton
              label="SSO"
              icon={<SSOIcon />}
              onClick={() => handleOAuth("sso")}
            />
          </div>

          {/* Sign up */}
          <p className="text-center text-sm text-[#464553] mb-5 cursor-pointer">
            New to MeetingAI?{" "}
            <a
              onClick={() => navigate("/register")}
              className="text-[#1f108e] font-semibold hover:underline"
            >
              Create an account
            </a>
          </p>

          {/* Footer */}
          <div className="flex justify-center gap-5">
            {["Privacy Policy", "Terms of Service", "Help Center"].map(
              (link) => (
                <a
                  key={link}
                  href="#"
                  className="text-[12px] text-[#777584] hover:text-[#464553] transition-colors"
                >
                  {link}
                </a>
              ),
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 640px) {
          [style*="gridTemplateColumns"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Login;
