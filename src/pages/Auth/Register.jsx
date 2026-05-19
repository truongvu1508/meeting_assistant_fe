import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MailOutlined,
  LockOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  ArrowRightOutlined,
  UserOutlined,
  SafetyOutlined,
} from "@ant-design/icons";
import { message } from "antd";
import { registerAPI } from "../../api/auth";

// ─── Icons ────────────────────────────────────────────────────────────────────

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

const MicrosoftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#F25022" d="M1 1h10v10H1z" />
    <path fill="#7FBA00" d="M13 1h10v10H13z" />
    <path fill="#00A4EF" d="M1 13h10v10H1z" />
    <path fill="#FFB900" d="M13 13h10v10H13z" />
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

    {/* Brand */}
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

    {/* Hero copy */}
    <div className="relative z-10 flex-1 flex flex-col justify-center py-8">
      <div
        className="inline-flex items-center gap-2 mb-5 px-3 py-1.5 rounded-full text-xs font-semibold"
        style={{ background: "rgba(118,220,255,0.15)", color: "#76dcff" }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#76dcff",
            display: "inline-block",
          }}
        />
        Enterprise Ready
      </div>
      <h1 className="text-white text-[32px] font-bold leading-tight tracking-tight mb-4">
        Start transforming your meetings today.
      </h1>
      <p className="text-white/70 text-[15px] leading-relaxed mb-6">
        Join thousands of enterprise teams using AI to capture insights, sync
        with Trello, and keep everyone aligned.
      </p>

      {/* Feature list */}
      {[
        "AI-powered meeting transcription",
        "Automatic task extraction & Trello sync",
        "Enterprise-grade security & compliance",
      ].map((feat) => (
        <div key={feat} className="flex items-center gap-2.5 mb-2.5">
          <div
            className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(118,220,255,0.2)" }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path
                d="M2 5l2 2 4-4"
                stroke="#76dcff"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-white/75 text-[13px]">{feat}</span>
        </div>
      ))}
    </div>

    {/* Social proof */}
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

const InputField = ({
  id,
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  icon,
  rightElement,
  error,
  ...rest
}) => (
  <div>
    <label
      htmlFor={id}
      className="block text-[13px] font-semibold text-[#0b1c30] mb-1.5"
    >
      {label}
    </label>
    <div
      className={`flex items-center gap-2.5 h-11 px-3.5 border rounded-lg bg-white transition-colors focus-within:border-[#1f108e] ${error ? "border-[#ba1a1a]" : "border-[#c8c4d5]"}`}
    >
      {icon}
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="flex-1 border-none outline-none bg-transparent text-[15px] text-[#0b1c30] placeholder-[#777584]"
        {...rest}
      />
      {rightElement}
    </div>
    {error && <p className="mt-1 text-[12px] text-[#ba1a1a]">{error}</p>}
  </div>
);

// ─── Password Strength ────────────────────────────────────────────────────────

const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: "", color: "" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const levels = [
    { score: 0, label: "", color: "" },
    { score: 1, label: "Weak", color: "#ba1a1a" },
    { score: 2, label: "Fair", color: "#e8a020" },
    { score: 3, label: "Good", color: "#1b6e3b" },
    { score: 4, label: "Strong", color: "#006780" },
  ];
  return levels[score];
};

