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

const testimonials = [
  { name: "Sophie Martens", role: "Owner, Bistro Volta — Ghent", avatar: "SM", rating: 5, text: '"Before ReviewNest I had no idea what people wrote about us on Google and Facebook. Now I see everything in one place and respond the same day."' },
  { name: "Karim Benali", role: "Manager, BarberKing — Brussels", avatar: "KB", rating: 5, text: '"The weekly report every Monday morning is a game changer. I know exactly where we stand without checking five different apps."' },
  { name: "Lena Van der Berg", role: "Director, PlayZone Kids — Antwerp", avatar: "LV", rating: 5, text: '"We got alerted about a 1-star review within minutes. We resolved the complaint and turned it into a 5-star the next week."' },
];

export default function TestimonialsSection() {
  const { t } = useTranslation();
  const { ref, visible } = useReveal();

  return (
    <section id="testimonials" ref={ref} style={{ padding: "100px 24px", background: "white" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", color: "var(--color-navy)", letterSpacing: "-0.03em", marginBottom: 12, opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(20px)", transition: "all 0.6s ease" }}>
            {t("home.testimonials.title")}
          </h2>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 16, color: "var(--color-text-secondary)", maxWidth: 440, margin: "0 auto" }}>
            {t("home.testimonials.subtitle")}
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
          {testimonials.map((item, i) => (
            <div key={i} style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 20, padding: "28px 24px", opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(24px)", transition: `all 0.6s ease ${i * 0.15}s` }}>
              <Stars n={item.rating} />
              <p style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--color-text-primary)", lineHeight: 1.7, margin: "16px 0 24px", fontStyle: "italic" }}>
                {item.text}
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--color-navy)", color: "var(--color-amber)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
                  {item.avatar}
                </div>
                <div>
                  <p style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14, color: "var(--color-navy)" }}>{item.name}</p>
                  <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)" }}>{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
