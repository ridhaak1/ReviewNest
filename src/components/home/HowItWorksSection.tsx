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

const steps = [
  { num: "01", titleKey: "home.howItWorks.step1Title", descKey: "home.howItWorks.step1Desc" },
  { num: "02", titleKey: "home.howItWorks.step2Title", descKey: "home.howItWorks.step2Desc" },
  { num: "03", titleKey: "home.howItWorks.step3Title", descKey: "home.howItWorks.step3Desc" },
];

export default function HowItWorksSection() {
  const { t } = useTranslation();
  const { ref, visible } = useReveal();

  return (
    <section id="how-it-works" ref={ref} style={{ padding: "100px 24px", background: "white" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", color: "var(--color-navy)", letterSpacing: "-0.03em", marginBottom: 12, opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(20px)", transition: "all 0.6s ease" }}>
            {t("home.howItWorks.title")}
          </h2>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 16, color: "var(--color-text-secondary)", maxWidth: 480, margin: "0 auto" }}>
            {t("home.howItWorks.subtitle")}
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 32, position: "relative" }}>
          {steps.map((step, i) => (
            <div key={i} style={{ position: "relative", opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(28px)", transition: `all 0.6s ease ${i * 0.15}s` }}>
              {i < steps.length - 1 && (
                <div style={{ position: "absolute", top: 28, right: -16, width: 32, height: 1, background: "var(--color-border)", zIndex: 0 }} />
              )}
              <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 20, padding: "32px 28px" }}>
                <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 48, height: 48, borderRadius: 14, background: "var(--color-navy)", color: "var(--color-amber)", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15, marginBottom: 20 }}>
                  {step.num}
                </div>
                <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 18, color: "var(--color-navy)", marginBottom: 10 }}>
                  {t(step.titleKey)}
                </h3>
                <p style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--color-text-secondary)", lineHeight: 1.65 }}>
                  {t(step.descKey)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
