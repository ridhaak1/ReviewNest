import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const CATEGORY_KEYS = ["restaurant", "salon", "playground", "retail", "other"] as const;
const CATEGORY_EMOJIS: Record<string, string> = {
  restaurant: "🍽️", salon: "✂️", playground: "🎮", retail: "🛍️", other: "🏢",
};

const belgianProvinces = [
  { groupKey: "flemish", options: ["Antwerpen", "Limburg", "Oost-Vlaanderen", "Vlaams-Brabant", "West-Vlaanderen"] },
  { groupKey: "walloon", options: ["Henegouwen", "Luik", "Luxemburg", "Namen", "Waals-Brabant"] },
  { groupKey: "brussels", options: ["Brussel"] },
];

export default function Register() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [apiError, setApiError] = useState("");
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", businessName: "", category: "", city: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const steps = t("auth.register.steps", { returnObjects: true }) as string[];

  const set = (k: string) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  const validateStep = () => {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!form.name.trim()) e.name = t("auth.register.nameRequired");
      if (!form.email) e.email = t("auth.register.emailRequired");
      else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = t("auth.register.emailInvalid");
      if (!form.password) e.password = t("auth.register.passwordRequired");
      else if (form.password.length < 8) e.password = t("auth.register.passwordTooShort");
    }
    if (step === 1) {
      if (!form.businessName.trim()) e.businessName = t("auth.register.businessNameRequired");
      if (!form.category) e.category = t("auth.register.categoryRequired");
      if (!form.city.trim()) e.city = t("auth.register.cityRequired");
    }
    return e;
  };

  const next = async () => {
    const e = validateStep();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (step < 2) { setStep((s) => s + 1); return; }

    setLoading(true);
    setApiError("");
    try {
      await register({ name: form.name, email: form.email, password: form.password, ...(form.phone.trim() ? { phone: form.phone.trim() } : {}), businessName: form.businessName, category: form.category, city: form.city });
      setDone(true);
    } catch (err: any) {
      setApiError(err.response?.data?.message || t("auth.register.registrationFailed"));
    } finally {
      setLoading(false);
    }
  };

  const strength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();

  const strengthLabel = ["", t("auth.register.passwordWeak"), t("auth.register.passwordFair"), t("auth.register.passwordGood"), t("auth.register.passwordStrong")][strength];
  const strengthColor = ["", "#EF4444", "#F5A623", "#0D9488", "#16A34A"][strength];

  const leftItems = t("auth.register.leftItems", { returnObjects: true }) as string[];

  if (done) return <SuccessScreen name={form.name} onNavigate={() => navigate("/dashboard")} />;

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "var(--font-body)" }}>

      {/* Left panel */}
      <div className="auth-left" style={{ width: "42%", background: "var(--color-navy)", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "48px 52px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-5%", right: "-5%", width: 360, height: 360, background: "radial-gradient(circle, rgba(245,166,35,0.15) 0%, transparent 65%)", pointerEvents: "none" }} />

        <a href="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 10, zIndex: 1 }}>
          <img src="/mainlogo" alt="ReviewNest" style={{ height: 30, filter: "brightness(0) invert(1)" }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 20, color: "white", letterSpacing: "-0.02em" }}>
            Review<span style={{ color: "var(--color-amber)" }}>Nest</span>
          </span>
        </a>

        <div style={{ zIndex: 1 }}>
          <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(1.4rem, 2.5vw, 2rem)", color: "white", lineHeight: 1.3, marginBottom: 32 }}>
            {t("auth.register.leftTitle")}
          </p>
          {leftItems.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(245,166,35,0.15)", border: "1px solid rgba(245,166,35,0.35)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="#F5A623" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "rgba(255,255,255,0.70)" }}>{item}</span>
            </div>
          ))}
        </div>

        <div style={{ zIndex: 1 }}>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "rgba(255,255,255,0.30)", letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 12 }}>
            {t("auth.register.connectsWith")}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {["Google", "Facebook"].map((p) => (
              <span key={p} style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, color: "rgba(255,255,255,0.55)", padding: "4px 10px", borderRadius: 99, border: "1px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.04)" }}>{p}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-surface)", padding: "40px 24px" }}>
        <div style={{ width: "100%", maxWidth: 420 }}>

          {/* Step indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 36 }}>
            {steps.map((label, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13, background: i < step ? "var(--color-teal)" : i === step ? "var(--color-navy)" : "var(--color-border)", color: i <= step ? "white" : "var(--color-text-muted)", transition: "all 0.3s ease", flexShrink: 0 }}>
                    {i < step ? (
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M2.5 7l3 3 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : i + 1}
                  </div>
                  <span style={{ fontFamily: "var(--font-body)", fontSize: 10, fontWeight: 500, color: i === step ? "var(--color-navy)" : "var(--color-text-muted)", whiteSpace: "nowrap" }}>{label}</span>
                </div>
                {i < steps.length - 1 && (
                  <div style={{ flex: 1, height: 2, marginBottom: 22, marginLeft: 6, marginRight: 6, background: i < step ? "var(--color-teal)" : "var(--color-border)", transition: "background 0.3s ease" }} />
                )}
              </div>
            ))}
          </div>

          {/* Step title */}
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 26, color: "var(--color-navy)", letterSpacing: "-0.025em", marginBottom: 6 }}>
              {t(`auth.register.step${step}Title`)}
            </h1>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-text-secondary)" }}>
              {t(`auth.register.step${step}Subtitle`)}
            </p>
          </div>

          {/* Step 0 — Account */}
          {step === 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <Input label={t("auth.register.name")} placeholder="Sophie Martens" value={form.name} onChange={(e) => set("name")(e.target.value)} error={errors.name}
                icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>}
              />
              <Input label={t("auth.register.email")} type="email" placeholder={t("auth.register.emailPlaceholder")} value={form.email} onChange={(e) => set("email")(e.target.value)} error={errors.email}
                icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 01-2.06 0L2 7" /></svg>}
              />
              <div>
                <Input label={t("auth.register.password")} type={showPass ? "text" : "password"} placeholder={t("auth.register.passwordPlaceholder")} value={form.password} onChange={(e) => set("password")(e.target.value)} error={errors.password}
                  icon={
                    <button type="button" onClick={() => setShowPass((s) => !s)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)", padding: 0, display: "flex" }}>
                      {showPass ? (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                      ) : (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                      )}
                    </button>
                  }
                />
                {form.password && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                      {[1,2,3,4].map((i) => (
                        <div key={i} style={{ flex: 1, height: 3, borderRadius: 99, background: i <= strength ? strengthColor : "var(--color-border)", transition: "background 0.2s ease" }} />
                      ))}
                    </div>
                    <p style={{ fontFamily: "var(--font-body)", fontSize: 11, color: strengthColor }}>{strengthLabel}</p>
                  </div>
                )}
              </div>
              <Input label={t("auth.register.phone")} type="tel" placeholder={t("auth.register.phonePlaceholder")} value={form.phone} onChange={(e) => set("phone")(e.target.value)}
                icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.68A2 2 0 012 .84h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.63a16 16 0 006.29 6.29l1.15-1.15a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" /></svg>}
              />
            </div>
          )}

          {/* Step 1 — Business */}
          {step === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <Input label={t("auth.register.businessName")} placeholder={t("auth.register.businessNamePlaceholder")} value={form.businessName} onChange={(e) => set("businessName")(e.target.value)} error={errors.businessName}
                icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>}
              />
              <div>
                <label style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, color: "var(--color-navy)", display: "block", marginBottom: 6 }}>
                  {t("auth.register.businessType")}
                </label>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {CATEGORY_KEYS.map((key) => (
                    <button key={key} type="button" onClick={() => set("category")(key)}
                      style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderRadius: 10, border: `1.5px solid ${form.category === key ? "var(--color-navy)" : "var(--color-border)"}`, background: form.category === key ? "var(--color-navy)" : "white", cursor: "pointer", textAlign: "left", fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, color: form.category === key ? "white" : "var(--color-text-primary)", transition: "all 0.15s ease" }}>
                      <span style={{ fontSize: 16 }}>{CATEGORY_EMOJIS[key]}</span>
                      <span>{t(`auth.register.categories.${key}`)}</span>
                    </button>
                  ))}
                </div>
                {errors.category && <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-red-soft)", marginTop: 6 }}>{errors.category}</p>}
              </div>

              <div>
                <label style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, color: "var(--color-navy)", display: "block", marginBottom: 6 }}>
                  {t("auth.register.province")}
                </label>
                <div style={{ position: "relative" }}>
                  <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "var(--color-text-muted)", display: "flex" }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  </div>
                  <select value={form.city} onChange={(e) => set("city")(e.target.value)}
                    style={{ width: "100%", padding: "10px 36px 10px 36px", borderRadius: 10, border: `1.5px solid ${errors.city ? "#EF4444" : "var(--color-border)"}`, background: "white", fontFamily: "var(--font-body)", fontSize: 14, color: form.city ? "var(--color-text-primary)" : "var(--color-text-muted)", appearance: "none", cursor: "pointer", outline: "none" }}>
                    <option value="">{t("auth.register.selectProvince")}</option>
                    {belgianProvinces.map((group) => (
                      <optgroup key={group.groupKey} label={t(`auth.register.provinceGroups.${group.groupKey}`)}>
                        {group.options.map((province) => (
                          <option key={province} value={province}>{province}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <div style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "var(--color-text-muted)", display: "flex" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                  </div>
                </div>
                {errors.city && <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "#EF4444", marginTop: 6 }}>{errors.city}</p>}
              </div>
            </div>
          )}

          {/* Step 2 — Platforms */}
          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {([
                { key: "Google", nameKey: "platformGoogle", descKey: "platformGoogleDesc", color: "#4285F4" },
                { key: "Facebook", nameKey: "platformFacebook", descKey: "platformFacebookDesc", color: "#1877F2" },
              ]).map((p) => (
                <div key={p.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderRadius: 12, border: "1px solid var(--color-border)", background: "white" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
                    <div>
                      <p style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14, color: "var(--color-navy)" }}>{t(`auth.register.${p.nameKey}`)}</p>
                      <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)" }}>{t(`auth.register.${p.descKey}`)}</p>
                    </div>
                  </div>
                  <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, color: "var(--color-text-muted)", background: "var(--color-bg)", border: "1px solid var(--color-border)", padding: "5px 12px", borderRadius: 99 }}>
                    {t("auth.register.platformConnectLater")}
                  </span>
                </div>
              ))}
              <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)", textAlign: "center", marginTop: 4 }}>
                {t("auth.register.skipPlatforms")}
              </p>
            </div>
          )}

          {step === 2 && apiError && (
            <div style={{ background: "#FEF2F2", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "10px 14px", fontFamily: "var(--font-body)", fontSize: 13, color: "#EF4444", marginTop: 16 }}>
              {apiError}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: "flex", gap: 10, marginTop: 28 }}>
            {step > 0 && (
              <Button variant="ghost" onClick={() => setStep((s) => s - 1)} style={{ borderRadius: 12, padding: "13px 20px" }}>
                {t("auth.register.back")}
              </Button>
            )}
            <Button onClick={next} loading={loading} style={{ flex: 1, justifyContent: "center", borderRadius: 12, padding: "13px" }}>
              {step === 2 ? (loading ? t("auth.register.loading") : t("auth.register.submit")) : t("auth.register.continue")}
            </Button>
          </div>

          {step === 0 && (
            <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-text-secondary)", textAlign: "center", marginTop: 24 }}>
              {t("auth.register.hasAccount")}{" "}
              <a href="/login" style={{ color: "var(--color-navy)", fontWeight: 600, textDecoration: "none", borderBottom: "1px solid var(--color-amber)" }}>
                {t("auth.register.signIn")}
              </a>
            </p>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) { .auth-left { display: none !important; } }
      `}</style>
    </div>
  );
}

function SuccessScreen({ name, onNavigate }: { name: string; onNavigate: () => void }) {
  const { t } = useTranslation();
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-navy)", padding: 24 }}>
      <div style={{ textAlign: "center", maxWidth: 440 }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(245,166,35,0.15)", border: "2px solid rgba(245,166,35,0.40)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 28px", fontSize: 32 }}>🎉</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 28, color: "white", letterSpacing: "-0.025em", marginBottom: 12 }}>
          {t("auth.register.successTitle")}{name ? `, ${name.split(" ")[0]}` : ""}!
        </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: 16, color: "rgba(255,255,255,0.55)", lineHeight: 1.7, marginBottom: 36 }}>
          {t("auth.register.successSubtitle")}
        </p>
        <a href="/dashboard" onClick={(e) => { e.preventDefault(); onNavigate(); }}
          style={{ fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 16, color: "var(--color-navy)", textDecoration: "none", padding: "14px 36px", borderRadius: "var(--radius-full)", background: "var(--color-amber)", display: "inline-block", boxShadow: "0 4px 24px rgba(245,166,35,0.35)" }}>
          {t("auth.register.successCta")}
        </a>
      </div>
    </div>
  );
}
