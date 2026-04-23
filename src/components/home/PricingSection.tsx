import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

const CheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="8" cy="8" r="8" fill="rgba(13,148,136,0.12)" />
    <path d="M5 8l2 2 4-4" stroke="#0D9488" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const XIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="8" cy="8" r="8" fill="rgba(0,0,0,0.04)" />
    <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#C0C9D8" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const plans = [
  { key: "starter", price: { monthly: 0, yearly: 0 }, highlight: false, ctaHref: "/register", features: ["f1","f2","f3","f4","f5"], missing: ["m1","m2","m3","m4"] },
  { key: "growth",  price: { monthly: 29, yearly: 23 }, highlight: true,  ctaHref: "/register?plan=growth", features: ["f1","f2","f3","f4","f5","f6","f7"], missing: ["m1","m2"] },
  { key: "pro",     price: { monthly: 69, yearly: 55 }, highlight: false, ctaHref: "/contact", features: ["f1","f2","f3","f4","f5","f6","f7","f8"], missing: [] },
];

export default function PricingSection() {
  const { t } = useTranslation();
  const { ref, visible } = useReveal();
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" ref={ref} style={{ padding: "100px 24px 80px", background: "var(--color-surface)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 52 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", color: "var(--color-navy)", letterSpacing: "-0.03em", marginBottom: 10, opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(20px)", transition: "all 0.6s ease" }}>
            {t("home.pricing.title")}
          </h2>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 16, color: "var(--color-text-secondary)", maxWidth: 440, margin: "0 auto 28px" }}>
            {t("home.pricing.subtitle")}
          </p>
          <div style={{ display: "inline-flex", alignItems: "center", background: "white", border: "1px solid var(--color-border)", borderRadius: "var(--radius-full)", padding: "5px 6px" }}>
            <button onClick={() => setYearly(false)} style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, padding: "7px 18px", borderRadius: "var(--radius-full)", border: "none", cursor: "pointer", background: !yearly ? "var(--color-navy)" : "transparent", color: !yearly ? "white" : "var(--color-text-secondary)", transition: "all 0.2s ease" }}>
              {t("home.pricing.monthly")}
            </button>
            <button onClick={() => setYearly(true)} style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, padding: "7px 18px", borderRadius: "var(--radius-full)", border: "none", cursor: "pointer", background: yearly ? "var(--color-navy)" : "transparent", color: yearly ? "white" : "var(--color-text-secondary)", transition: "all 0.2s ease", display: "flex", alignItems: "center", gap: 8 }}>
              {t("home.pricing.yearly")}
              <span style={{ fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 11, color: "#0D9488", background: "rgba(13,148,136,0.10)", padding: "2px 7px", borderRadius: 99 }}>−20%</span>
            </button>
          </div>
        </div>

        {/* Plan cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, alignItems: "start", marginBottom: 56 }}>
          {plans.map((plan, i) => (
            <div key={plan.key}
              style={{ background: plan.highlight ? "var(--color-navy)" : "white", border: plan.highlight ? "2px solid var(--color-amber)" : "1px solid var(--color-border)", borderRadius: 22, padding: "32px 28px", position: "relative", boxShadow: plan.highlight ? "var(--shadow-lg)" : "var(--shadow-sm)", opacity: visible ? 1 : 0, transform: visible ? plan.highlight ? "scale(1.02)" : "none" : "translateY(28px)", transition: `all 0.6s ease ${i * 0.12}s` }}>
              {plan.key === "growth" && (
                <div style={{ position: "absolute", top: -13, left: "50%", transform: "translateX(-50%)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 12, color: "var(--color-navy)", background: "var(--color-amber)", padding: "4px 14px", borderRadius: 99, whiteSpace: "nowrap", boxShadow: "var(--shadow-amber)" }}>
                  ★ {t(`home.plans.${plan.key}.badge`)}
                </div>
              )}
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18, color: plan.highlight ? "white" : "var(--color-navy)", marginBottom: 4 }}>
                  {t(`home.plans.${plan.key}.name`)}
                </h3>
                <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: plan.highlight ? "rgba(255,255,255,0.55)" : "var(--color-text-secondary)", lineHeight: 1.55 }}>
                  {t(`home.plans.${plan.key}.desc`)}
                </p>
              </div>
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 4 }}>
                  <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 42, lineHeight: 1, color: plan.highlight ? "white" : "var(--color-navy)" }}>
                    €{plan.price.monthly === 0 ? "0" : yearly ? plan.price.yearly : plan.price.monthly}
                  </span>
                  <span style={{ fontFamily: "var(--font-body)", fontSize: 14, color: plan.highlight ? "rgba(255,255,255,0.45)" : "var(--color-text-muted)", marginBottom: 6 }}>
                    {plan.price.monthly === 0 ? t("home.pricing.forever") : `${t("home.pricing.mo")}${yearly ? `, ${t("home.pricing.billedYearly")}` : ""}`}
                  </span>
                </div>
                {yearly && plan.price.monthly > 0 && (
                  <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: plan.highlight ? "rgba(255,255,255,0.35)" : "var(--color-text-muted)", marginTop: 4 }}>
                    {t("home.pricing.was")} €{plan.price.monthly}{t("home.pricing.mo")}
                  </p>
                )}
              </div>
              <a href={plan.ctaHref}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 15, textDecoration: "none", padding: "13px 20px", borderRadius: "var(--radius-full)", marginBottom: 28, background: plan.highlight ? "var(--color-amber)" : "var(--color-surface)", color: "var(--color-navy)", border: plan.highlight ? "none" : "1px solid var(--color-border)", boxShadow: plan.highlight ? "var(--shadow-amber)" : "none", transition: "all 0.2s ease" }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = plan.highlight ? "0 8px 28px rgba(245,166,35,0.45)" : "var(--shadow-md)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = plan.highlight ? "var(--shadow-amber)" : "none"; }}>
                {t(`home.plans.${plan.key}.cta`)} →
              </a>
              <div style={{ height: 1, background: plan.highlight ? "rgba(255,255,255,0.10)" : "var(--color-border)", marginBottom: 24 }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
                {plan.features.map((fk) => (
                  <div key={fk} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <CheckIcon />
                    <span style={{ fontFamily: "var(--font-body)", fontSize: 14, color: plan.highlight ? "rgba(255,255,255,0.80)" : "var(--color-text-primary)" }}>
                      {t(`home.plans.${plan.key}.${fk}`)}
                    </span>
                  </div>
                ))}
                {plan.missing.map((mk) => (
                  <div key={mk} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <XIcon />
                    <span style={{ fontFamily: "var(--font-body)", fontSize: 14, color: plan.highlight ? "rgba(255,255,255,0.25)" : "var(--color-text-muted)", textDecoration: "line-through" }}>
                      {t(`home.plans.${plan.key}.${mk}`)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Mini CTA */}
        <div style={{ position: "relative", background: "var(--color-navy)", borderRadius: 24, padding: "48px 40px", textAlign: "center", overflow: "hidden", opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(20px)", transition: "all 0.7s ease 0.5s" }}>
          <div style={{ position: "absolute", top: -50, right: -50, width: 260, height: 260, background: "radial-gradient(circle, rgba(245,166,35,0.18) 0%, transparent 65%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -40, left: -40, width: 200, height: 200, background: "radial-gradient(circle, rgba(13,148,136,0.10) 0%, transparent 65%)", pointerEvents: "none" }} />
          <p style={{ fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 500, color: "var(--color-amber)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>
            {t("home.pricing.ctaPill")}
          </p>
          <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(1.4rem, 3vw, 2rem)", color: "white", letterSpacing: "-0.025em", lineHeight: 1.2, marginBottom: 12 }}>
            {t("home.pricing.ctaTitle")}
          </h3>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "rgba(255,255,255,0.50)", maxWidth: 380, margin: "0 auto 28px" }}>
            {t("home.pricing.ctaSubtitle")}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
            <a href="/register"
              style={{ fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 15, color: "var(--color-navy)", textDecoration: "none", padding: "13px 32px", borderRadius: "var(--radius-full)", background: "var(--color-amber)", boxShadow: "0 4px 20px rgba(245,166,35,0.35)", transition: "all 0.2s ease", display: "inline-flex", alignItems: "center", gap: 8 }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(245,166,35,0.50)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(245,166,35,0.35)"; }}>
              {t("home.pricing.ctaStart")}
            </a>
            <a href="#how-it-works"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 15, color: "rgba(255,255,255,0.65)", textDecoration: "none", padding: "13px 24px", borderRadius: "var(--radius-full)", border: "1px solid rgba(255,255,255,0.15)", transition: "all 0.2s ease" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.35)"; e.currentTarget.style.color = "white"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; e.currentTarget.style.color = "rgba(255,255,255,0.65)"; }}>
              {t("home.pricing.ctaLearn")}
            </a>
          </div>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "rgba(255,255,255,0.25)", marginTop: 20 }}>
            {t("home.pricing.ctaTrial")}
          </p>
        </div>
      </div>
    </section>
  );
}
