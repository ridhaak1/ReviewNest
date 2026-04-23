import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import type { AppLanguage } from "../../context/AuthContext";
import i18n from "../../i18n";

export const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useTranslation();
  const { isAuthenticated, changeLanguage } = useAuth();
  const currentLang = i18n.language as AppLanguage;

  const navLinks = [
    { label: t("home.nav.features"), href: "#features" },
    { label: t("home.nav.pricing"), href: "#pricing" },
    { label: t("home.nav.howItWorks"), href: "#how-it-works" },
  ];

  const LangToggle = () => (
    <div
      style={{
        display: "flex",
        background: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: 99,
        padding: "2px 3px",
        gap: 1,
      }}
    >
      {(["en", "nl"] as AppLanguage[]).map((lang) => {
        const isActive = currentLang === lang;
        return (
          <button
            key={lang}
            onClick={() => changeLanguage(lang)}
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: isActive ? 700 : 500,
              fontSize: 11,
              padding: "3px 9px",
              borderRadius: 99,
              border: "none",
              cursor: "pointer",
              background: isActive ? "var(--color-navy)" : "transparent",
              color: isActive ? "var(--color-amber)" : "var(--color-text-muted)",
              transition: "all 0.15s ease",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            {lang}
          </button>
        );
      })}
    </div>
  );

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        backgroundColor: "white",
        borderBottom: "1px solid var(--color-border)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 var(--space-6)",
          height: "72px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Logo */}
        <a href="/" style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", textDecoration: "none" }}>
          <img
            src="/mainlogo"
            alt="ReviewNest"
            style={{ height: "36px", width: "auto" }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "var(--text-xl)",
              color: "var(--color-navy)",
              letterSpacing: "-0.02em",
            }}
          >
            Review<span style={{ color: "var(--color-amber)" }}>Nest</span>
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="desktop-nav" style={{ display: "flex", alignItems: "center", gap: "var(--space-8)" }}>
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: "var(--text-sm)",
                color: "var(--color-text-secondary)",
                textDecoration: "none",
                transition: "color 0.2s ease",
                letterSpacing: "0.01em",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-navy)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-text-secondary)")}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="desktop-cta" style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          {isAuthenticated ? (
            <a
              href="/dashboard"
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 600,
                fontSize: "var(--text-sm)",
                color: "var(--color-navy)",
                textDecoration: "none",
                padding: "var(--space-2) var(--space-5)",
                borderRadius: "var(--radius-full)",
                background: "var(--color-amber)",
                boxShadow: "var(--shadow-amber)",
              }}
            >
              {t("home.nav.dashboard")}
            </a>
          ) : (
            <>
              <a
                href="/login"
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: "var(--text-sm)",
                  color: "var(--color-text-secondary)",
                  textDecoration: "none",
                  padding: "var(--space-2) var(--space-4)",
                  borderRadius: "var(--radius-full)",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--color-surface)"; e.currentTarget.style.color = "var(--color-navy)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--color-text-secondary)"; }}
              >
                {t("home.nav.login")}
              </a>
              <a
                href="/register"
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 600,
                  fontSize: "var(--text-sm)",
                  color: "var(--color-navy)",
                  textDecoration: "none",
                  padding: "var(--space-2) var(--space-5)",
                  borderRadius: "var(--radius-full)",
                  background: "var(--color-amber)",
                  boxShadow: "var(--shadow-amber)",
                }}
              >
                {t("home.nav.start")}
              </a>
            </>
          )}
          {!isAuthenticated && <LangToggle />}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="mobile-menu-btn"
          style={{
            display: "none",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "var(--space-2)",
            borderRadius: "var(--radius-md)",
            color: "var(--color-navy)",
          }}
          aria-label="Toggle menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {menuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className="mobile-menu"
        style={{
          display: menuOpen ? "flex" : "none",
          flexDirection: "column",
          padding: "var(--space-4) var(--space-6) var(--space-6)",
          background: "white",
          borderTop: "1px solid var(--color-border)",
          gap: "var(--space-1)",
        }}
      >
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={() => setMenuOpen(false)}
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 500,
              fontSize: "var(--text-base)",
              color: "var(--color-text-secondary)",
              textDecoration: "none",
              padding: "var(--space-3) var(--space-2)",
              borderRadius: "var(--radius-md)",
            }}
          >
            {link.label}
          </a>
        ))}

        <div style={{ height: "1px", background: "var(--color-border)", margin: "var(--space-2) 0" }} />

        <div style={{ padding: "var(--space-1) var(--space-2)" }}>
          <LangToggle />
        </div>

        {isAuthenticated ? (
          <a
            href="/dashboard"
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 600,
              fontSize: "var(--text-sm)",
              color: "var(--color-navy)",
              textDecoration: "none",
              padding: "var(--space-3)",
              borderRadius: "var(--radius-full)",
              background: "var(--color-amber)",
              textAlign: "center",
            }}
          >
            {t("home.nav.dashboard")}
          </a>
        ) : (
          <>
            <a
              href="/login"
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: "var(--text-base)",
                color: "var(--color-navy)",
                textDecoration: "none",
                padding: "var(--space-3)",
                borderRadius: "var(--radius-md)",
              }}
            >
              {t("home.nav.login")}
            </a>
            <a
              href="/register"
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 600,
                fontSize: "var(--text-base)",
                color: "var(--color-navy)",
                textDecoration: "none",
                padding: "var(--space-3)",
                borderRadius: "var(--radius-full)",
                background: "var(--color-amber)",
                textAlign: "center",
                marginTop: "var(--space-2)",
              }}
            >
              {t("home.nav.start")}
            </a>
          </>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav, .desktop-cta { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
        @media (min-width: 769px) {
          .mobile-menu { display: none !important; }
        }
      `}</style>
    </header>
  );
};
