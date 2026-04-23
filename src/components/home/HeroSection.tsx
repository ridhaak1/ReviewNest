import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

function Stars({ n = 5 }: { n?: number }) {
  return (
    <span style={{ display: "flex", gap: 2 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 20 20" fill={i < n ? "#F5A623" : "#E2E8F2"}>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

function DashboardMock() {
  return (
    <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)", borderRadius: 20, padding: 24, backdropFilter: "blur(8px)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14, color: "rgba(255,255,255,0.9)" }}>Reputation Overview</span>
        <span style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "#34D399", background: "rgba(52,211,153,0.12)", padding: "3px 10px", borderRadius: 99 }}>● Live</span>
      </div>
      <div style={{ display: "flex", gap: 16, marginBottom: 20, alignItems: "flex-end" }}>
        <div>
          <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 48, color: "var(--color-amber)", lineHeight: 1 }}>4.7</p>
          <Stars />
          <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "rgba(255,255,255,0.40)", marginTop: 6 }}>Based on 312 reviews</p>
        </div>
        <div style={{ flex: 1 }}>
          {[5, 4, 3, 2, 1].map((n) => (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "rgba(255,255,255,0.40)", width: 8 }}>{n}</span>
              <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 99, background: "var(--color-amber)", width: `${[82, 12, 4, 1, 1][5 - n]}%`, opacity: 0.85 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
        {[{ name: "Google", rating: "4.8", color: "#4285F4" }, { name: "Facebook", rating: "4.6", color: "#1877F2" }].map((p) => (
          <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "6px 12px" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.color, display: "inline-block" }} />
            <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "rgba(255,255,255,0.70)" }}>{p.name}</span>
            <span style={{ fontFamily: "var(--font-display)", fontSize: 12, fontWeight: 700, color: "var(--color-amber)" }}>{p.rating}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.20)", borderRadius: 12, padding: "10px 14px" }}>
        <span style={{ fontSize: 14 }}>🔔</span>
        <div>
          <p style={{ fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 12, color: "#FCA5A5" }}>New 1-star review on Google</p>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "rgba(255,255,255,0.35)" }}>2 minutes ago · Click to respond</p>
        </div>
      </div>
    </div>
  );
}

export default function HeroSection() {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);

  return (
    <section style={{ position: "relative", overflow: "hidden", background: "var(--color-navy)", minHeight: "92vh", display: "flex", alignItems: "center" }}>
      {/* Background decorations */}
      <div style={{ position: "absolute", inset: 0, opacity: 0.06, backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "48px 48px", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: "-10%", right: "-5%", width: 520, height: 520, background: "radial-gradient(circle, rgba(245,166,35,0.18) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "5%", left: "-8%", width: 360, height: 360, background: "radial-gradient(circle, rgba(13,148,136,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 24px", position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "1fr", gap: 60, alignItems: "center" }} className="hero-grid">
        <div>
          {/* Badge */}
          <div style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(20px)", transition: "all 0.7s ease", marginBottom: 24 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, color: "#8A5E00", background: "var(--color-amber-pale)", border: "1px solid rgba(245,166,35,0.30)", padding: "5px 14px", borderRadius: "var(--radius-full)", letterSpacing: "0.04em", textTransform: "uppercase" }}>
              {t("home.hero.pill")}
            </span>
          </div>

          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(2.4rem, 5vw, 3.8rem)", color: "white", lineHeight: 1.1, letterSpacing: "-0.03em", marginBottom: 24, opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(24px)", transition: "all 0.75s ease 0.1s" }}>
            {t("home.hero.title1")}
            <br />
            <span style={{ color: "var(--color-amber)" }}>{t("home.hero.title2")}</span>
          </h1>

          <p style={{ fontFamily: "var(--font-body)", fontSize: "clamp(1rem, 2vw, 1.2rem)", color: "rgba(255,255,255,0.60)", lineHeight: 1.75, maxWidth: 520, marginBottom: 40, opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(20px)", transition: "all 0.75s ease 0.2s" }}>
            {t("home.hero.subtitle")}
          </p>

          {/* CTAs */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 48, opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(16px)", transition: "all 0.75s ease 0.35s" }}>
            <a href="/register"
              style={{ fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 16, color: "var(--color-navy)", textDecoration: "none", padding: "14px 32px", borderRadius: "var(--radius-full)", background: "var(--color-amber)", boxShadow: "0 4px 24px rgba(245,166,35,0.35)", transition: "all 0.2s ease", display: "inline-flex", alignItems: "center", gap: 8 }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(245,166,35,0.45)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 24px rgba(245,166,35,0.35)"; }}>
              {t("home.hero.cta")} <span>→</span>
            </a>
            <a href="#how-it-works"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, color: "rgba(255,255,255,0.75)", textDecoration: "none", padding: "14px 28px", borderRadius: "var(--radius-full)", border: "1px solid rgba(255,255,255,0.15)", transition: "all 0.2s ease", display: "inline-flex", alignItems: "center", gap: 8 }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.35)"; e.currentTarget.style.color = "white"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; e.currentTarget.style.color = "rgba(255,255,255,0.75)"; }}>
              {t("home.hero.howItWorks")}
            </a>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 24, opacity: mounted ? 1 : 0, transition: "all 0.75s ease 0.5s" }}>
            {[
              { stat: "500+", labelKey: "home.hero.stat1" },
              { stat: "4.9★", labelKey: "home.hero.stat2" },
              { stat: "6", labelKey: "home.hero.stat3" },
            ].map(({ stat, labelKey }) => (
              <div key={labelKey}>
                <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 22, color: "white", lineHeight: 1 }}>{stat}</p>
                <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "rgba(255,255,255,0.40)", marginTop: 4 }}>{t(labelKey)}</p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(32px) scale(0.97)", transition: "all 0.85s ease 0.3s" }}>
          <DashboardMock />
        </div>
      </div>

      <style>{`@media(min-width:860px){ .hero-grid{ grid-template-columns: 1fr 1fr !important; } }`}</style>
    </section>
  );
}
