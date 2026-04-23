import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./Topbar";
import { useAuth } from "../../context/AuthContext";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { user } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  /* ─── Page titles — uses the real user name ─── */
  const pageTitles: Record<string, { title: string; subtitle: string }> = {
    "/dashboard": {
      title: "Dashboard",
      subtitle: `Welcome back, ${user?.name?.split(" ")[0] ?? "there"} 👋`,
    },
    "/dashboard/reviews": {
      title: "Reviews",
      subtitle: "All incoming reviews across platforms",
    },
    "/dashboard/analytics": {
      title: "Analytics",
      subtitle: "Reputation trends & insights",
    },
    "/dashboard/platforms": {
      title: "Platforms",
      subtitle: "Manage your connected sources",
    },
    "/dashboard/reports": {
      title: "Reports",
      subtitle: "Weekly & monthly summaries",
    },
    "/dashboard/settings": {
      title: "Settings",
      subtitle: "Account, notifications & billing",
    },
    "/dashboard/simulator": {
      title: "Simulator",
      subtitle: "Add mock reviews for testing",
    },
  };

  const page = pageTitles[location.pathname] ?? {
    title: "Dashboard",
    subtitle: "",
  };

  /* Close mobile menu on route change */
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  /* Auto-collapse on small screens */
  useEffect(() => {
    const check = () => {
      if (window.innerWidth < 1024) setCollapsed(true);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        background: "var(--color-surface)",
        fontFamily: "var(--font-body)",
      }}
    >
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,31,61,0.40)",
            zIndex: 39,
            backdropFilter: "blur(2px)",
          }}
        />
      )}

      {/* Sidebar — desktop */}
      <div className="sidebar-desktop">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
        />
      </div>

      {/* Sidebar — mobile drawer */}
      <div
        className="sidebar-mobile"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 50,
          transform: mobileOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.25s ease",
        }}
      >
        <Sidebar collapsed={false} onToggle={() => setMobileOpen(false)} />
      </div>

      {/* Main content */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          overflow: "hidden",
        }}
      >
        <TopBar
          title={page.title}
          subtitle={page.subtitle}
          collapsed={collapsed}
          onToggle={() => {
            if (window.innerWidth < 768) setMobileOpen((o) => !o);
            else setCollapsed((c) => !c);
          }}
        />
        <main
          style={{
            flex: 1,
            padding: "28px 24px",
            overflowY: "auto",
          }}
        >
          {children}
        </main>
      </div>

      <style>{`
        .sidebar-desktop { display: flex; }
        .sidebar-mobile  { display: none; }
        @media (max-width: 767px) {
          .sidebar-desktop { display: none !important; }
          .sidebar-mobile  { display: block !important; }
        }
      `}</style>
    </div>
  );
};
