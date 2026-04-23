import { useState, useRef, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";

/* ─── Nav items — labelKey maps to locales/*.json nav.* ─── */
const navItems = [
  {
    labelKey: "nav.dashboard",
    href: "/dashboard",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    labelKey: "nav.reviews",
    href: "/dashboard/reviews",
    badge: "2",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
  },
  {
    labelKey: "nav.analytics",
    href: "/dashboard/analytics",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
  {
    labelKey: "nav.platforms",
    href: "/dashboard/platforms",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </svg>
    ),
  },
  {
    labelKey: "nav.reports",
    href: "/dashboard/reports",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <line x1="10" y1="9" x2="8" y2="9" />
      </svg>
    ),
  },
];

const bottomItems = [
  {
    labelKey: "nav.simulator",
    href: "/dashboard/simulator",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2v-4M9 21H5a2 2 0 01-2-2v-4m0 0h18" />
      </svg>
    ),
  },
  {
    labelKey: "nav.settings",
    href: "/dashboard/settings",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
      </svg>
    ),
  },
];

/* ─── Alert dot ─── */
const AlertDot = () => (
  <span
    style={{
      display: "inline-flex",
      width: 7,
      height: 7,
      borderRadius: "50%",
      background: "#EF4444",
      boxShadow: "0 0 0 2px rgba(239,68,68,0.25)",
      animation: "pulse-dot 2s ease-in-out infinite",
    }}
  />
);

