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

const features = [
  { icon: "⬡", titleKey: "home.features.f1Title", descKey: "home.features.f1Desc" },
  { icon: "◎", titleKey: "home.features.f2Title", descKey: "home.features.f2Desc" },
  { icon: "▦", titleKey: "home.features.f3Title", descKey: "home.features.f3Desc" },
  { icon: "◈", titleKey: "home.features.f4Title", descKey: "home.features.f4Desc" },
  { icon: "◉", titleKey: "home.features.f5Title", descKey: "home.features.f5Desc" },
  { icon: "◆", titleKey: "home.features.f6Title", descKey: "home.features.f6Desc" },
];

export default function FeaturesSection() {
  const { t } = useTranslation();
  const { ref, visible } = useReveal();

  return (
    <section id="features" ref={ref} style={{ padding: "100px 24px", background: "var(--color-surface)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", color: "var(--color-navy)", letterSpacing: "-0.03em", marginBottom: 12, opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(20px)", transition: "all 0.6s ease" }}>
            {t("home.features.title")}
          </h2>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 16, color: "var(--color-text-secondary)", maxWidth: 480, margin: "0 auto" }}>
            {t("home.features.subtitle")}
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
          {features.map((f, i) => (
            <div key={i}
              style={{ background: "white", border: "1px solid var(--color-border)", borderRadius: 20, padding: "28px 24px", transition: "all 0.25s ease", cursor: "default", opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(24px)" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--color-amber)"; e.currentTarget.style.boxShadow = "var(--shadow-amber)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--color-amber-pale)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 18 }}>
                {f.icon}
              </div>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 17, color: "var(--color-navy)", marginBottom: 10 }}>
                {t(f.titleKey)}
              </h3>
              <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-text-secondary)", lineHeight: 1.65 }}>
                {t(f.descKey)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
