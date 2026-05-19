import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowRightOutlined, ArrowLeftOutlined } from "@ant-design/icons";

import {
  STEP_TITLES,
  STEP_SUBTITLES,
  LOADING_LABELS,
  CTA_LABELS,
} from "./constants";
import LeftPanel from "./components/LeftPanel";
import Step1_CompanyProfile from "./components/Step1_CompanyProfile";
import Step2_AddMember from "./components/Step2_AddMember";
import Step3_Integrations from "./components/Step3_Integrations";
import Spinner from "./components/Spinner";
import ErrorAlert from "./components/ErrorAlert";
import { updateOnboardingAPI } from "../../api/auth";
import { setCompanyID, setUser } from "../../redux/slices/authSlice";
import { createCompanyAPI, createMemberAPI } from "../../api/company";

// ── Session persistence helpers ───────────────────────────────────────────────
const SESSION_KEY = "onboarding_state";

const saveSession = (data) => {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch {}
};

const loadSession = () => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const clearSession = () => {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {}
};

// ── Initial states ────────────────────────────────────────────────────────────
const INIT_STEP1 = {
  logo: null,        // File object, cannot be serialized; logo file resets on reload
  logoPreview: null, // base64 preview, can be serialized
  companyName: "",
  slug: "",
  slugManual: false,
  industry: "",
  teamSize: "",
};

const INIT_MEMBER = () => ({
  fullName: "",
  role: "",
  googleEmail: "",
  trelloUserId: "",
  trelloUsername: "",
  voiceFiles: [null, null, null], // File objects, cannot be serialized
});

const INIT_STEP3 = {
  connected: [],
  trelloApiKey: "",
  trelloWorkspaceId: "",
  googleCalendarId: "",
};

// ── Sanitize before saving session by removing File objects ────────────────────
const sanitizeForSession = ({ step, companyId, step1, step2, step3 }) => ({
  step,
  companyId,
  step1: { ...step1, logo: null }, // drop File, keep logoPreview
  step2: step2.map((m) => ({ ...m, voiceFiles: [null, null, null] })), // drop Files
  step3,
});

// ── Validation ────────────────────────────────────────────────────────────────
const validateStep1 = (data) => {
  if (!data.companyName.trim()) return "Company name is required.";
  if (!data.slug.trim()) return "Workspace slug is required.";
  if (!/^[a-z0-9-]+$/.test(data.slug))
    return "Slug may only contain lowercase letters, numbers, and hyphens.";
  return null;
};

const validateStep2 = (members) => {
  for (let i = 0; i < members.length; i++) {
    if (!members[i].fullName.trim())
      return `Member ${i + 1}: Full name is required.`;
    if (!members[i].role)
      return `Member ${i + 1}: Please select a member role.`;
  }
  return null;
};

