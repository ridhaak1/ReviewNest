import { useTranslation } from "react-i18next";

export default function PlatformBarSection() {
  const { t } = useTranslation();

  return (
    <section style={{ background: "var(--color-surface)", borderBottom: "1px solid var(--color-border)", padding: "18px 24px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "8px 32px" }}>
        <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
          {t("home.platformBar")}
        </span>
        {["Google", "Facebook"].map((p) => (
          <span key={p} style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14, color: "var(--color-text-secondary)", letterSpacing: "-0.01em" }}>{p}</span>
        ))}
      </div>
    </section>
  );
}