// ─── Register Page ────────────────────────────────────────────────────────────

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "", // renamed from companyName
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = "Full name is required.";
    if (!form.email.trim()) errs.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = "Enter a valid email address.";
    if (!form.password) errs.password = "Password is required.";
    else if (form.password.length < 8)
      errs.password = "Password must be at least 8 characters.";
    if (form.confirmPassword !== form.password)
      errs.confirmPassword = "Passwords do not match.";
    if (!agreed) errs.agreed = "You must agree to the terms.";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await registerAPI(form.email, form.password, form.fullName.trim());
      message.success("Registration successful!");
      navigate("/login");
    } catch (err) {
      // Handle errors returned from the server
      const message =
        err?.response?.data?.message ||
        "Registration failed. Please try again.";
      setErrors({ server: message });
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = (provider) => console.log(`OAuth: ${provider}`);

  const strength = getPasswordStrength(form.password);

  return (
    <div className="min-h-screen bg-[#e8eaf6] flex items-center justify-center p-6">
      <div
        className="grid w-full max-w-[960px] rounded-[20px] overflow-hidden"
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
        <div className="bg-white flex flex-col justify-center px-10 py-10 overflow-y-auto">
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#0b1c30] tracking-tight mb-1.5">
              Create your account
            </h2>
            <p className="text-sm text-[#464553]">
              Set up your enterprise workspace in minutes.
            </p>
          </div>

          {/* Server error */}
          {errors.server && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-[#fff0f0] border border-[#ba1a1a] text-[13px] text-[#ba1a1a]">
              {errors.server}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-[14px]">
              {/* Full Name */}
              <InputField
                id="fullName"
                label="Full Name"
                placeholder="John Doe"
                value={form.fullName}
                onChange={set("fullName")}
                icon={<UserOutlined className="text-[#777584]" />}
                error={errors.fullName}
              />

              {/* Email */}
              <InputField
                id="email"
                label="Representative Email"
                type="email"
                placeholder="name@company.com"
                value={form.email}
                onChange={set("email")}
                icon={<MailOutlined className="text-[#777584]" />}
                error={errors.email}
              />

              {/* Password */}
              <div>
                <InputField
                  id="register-password"
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set("password")}
                  icon={<LockOutlined className="text-[#777584]" />}
                  error={errors.password}
                  autoComplete="new-password"
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="text-[#777584] hover:text-[#0b1c30] transition-colors flex items-center"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeInvisibleOutlined />
                      ) : (
                        <EyeOutlined />
                      )}
                    </button>
                  }
                />
                {form.password && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex gap-1 flex-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="h-1 flex-1 rounded-full transition-all duration-300"
                          style={{
                            background:
                              i <= strength.score
                                ? strength.color
                                : "#e8e6f0",
                          }}
                        />
                      ))}
                    </div>
                    <span
                      className="text-[11px] font-medium"
                      style={{ color: strength.color }}
                    >
                      {strength.label}
                    </span>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <InputField
                id="register-confirm-password"
                label="Confirm Password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={set("confirmPassword")}
                icon={<SafetyOutlined className="text-[#777584]" />}
                error={errors.confirmPassword}
                autoComplete="new-password"
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="text-[#777584] hover:text-[#0b1c30] transition-colors flex items-center"
                    aria-label={showConfirmPassword ? "Hide" : "Show"}
                  >
                    {showConfirmPassword ? (
                      <EyeInvisibleOutlined />
                    ) : (
                      <EyeOutlined />
                    )}
                  </button>
                }
              />
            </div>

            {/* Terms */}
            <div className="mt-4 mb-4">
              <div className="flex items-start gap-2 text-sm text-[#464553]">
                <input
                  id="agree"
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#1f108e] cursor-pointer flex-shrink-0"
                />
                <label
                  htmlFor="agree"
                  className="cursor-pointer select-none leading-relaxed"
                >
                  I agree to the{" "}
                  <a
                    href="#"
                    className="text-[#1f108e] font-semibold hover:underline"
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href="#"
                    className="text-[#1f108e] font-semibold hover:underline"
                  >
                    Privacy Policy
                  </a>
                  .
                </label>
              </div>
              {errors.agreed && (
                <p className="mt-1 text-[12px] text-[#ba1a1a]">
                  {errors.agreed}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-[46px] bg-[#1f108e] hover:bg-[#3730a3] active:scale-[0.99] text-white rounded-lg text-[15px] font-semibold flex items-center justify-center gap-2 transition-all duration-200 mb-4 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                "Creating account…"
              ) : (
                <>
                  <span>Register</span>
                  <ArrowRightOutlined />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 text-[13px] text-[#777584] mb-3">
            <div className="flex-1 h-px bg-[#c8c4d5]" />
            or sign up with
            <div className="flex-1 h-px bg-[#c8c4d5]" />
          </div>

          {/* OAuth */}
          <div className="grid grid-cols-2 gap-2.5 mb-5">
            <OAuthButton
              label="Google"
              icon={<GoogleIcon />}
              onClick={() => handleOAuth("google")}
            />
            <OAuthButton
              label="Microsoft"
              icon={<MicrosoftIcon />}
              onClick={() => handleOAuth("microsoft")}
            />
          </div>

          {/* Sign in */}
          <p className="text-center text-sm text-[#464553] mb-4">
            Already have an account?{" "}
            <a
              href="/login"
              className="text-[#1f108e] font-semibold hover:underline"
            >
              Sign in to MeetingAI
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

export default Register;
