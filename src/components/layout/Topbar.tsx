import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

interface TopBarProps {
  title: string;
  subtitle?: string;
  collapsed: boolean;
  onToggle: () => void;
}

export const TopBar = ({
  title,
  subtitle,
  collapsed,
  onToggle,
}: TopBarProps) => {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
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

  /* ─── User initials ─── */
  const initials =
    user?.name
      ?.split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ?? "U";

  const notifications = [
    {
      id: 1,
      type: "alert",
      text: "New 1-star review on Google",
      time: "2 min ago",
      unread: true,
    },
    {
      id: 2,
      type: "alert",
      text: "New 2-star review on Facebook",
      time: "1 hr ago",
      unread: true,
    },
    {
      id: 3,
      type: "report",
      text: "Weekly report is ready",
      time: "3 hrs ago",
      unread: false,
    },
    {
      id: 4,
      type: "info",
      text: "Google sync completed",
      time: "Yesterday",
      unread: false,
    },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header
      style={{
        height: 64,
        background: "white",
        borderBottom: "1px solid var(--color-border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        position: "sticky",
        top: 0,
        zIndex: 30,
        gap: 16,
      }}
    >
      {/* Left */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {collapsed && (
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
              width="18"
              height="18"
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
        <div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 18,
              color: "var(--color-navy)",
              letterSpacing: "-0.02em",
              lineHeight: 1,
            }}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 12,
                color: "var(--color-text-muted)",
                marginTop: 2,
              }}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Right */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {/* Search */}
        <button
          className="topbar-search"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "7px 12px",
            borderRadius: 10,
            border: "1px solid var(--color-border)",
            background: "var(--color-surface)",
            cursor: "pointer",
            transition: "all 0.15s ease",
            fontFamily: "var(--font-body)",
            fontSize: 13,
            color: "var(--color-text-muted)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--color-amber)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--color-border)";
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span className="search-label">{t("topbar.search")}</span>
          <kbd
            className="search-kbd"
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 10,
              color: "var(--color-text-muted)",
              background: "var(--color-border)",
              padding: "1px 5px",
              borderRadius: 4,
            }}
          >
            ⌘K
          </kbd>
        </button>

        {/* Notification bell */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 36,
              height: 36,
              borderRadius: 10,
              border: "1px solid var(--color-border)",
              background: notifOpen
                ? "var(--color-amber-pale)"
                : "var(--color-surface)",
              cursor: "pointer",
              transition: "all 0.15s ease",
              color: "var(--color-text-secondary)",
            }}
            onMouseEnter={(e) => {
              if (!notifOpen) {
                e.currentTarget.style.borderColor = "var(--color-amber)";
                e.currentTarget.style.background = "var(--color-amber-pale)";
              }
            }}
            onMouseLeave={(e) => {
              if (!notifOpen) {
                e.currentTarget.style.borderColor = "var(--color-border)";
                e.currentTarget.style.background = "var(--color-surface)";
              }
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: 5,
                  right: 5,
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#EF4444",
                  border: "2px solid white",
                }}
              />
            )}
          </button>

          {/* Dropdown */}
          {notifOpen && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                right: 0,
                width: 320,
                background: "white",
                border: "1px solid var(--color-border)",
                borderRadius: 14,
                boxShadow: "var(--shadow-xl)",
                zIndex: 100,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "14px 16px 10px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1px solid var(--color-border)",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                    fontSize: 14,
                    color: "var(--color-navy)",
                  }}
                >
                  {t("topbar.notifications")}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 11,
                    color: "var(--color-text-muted)",
                    cursor: "pointer",
                  }}
                >
                  {t("topbar.markAllRead")}
                </span>
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: "12px 16px",
                    background: n.unread ? "rgba(245,166,35,0.04)" : "white",
                    borderBottom: "1px solid var(--color-border)",
                    cursor: "pointer",
                    transition: "background 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--color-surface)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = n.unread
                      ? "rgba(245,166,35,0.04)"
                      : "white";
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background:
                        n.type === "alert"
                          ? "#FEE2E2"
                          : n.type === "report"
                            ? "var(--color-amber-pale)"
                            : "var(--color-surface)",
                    }}
                  >
                    {n.type === "alert" && (
                      <span style={{ fontSize: 14 }}>🔔</span>
                    )}
                    {n.type === "report" && (
                      <span style={{ fontSize: 14 }}>📊</span>
                    )}
                    {n.type === "info" && (
                      <span style={{ fontSize: 14 }}>✅</span>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        fontWeight: n.unread ? 600 : 400,
                        fontSize: 13,
                        color: "var(--color-navy)",
                        lineHeight: 1.4,
                      }}
                    >
                      {n.text}
                    </p>
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: 11,
                        color: "var(--color-text-muted)",
                        marginTop: 2,
                      }}
                    >
                      {n.time}
                    </p>
                  </div>
                  {n.unread && (
                    <div
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: "var(--color-amber)",
                        flexShrink: 0,
                        marginTop: 4,
                      }}
                    />
                  )}
                </div>
              ))}
              <div style={{ padding: "10px 16px", textAlign: "center" }}>
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 13,
                    color: "var(--color-text-secondary)",
                    cursor: "pointer",
                  }}
                >
                  {t("topbar.viewAll")}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Avatar + dropdown */}
        <div ref={userMenuRef} style={{ position: "relative" }}>
          <button
            onClick={() => setUserMenuOpen((o) => !o)}
            style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--color-navy)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, border: userMenuOpen ? "2px solid var(--color-amber)" : "2px solid transparent", transition: "border-color 0.15s ease" }}
          >
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 12, color: "var(--color-amber)" }}>
              {initials}
            </span>
          </button>

          {userMenuOpen && (
            <div style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, width: 220, background: "white", border: "1px solid var(--color-border)", borderRadius: 14, boxShadow: "var(--shadow-xl)", zIndex: 100, overflow: "hidden" }}>
              {/* User info */}
              <div style={{ padding: "14px 16px 12px", borderBottom: "1px solid var(--color-border)" }}>
                <p style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14, color: "var(--color-navy)", marginBottom: 2 }}>{user?.name}</p>
                <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)" }}>{user?.email}</p>
              </div>

              {/* Actions */}
              <div style={{ padding: "6px" }}>
                <button
                  onClick={() => { setUserMenuOpen(false); navigate("/dashboard/settings"); }}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 8, border: "none", background: "none", cursor: "pointer", fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, color: "var(--color-text-primary)", transition: "background 0.15s ease", textAlign: "left" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "var(--color-surface)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>
                  {t("common.settings")}
                </button>

                <div style={{ height: 1, background: "var(--color-border)", margin: "4px 6px" }} />

                <button
                  onClick={async () => { setUserMenuOpen(false); await logout(); navigate("/login"); }}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 8, border: "none", background: "none", cursor: "pointer", fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, color: "#EF4444", transition: "background 0.15s ease", textAlign: "left" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#FEF2F2"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                  {t("common.logout")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .search-label, .search-kbd { display: none !important; }
          .topbar-search { padding: 7px !important; }
        }
      `}</style>
    </header>
  );
};