// ── Component ─────────────────────────────────────────────────────────────────
const Onboarding = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Restore from session if present
  const saved = loadSession();

  const [step, setStep]           = useState(saved?.step ?? 1);
  const [companyId, setCompanyId] = useState(saved?.companyId ?? null);
  const [loading, setLoading]     = useState(false);
  const [stepError, setStepError] = useState("");

  const [step1, setStep1] = useState({ ...INIT_STEP1, ...(saved?.step1 ?? {}) });
  const [step2, setStep2] = useState(
    saved?.step2?.length ? saved.step2.map((m) => ({ ...INIT_MEMBER(), ...m })) : [INIT_MEMBER()]
  );
  const [step3, setStep3] = useState({ ...INIT_STEP3, ...(saved?.step3 ?? {}) });

  // Sync Redux companyId when restored from session
  useEffect(() => {
    if (saved?.companyId) {
      dispatch(setCompanyID(saved.companyId));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save session whenever state changes
  useEffect(() => {
    // Do not save at step 1 before companyId exists; there is nothing to keep yet
    if (step === 1 && !companyId) return;
    saveSession(sanitizeForSession({ step, companyId, step1, step2, step3 }));
  }, [step, companyId, step1, step2, step3]);

  // ── Step handlers ─────────────────────────────────────────────────────────
  const s1 = (f, v) => setStep1((p) => ({ ...p, [f]: v }));

  const s2 = (idx, field, value) =>
    setStep2((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    );

  const addMember = () => setStep2((p) => [...p, INIT_MEMBER()]);
  const removeMember = (idx) => setStep2((p) => p.filter((_, i) => i !== idx));

  const s3 = (f, v) => setStep3((p) => ({ ...p, [f]: v }));

  // ── Submit step 1 ─────────────────────────────────────────────────────────
  const submitStep1 = async () => {
    const err = validateStep1(step1);
    if (err) return setStepError(err);

    setLoading(true);
    setStepError("");
    try {
      const fd = new FormData();
      fd.append("name", step1.companyName.trim());
      fd.append("slug", step1.slug.trim());
      fd.append("owner_account_id", user.id);
      if (user.full_name) fd.append("owner_name", user.full_name.trim());
      if (step1.logo) fd.append("logo_file", step1.logo);

      const res = await createCompanyAPI(fd);
      setCompanyId(res.id);
      dispatch(setCompanyID(res.id));

      // Save immediately after companyId exists
      saveSession(sanitizeForSession({ step: 2, companyId: res.id, step1, step2, step3 }));
      setStep(2);
    } catch (e) {
      setStepError(
        e?.response?.data?.detail || e?.message || "Failed to create company."
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Submit step 2 ─────────────────────────────────────────────────────────
  const submitStep2 = async () => {
    const err = validateStep2(step2);
    if (err) return setStepError(err);

    setLoading(true);
    setStepError("");
    try {
      const VOICE_KEYS = ["voice_file_1", "voice_file_2", "voice_file_3"];

      await Promise.all(
        step2.map((member) => {
          const fd = new FormData();
          fd.append("company_id", companyId);
          fd.append("account_id", crypto.randomUUID());
          fd.append("full_name", member.fullName.trim());
          fd.append("role", member.role);
          if (member.googleEmail)
            fd.append("google_email", member.googleEmail.trim());
          if (member.trelloUserId)
            fd.append("trello_user_id", member.trelloUserId.trim());
          if (member.trelloUsername)
            fd.append("trello_username", member.trelloUsername.trim());
          member.voiceFiles.forEach((f, i) => {
            if (f) fd.append(VOICE_KEYS[i], f);
          });
          return createMemberAPI(fd);
        })
      );

      setStep(3);
    } catch (e) {
      setStepError(
        e?.response?.data?.detail || e?.message || "Failed to create members."
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Finish onboarding and clear session ──────────────────────────────────────
  const finishOnboarding = async () => {
    await updateOnboardingAPI(user.id, true);
    clearSession(); // ← clear session when completed
    dispatch(setUser({ ...user, is_onboarded: true }));
    navigate("/");
  };

  const handleNext = async () => {
    setStepError("");
    if (step === 1) await submitStep1();
    else if (step === 2) await submitStep2();
    else {
      try {
        await finishOnboarding();
      } catch (e) {
        setStepError(
          e?.response?.data?.detail || e?.message || "Failed to update onboarding."
        );
      }
    }
  };

  const handleBack = () => {
    setStepError("");
    setStep((s) => s - 1);
  };

  const handleSkip = async () => {
    setStepError("");
    if (step === 1 || step === 3) {
      try {
        await finishOnboarding();
      } catch (e) {
        setStepError(e?.message || "Failed.");
      }
      return;
    }
    setStep((s) => s + 1);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#e8eaf6] flex items-center justify-center p-6">
      <div
        className="grid w-full max-w-[980px] rounded-[20px] overflow-hidden"
        style={{
          gridTemplateColumns: "290px 1fr",
          minHeight: 660,
          boxShadow:
            "0 24px 64px rgba(31,16,142,0.18), 0 2px 8px rgba(31,16,142,0.08)",
          animation: "fadeUp 0.45s ease both",
        }}
      >
        <LeftPanel currentStep={step} />

        <div className="bg-white flex flex-col">
          {/* Header */}
          <div className="px-10 pt-10 pb-6 border-b border-[#f0eef9]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#aaa7b8] font-semibold uppercase tracking-widest mb-1">
                  Step {step} of 3
                </p>
                <h2 className="text-xl font-bold text-[#0b1c30] tracking-tight">
                  {STEP_TITLES[step - 1]}
                </h2>
                <p className="text-sm text-[#777584] mt-0.5">
                  {STEP_SUBTITLES[step - 1]}
                </p>
              </div>
              <div className="flex items-center gap-1.5 pt-2 flex-shrink-0">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      s === step
                        ? "w-8 bg-[#1f108e]"
                        : s < step
                          ? "w-5 bg-[#1f108e]/50"
                          : "w-5 bg-[#c8c4d5]"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Step content */}
          <div className="flex-1 px-10 py-7 overflow-y-auto">
            {step === 1 && (
              <Step1_CompanyProfile data={step1} onChange={s1} error={stepError} />
            )}
            {step === 2 && (
              <Step2_AddMember
                members={step2}
                onChange={s2}
                onAdd={addMember}
                onRemove={removeMember}
                error={stepError}
                user={user}
              />
            )}
            {step === 3 && (
              <Step3_Integrations data={step3} onChange={s3} companyId={companyId} />
            )}
            {step === 3 && stepError && <ErrorAlert message={stepError} />}
          </div>

          {/* Footer */}
          <div className="px-10 py-6 border-t border-[#f0eef9] flex items-center justify-between bg-white">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={loading}
                className="flex items-center gap-1.5 text-sm font-medium text-[#464553] hover:text-[#1f108e] transition-colors disabled:opacity-40"
              >
                <ArrowLeftOutlined /> Back
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSkip}
                className="text-sm text-[#777584] hover:text-[#464553] transition-colors"
              >
                Skip for now
              </button>
            )}

            <div className="flex items-center gap-3">
              {step > 1 && (
                <button
                  type="button"
                  onClick={handleSkip}
                  disabled={loading}
                  className="text-sm text-[#777584] hover:text-[#464553] transition-colors disabled:opacity-40"
                >
                  Skip this step
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                disabled={loading}
                className="h-[46px] px-7 bg-[#1f108e] hover:bg-[#3730a3] text-white rounded-lg text-[15px] font-semibold flex items-center gap-2 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]"
              >
                {loading ? (
                  <Spinner label={LOADING_LABELS[step - 1]} />
                ) : (
                  <>
                    {CTA_LABELS[step - 1]}
                    <ArrowRightOutlined />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 680px) {
          [style*="gridTemplateColumns"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Onboarding;