/* ─── Sidebar ─── */
export const Sidebar = ({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) => {
  const { user, business, logout } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [userMenuOpen]);

  const bizInitials =
    business?.name
      ?.split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ?? "BV";

  const userInitials =
    user?.name
      ?.split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ?? "U";

  const linkStyle = (isActive: boolean): React.CSSProperties => ({
    display: "flex",
    alignItems: "center",
    gap: collapsed ? 0 : 12,
    justifyContent: collapsed ? "center" : "flex-start",
    padding: collapsed ? "11px" : "10px 14px",
    borderRadius: 10,
    textDecoration: "none",
    fontFamily: "var(--font-body)",
    fontWeight: isActive ? 600 : 400,
    fontSize: 14,
    color: isActive ? "var(--color-navy)" : "var(--color-text-secondary)",
    background: isActive ? "var(--color-amber-pale)" : "transparent",
    border: isActive
      ? "1px solid rgba(245,166,35,0.20)"
      : "1px solid transparent",
    transition: "all 0.15s ease",
    position: "relative",
    whiteSpace: "nowrap",
    overflow: "hidden",
  });

  return (
    <>
      <aside
        style={{
          width: collapsed ? 64 : 240,
          height: "100vh",
          background: "white",
          borderRight: "1px solid var(--color-border)",
          display: "flex",
          flexDirection: "column",
          transition: "width 0.25s ease",
          flexShrink: 0,
          overflowX: "hidden",
          overflowY: "auto",
          zIndex: 40,
        }}
      >
        {/* Logo area */}
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "space-between",
            padding: collapsed ? "0 12px" : "0 16px 0 20px",
            borderBottom: "1px solid var(--color-border)",
            flexShrink: 0,
          }}
        >
          {!collapsed && (
            <a
              href="/"
              style={{
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <img
                src="/mainlogo"
                alt="ReviewNest"
                style={{ height: 26, width: "auto" }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 16,
                  color: "var(--color-navy)",
                  letterSpacing: "-0.02em",
                }}
              >
                Review<span style={{ color: "var(--color-amber)" }}>Nest</span>
              </span>
            </a>
          )}

          {collapsed && (
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: "var(--color-navy)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 13,
                  color: "var(--color-amber)",
                }}
              >
                R
              </span>
            </div>
          )}

          {!collapsed && (
            <button
              onClick={onToggle}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--color-text-muted)",
                padding: 6,
                borderRadius: 6,
                display: "flex",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--color-surface)";
                e.currentTarget.style.color = "var(--color-navy)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "none";
                e.currentTarget.style.color = "var(--color-text-muted)";
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          )}
        </div>

        {/* Business selector */}
        {!collapsed && (
          <div style={{ padding: "12px 12px 0" }}>
            <button
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: 10,
                border: "1px solid var(--color-border)",
                background: "var(--color-surface)",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--color-amber)";
                e.currentTarget.style.background = "var(--color-amber-pale)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--color-border)";
                e.currentTarget.style.background = "var(--color-surface)";
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: "var(--color-navy)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: 11,
                    color: "var(--color-amber)",
                  }}
                >
                  {bizInitials}
                </span>
              </div>
              <div style={{ flex: 1, textAlign: "left", overflow: "hidden" }}>
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                    fontSize: 13,
                    color: "var(--color-navy)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {business?.name ?? "Your Business"}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 11,
                    color: "var(--color-text-muted)",
                  }}
                >
                  {business?.city ?? ""} · {business?.category ?? ""}
                </p>
              </div>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--color-text-muted)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>
        )}

        {/* Nav */}
        <nav
          style={{
            flex: 1,
            padding: "12px 12px 0",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          {!collapsed && (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 10,
                color: "var(--color-text-muted)",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding: "8px 6px 6px",
              }}
            >
              Menu
            </p>
          )}

          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <div key={item.href} style={{ position: "relative" }}>
                <NavLink
                  to={item.href}
                  style={linkStyle(isActive)}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = "var(--color-surface)";
                      e.currentTarget.style.color = "var(--color-navy)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color =
                        "var(--color-text-secondary)";
                    }
                  }}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <span
                      style={{
                        position: "absolute",
                        left: 0,
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: 3,
                        height: 18,
                        borderRadius: "0 3px 3px 0",
                        background: "var(--color-amber)",
                      }}
                    />
                  )}
                  <span
                    style={{
                      flexShrink: 0,
                      color: isActive ? "var(--color-navy)" : "currentColor",
                    }}
                  >
                    {item.icon}
                  </span>
                  {!collapsed && <span style={{ flex: 1 }}>{t(item.labelKey)}</span>}
                  {!collapsed && item.badge && (
                    <span
                      style={{
                        fontFamily: "var(--font-body)",
                        fontWeight: 600,
                        fontSize: 11,
                        color: "white",
                        background: "#EF4444",
                        padding: "1px 7px",
                        borderRadius: 99,
                        minWidth: 20,
                        textAlign: "center",
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                  {collapsed && item.badge && (
                    <span style={{ position: "absolute", top: 6, right: 6 }}>
                      <AlertDot />
                    </span>
                  )}
                </NavLink>

                {/* Tooltip on collapsed */}
                {collapsed && (
                  <div
                    className="sidebar-tooltip"
                    style={{
                      position: "absolute",
                      left: "calc(100% + 10px)",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "var(--color-navy)",
                      color: "white",
                      fontFamily: "var(--font-body)",
                      fontWeight: 500,
                      fontSize: 12,
                      padding: "5px 10px",
                      borderRadius: 7,
                      whiteSpace: "nowrap",
                      pointerEvents: "none",
                      opacity: 0,
                      zIndex: 100,
                      transition: "opacity 0.15s ease",
                      boxShadow: "var(--shadow-md)",
                    }}
                  >
                    {t(item.labelKey)}
                    {item.badge && (
                      <span style={{ marginLeft: 6, color: "#FCA5A5" }}>
                        ({item.badge})
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div
          style={{
            padding: "12px",
            borderTop: "1px solid var(--color-border)",
          }}
        >
          {bottomItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <NavLink
                key={item.href}
                to={item.href}
                style={linkStyle(isActive)}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "var(--color-surface)";
                    e.currentTarget.style.color = "var(--color-navy)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "var(--color-text-secondary)";
                  }
                }}
              >
                <span style={{ flexShrink: 0 }}>{item.icon}</span>
                {!collapsed && <span>{t(item.labelKey)}</span>}
              </NavLink>
            );
          })}

          {/* User avatar + dropdown */}
          <div ref={userMenuRef} style={{ position: "relative", marginTop: 4 }}>
            <button
              onClick={() => setUserMenuOpen((o) => !o)}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: collapsed ? 0 : 10, justifyContent: collapsed ? "center" : "flex-start", padding: collapsed ? "8px" : "8px 10px", borderRadius: 10, border: userMenuOpen ? "1px solid var(--color-amber)" : "1px solid transparent", background: userMenuOpen ? "var(--color-amber-pale)" : "none", cursor: "pointer", transition: "all 0.15s ease" }}
              onMouseEnter={(e) => { if (!userMenuOpen) e.currentTarget.style.background = "var(--color-surface)"; }}
              onMouseLeave={(e) => { if (!userMenuOpen) e.currentTarget.style.background = "none"; }}
            >
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--color-navy)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 12, color: "var(--color-amber)" }}>{userInitials}</span>
              </div>
              {!collapsed && (
                <div style={{ flex: 1, overflow: "hidden", textAlign: "left" }}>
                  <p style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 13, color: "var(--color-navy)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {user?.name ?? "User"}
                  </p>
                  <p style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "var(--color-text-muted)" }}>
                    {user?.plan ?? "starter"} plan
                  </p>
                </div>
              )}
            </button>

            {userMenuOpen && (
              <div style={{ position: "absolute", bottom: "calc(100% + 8px)", left: 0, right: 0, background: "white", border: "1px solid var(--color-border)", borderRadius: 14, boxShadow: "var(--shadow-xl)", zIndex: 100, overflow: "hidden" }}>
                {/* User info */}
                <div style={{ padding: "12px 14px 10px", borderBottom: "1px solid var(--color-border)" }}>
                  <p style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 13, color: "var(--color-navy)", marginBottom: 2 }}>{user?.name}</p>
                  <p style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "var(--color-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.email}</p>
                </div>
                <div style={{ padding: "6px" }}>
                  <button
                    onClick={() => { setUserMenuOpen(false); navigate("/dashboard/settings"); }}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 8, border: "none", background: "none", cursor: "pointer", fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 13, color: "var(--color-text-primary)", transition: "background 0.15s ease", textAlign: "left" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "var(--color-surface)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>
                    {t("common.settings")}
                  </button>
                  <div style={{ height: 1, background: "var(--color-border)", margin: "4px 6px" }} />
                  <button
                    onClick={async () => { setUserMenuOpen(false); await logout(); navigate("/login"); }}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 8, border: "none", background: "none", cursor: "pointer", fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 13, color: "#EF4444", transition: "background 0.15s ease", textAlign: "left" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "#FEF2F2"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                    {t("common.logout")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      <style>{`
        .sidebar-tooltip { opacity: 0 !important; }
        aside:hover .sidebar-tooltip { opacity: 0 !important; }
        aside [href]:hover + .sidebar-tooltip,
        aside a:hover + .sidebar-tooltip { opacity: 1 !important; }

        @keyframes pulse-dot {
          0%, 100% { box-shadow: 0 0 0 2px rgba(239,68,68,0.25); }
          50% { box-shadow: 0 0 0 4px rgba(239,68,68,0.10); }
        }
      `}</style>
    </>
  );
};
