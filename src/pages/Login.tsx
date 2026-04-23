import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";

export default function Login() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.email) e.email = t("auth.login.emailRequired");
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = t("auth.login.emailInvalid");
    if (!form.password) e.password = t("auth.login.passwordRequired");
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setApiError("");
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err: any) {
      setApiError(err.response?.data?.message || t("auth.login.invalidCredentials"));
    } finally {
      setLoading(false);
    }
  };

  const set = (k: string) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  const EyeIcon = ({ open }: { open: boolean }) => open ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "var(--font-body)" }}>

      {/* Left panel */}
      <div className="auth-left" style={{ width: "45%", background: "var(--color-navy)", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "48px 56px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: "-10%", right: "-10%", width: 400, height: 400, background: "radial-gradient(circle, rgba(245,166,35,0.15) 0%, transparent 65%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "20%", left: "-5%", width: 260, height: 260, background: "radial-gradient(circle, rgba(13,148,136,0.10) 0%, transparent 65%)", pointerEvents: "none" }} />

        <a href="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 10, zIndex: 1 }}>
          <img src="/mainlogo" alt="ReviewNest" style={{ height: 30, filter: "brightness(0) invert(1)" }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 20, color: "white", letterSpacing: "-0.02em" }}>
            Review<span style={{ color: "var(--color-amber)" }}>Nest</span>
          </span>
        </a>

        <div style={{ zIndex: 1 }}>
          <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>
            {[1,2,3,4,5].map((i) => (
              <svg key={i} width="18" height="18" viewBox="0 0 20 20" fill="#F5A623">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <p style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "clamp(1.1rem, 2vw, 1.4rem)", color: "white", lineHeight: 1.5, marginBottom: 24 }}>
            {t("auth.login.quote")}
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--color-amber)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14, color: "var(--color-navy)" }}>TK</div>
            <div>
              <p style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14, color: "white" }}>{t("auth.login.quoteAuthor")}</p>
              <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "rgba(255,255,255,0.45)" }}>{t("auth.login.quoteRole")}</p>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 32, zIndex: 1 }}>
          {([["500+", t("auth.login.statsBusinesses")], ["6", t("auth.login.statsPlatforms")], ["4.9★", t("auth.login.statsRating")]] as [string, string][]).map(([val, label]) => (
            <div key={label}>
              <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 22, color: "var(--color-amber)", lineHeight: 1 }}>{val}</p>
              <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 4 }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-surface)", padding: "40px 24px" }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div style={{ marginBottom: 36 }}>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 28, color: "var(--color-navy)", letterSpacing: "-0.025em", marginBottom: 8 }}>
              {t("auth.login.title")}
            </h1>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--color-text-secondary)" }}>
              {t("auth.login.subtitle")}
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <Input
              label={t("auth.login.email")}
              type="email"
              placeholder={t("auth.login.emailPlaceholder")}
              value={form.email}
              onChange={(e) => set("email")(e.target.value)}
              error={errors.email}
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              }
            />

            <div>
              <Input
                label={t("auth.login.password")}
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => set("password")(e.target.value)}
                error={errors.password}
                icon={
                  <button type="button" onClick={() => setShowPass((s) => !s)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)", padding: 0, display: "flex" }}>
                    <EyeIcon open={showPass} />
                  </button>
                }
              />
              <div style={{ textAlign: "right", marginTop: 8 }}>
                <a href="/forgot-password" style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-text-secondary)", textDecoration: "none", transition: "color 0.15s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-navy)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-text-secondary)")}>
                  {t("auth.login.forgotPassword")}
                </a>
              </div>
            </div>

            {apiError && (
              <div style={{ background: "#FEF2F2", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "10px 14px", fontFamily: "var(--font-body)", fontSize: 13, color: "#EF4444" }}>
                {apiError}
              </div>
            )}

            <Button onClick={handleSubmit} loading={loading} style={{ width: "100%", justifyContent: "center", borderRadius: 12, padding: "14px" }}>
              {loading ? t("auth.login.loading") : t("auth.login.submit")}
            </Button>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ flex: 1, height: 1, background: "var(--color-border)" }} />
              <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)" }}>{t("auth.login.orContinueWith")}</span>
              <div style={{ flex: 1, height: 1, background: "var(--color-border)" }} />
            </div>

            <button
              style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, padding: "12px", borderRadius: 12, border: "1px solid var(--color-border)", background: "white", fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 15, color: "var(--color-navy)", cursor: "pointer", transition: "all 0.2s ease" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--color-border-dark)"; e.currentTarget.style.boxShadow = "var(--shadow-sm)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {t("auth.login.continueWithGoogle")}
            </button>
          </div>

          <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-text-secondary)", textAlign: "center", marginTop: 32 }}>
            {t("auth.login.noAccount")}{" "}
            <a href="/register" style={{ color: "var(--color-navy)", fontWeight: 600, textDecoration: "none", borderBottom: "1px solid var(--color-amber)" }}>
              {t("auth.login.signUpFree")}
            </a>
          </p>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) { .auth-left { display: none !important; } }
      `}</style>
    </div>
  );
}
