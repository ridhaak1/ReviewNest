import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useDashboard } from "../hooks/useDashboard";
import { useAllReviews } from "../hooks/useAllReviews";
import { useAuth } from "../context/AuthContext";

/* ─── Types ─── */
interface StatCard {
  label: string;
  value: string;
  change: number;
  changeLabel: string;
  icon: React.ReactNode;
  color: string;
}

/* ─── Mock Data helpers ─── */
const buildWeeklyData = (
  recentWeek: { _id: string; count: number }[],
  days: string[],
) => {
  const today = new Date().getDay();
  return days.map((day, i) => {
    const dayIndex = i === 6 ? 0 : i + 1;
    const date = new Date();
    date.setDate(date.getDate() - ((today - dayIndex + 7) % 7));
    const dateStr = date.toISOString().split("T")[0];
    const found = recentWeek?.find((d) => d._id === dateStr);
    return { day, count: found?.count ?? 0 };
  });
};

/* ─── Platform colors ─── */
const platformColors: Record<string, string> = {
  google: "#4285F4",
  facebook: "#1877F2",
};

/* ─── Helpers ─── */
function Stars({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 20 20"
          fill={i < n ? "#F5A623" : "#E2E8F2"}
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

function ChangeChip({ value }: { value: number }) {
  if (value === 0)
    return (
      <span
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 11,
          color: "var(--color-text-muted)",
          background: "var(--color-border)",
          padding: "2px 7px",
          borderRadius: 99,
        }}
      >
        —
      </span>
    );
  const positive = value > 0;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3,
        fontFamily: "var(--font-body)",
        fontWeight: 600,
        fontSize: 11,
        color: positive ? "#0D9488" : "#EF4444",
        background: positive ? "rgba(13,148,136,0.10)" : "rgba(239,68,68,0.10)",
        padding: "2px 8px",
        borderRadius: 99,
      }}
    >
      {positive ? "↑" : "↓"} {Math.abs(value).toFixed(1)}
    </span>
  );
}

/* ─── Animated counter ─── */
function useCounter(target: number, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setVal(target);
        clearInterval(timer);
      } else setVal(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return val;
}

/* ─── Mini bar chart ─── */
function BarChart({
  data,
  todayIndex,
}: {
  data: { day: string; count: number }[];
  todayIndex: number;
}) {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <div
      style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80 }}
    >
      {data.map((d, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
          }}
        >
          <div
            style={{
              width: "100%",
              borderRadius: "4px 4px 0 0",
              background:
                i === todayIndex ? "var(--color-amber)" : "var(--color-border)",
              height: `${(d.count / max) * 64}px`,
              transition: "height 0.6s ease",
              minHeight: 4,
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 10,
              color:
                i === todayIndex
                  ? "var(--color-navy)"
                  : "var(--color-text-muted)",
              fontWeight: i === todayIndex ? 600 : 400,
            }}
          >
            {d.day}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ─── Trend line ─── */
function TrendLine({ data }: { data: { month: string; avg: number }[] }) {
  const min = Math.min(...data.map((d) => d.avg)) - 0.2;
  const max = Math.max(...data.map((d) => d.avg)) + 0.1;
  const W = 280,
    H = 72,
    PAD = 10;
  const x = (i: number) => PAD + (i / (data.length - 1)) * (W - PAD * 2);
  const y = (v: number) => H - PAD - ((v - min) / (max - min)) * (H - PAD * 2);
  const pathD = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(d.avg)}`)
    .join(" ");
  const areaD = `${pathD} L ${x(data.length - 1)} ${H} L ${x(0)} ${H} Z`;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: "100%", height: 72, overflow: "visible" }}
    >
      <defs>
        <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5A623" stopOpacity="0.20" />
          <stop offset="100%" stopColor="#F5A623" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill="url(#area-grad)" />
      <path
        d={pathD}
        fill="none"
        stroke="#F5A623"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.map((d, i) => (
        <g key={i}>
          <circle
            cx={x(i)}
            cy={y(d.avg)}
            r="4"
            fill="white"
            stroke="#F5A623"
            strokeWidth="2"
          />
          <text
            x={x(i)}
            y={H - 2}
            textAnchor="middle"
            fill="var(--color-text-muted)"
            fontSize="9"
            fontFamily="var(--font-body)"
          >
            {d.month}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ─── Rating donut ─── */
function RatingDonut({ rating, outOf5Label }: { rating: number; outOf5Label: string }) {
  const pct = (rating / 5) * 100;
  const r = 36,
    circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width="96" height="96" viewBox="0 0 96 96">
      <circle
        cx="48"
        cy="48"
        r={r}
        fill="none"
        stroke="var(--color-border)"
        strokeWidth="8"
      />
      <circle
        cx="48"
        cy="48"
        r={r}
        fill="none"
        stroke="#F5A623"
        strokeWidth="8"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 48 48)"
        style={{ transition: "stroke-dasharray 1s ease" }}
      />
      <text
        x="48"
        y="44"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontWeight="700"
        fontSize="18"
        fill="var(--color-navy)"
      >
        {rating}
      </text>
      <text
        x="48"
        y="58"
        textAnchor="middle"
        fontFamily="var(--font-body)"
        fontSize="9"
        fill="var(--color-text-muted)"
      >
        {outOf5Label}
      </text>
    </svg>
  );
}

/* ─── Stat card ─── */
function StatCardUI({ card }: { card: StatCard }) {
  const isPositive = card.change >= 0;
  return (
    <div
      style={{
        background: "white",
        border: "1px solid var(--color-border)",
        borderRadius: 16,
        padding: "20px 22px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        transition: "all 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "var(--shadow-md)";
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.transform = "none";
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 12,
            color: "var(--color-text-muted)",
            marginBottom: 4,
          }}
        >
          {card.label}
        </p>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            background: card.color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {card.icon}
        </div>
      </div>
      <div>
        <p
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 28,
            color: "var(--color-navy)",
            lineHeight: 1,
          }}
        >
          {card.value}
        </p>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginTop: 6,
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 600,
              fontSize: 11,
              color: isPositive ? "#0D9488" : "#EF4444",
              background: isPositive
                ? "rgba(13,148,136,0.10)"
                : "rgba(239,68,68,0.10)",
              padding: "2px 7px",
              borderRadius: 99,
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
            }}
          >
            {isPositive ? "↑" : "↓"} {Math.abs(card.change)}%
          </span>
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 11,
              color: "var(--color-text-muted)",
            }}
          >
            {card.changeLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Dashboard page ─── */
export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const { stats, reviews, loading, error } = useDashboard();
  const { reviews: allReviews } = useAllReviews();
  const { user } = useAuth();
  const [alertDismissed, setAlertDismissed] = useState(false);
  const animatedTotal = useCounter(stats?.totalReviews ?? 0);

  const locale = i18n.language === "nl" ? "nl-NL" : "en-US";

  const translatedDays = [
    t("dashboard.days.mon"), t("dashboard.days.tue"), t("dashboard.days.wed"),
    t("dashboard.days.thu"), t("dashboard.days.fri"), t("dashboard.days.sat"),
    t("dashboard.days.sun"),
  ];

  const weeklyData = buildWeeklyData(stats?.recentWeek ?? [], translatedDays);

  const monthlyTrend = useMemo(() => {
    const groups = new Map<string, number[]>();
    for (const r of allReviews) {
      const d = new Date(r.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(r.rating);
    }
    return Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([key, ratings]) => ({
        month: new Date(key + "-15").toLocaleString(locale, { month: "short" }),
        avg: parseFloat(
          (ratings.reduce((s, n) => s + n, 0) / ratings.length).toFixed(2),
        ),
      }));
  }, [allReviews, locale]);

  const todayIndex = new Date().getDay();
  const todayBarIndex = todayIndex === 0 ? 6 : todayIndex - 1;

  /* ─── Loading ─── */
  if (loading)
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 400,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              border: "3px solid var(--color-border)",
              borderTopColor: "var(--color-amber)",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto 16px",
            }}
          />
          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--color-text-muted)",
              fontSize: 14,
            }}
          >
            {t("dashboard.loading")}
          </p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );

  /* ─── Error ─── */
  if (error)
    return (
      <div
        style={{
          background: "#FEF2F2",
          border: "1px solid rgba(239,68,68,0.25)",
          borderRadius: 12,
          padding: "20px 24px",
          fontFamily: "var(--font-body)",
          color: "#EF4444",
        }}
      >
        {error}
      </div>
    );

  /* ─── Stat cards ─── */
  const statCards: StatCard[] = [
    {
      label: t("dashboard.avgRating"),
      value: stats?.avgRating?.toString() ?? "—",
      change: 8,
      changeLabel: t("dashboard.vsLastMonth"),
      color: "var(--color-amber-pale)",
      icon: (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="#F5A623">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ),
    },
    {
      label: t("dashboard.totalReviews"),
      value: animatedTotal.toString(),
      change: 14,
      changeLabel: t("dashboard.vsLastMonth"),
      color: "rgba(15,31,61,0.06)",
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-navy)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
        </svg>
      ),
    },
    {
      label: t("dashboard.responseRate"),
      value: `${stats?.responseRate ?? 0}%`,
      change: 5,
      changeLabel: t("dashboard.vsLastMonth"),
      color: "rgba(13,148,136,0.10)",
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#0D9488"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="9 11 12 14 22 4" />
          <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
        </svg>
      ),
    },
    {
      label: t("dashboard.negativeReviews"),
      value: stats?.negativeCount?.toString() ?? "0",
      change: -2,
      changeLabel: t("dashboard.vsLastMonth"),
      color: "rgba(239,68,68,0.08)",
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#EF4444"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      ),
    },
  ];

  /* ─── Rating distribution ─── */
  const ratingDist = [5, 4, 3, 2, 1].map((n) => {
    const found = stats?.byRating?.find(
      (r: { _id: number; count: number }) => r._id === n,
    );
    const count = found?.count ?? 0;
    const total = stats?.totalReviews ?? 1;
    return { n, pct: total > 0 ? Math.round((count / total) * 100) : 0 };
  });

  /* ─── Platform breakdown ─── */
  const platformBreakdown =
    stats?.byPlatform?.map(
      (p: { _id: string; count: number; avgRating: number }) => ({
        name: p._id.charAt(0).toUpperCase() + p._id.slice(1),
        color: platformColors[p._id] ?? "#8A97B0",
        rating: parseFloat(p.avgRating.toFixed(1)),
        count: p.count,
        change: 0,
      }),
    ) ?? [];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 24,
        maxWidth: 1200,
      }}
    >
      {/* ── Alert banner ── */}
      {!alertDismissed && stats && stats.negativeCount > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            background: "#FEF2F2",
            border: "1px solid rgba(239,68,68,0.25)",
            borderRadius: 12,
            padding: "12px 16px",
            animation: "slideDown 0.3s ease",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 16 }}>🔔</span>
            <div>
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 600,
                  fontSize: 13,
                  color: "#991B1B",
                }}
              >
                {stats.negativeCount}{" "}
                {t(
                  stats.negativeCount > 1
                    ? "dashboard.alertNegativePlural"
                    : "dashboard.alertNegativeSingular",
                )}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 13,
                  color: "#B91C1C",
                }}
              >
                {" "}
                {t("dashboard.alertRecently")}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a
              href="/dashboard/reviews"
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 600,
                fontSize: 13,
                color: "white",
                background: "#EF4444",
                textDecoration: "none",
                padding: "6px 14px",
                borderRadius: 8,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#DC2626";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#EF4444";
              }}
            >
              {t("dashboard.viewNow")}
            </a>
            <button
              onClick={() => setAlertDismissed(true)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#B91C1C",
                padding: "6px 8px",
                borderRadius: 8,
                fontSize: 16,
                lineHeight: 1,
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ── Stat cards ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
        }}
      >
        {statCards.map((card, i) => (
          <StatCardUI key={i} card={card} />
        ))}
      </div>

      {/* ── Main grid ── */}
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}
        className="dash-main-grid"
      >
        {/* Rating overview */}
        <div
          style={{
            background: "white",
            border: "1px solid var(--color-border)",
            borderRadius: 16,
            padding: "22px 24px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 20,
            }}
          >
            <div>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 600,
                  fontSize: 15,
                  color: "var(--color-navy)",
                  marginBottom: 2,
                }}
              >
                {t("dashboard.overallRating")}
              </h3>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 12,
                  color: "var(--color-text-muted)",
                }}
              >
                {t("dashboard.acrossPlatforms")}
              </p>
            </div>
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 11,
                color: "#34D399",
                background: "rgba(52,211,153,0.12)",
                padding: "3px 10px",
                borderRadius: 99,
              }}
            >
              {t("dashboard.live")}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              marginBottom: 24,
            }}
          >
            <RatingDonut
              rating={stats?.avgRating ?? 0}
              outOf5Label={t("dashboard.outOf5")}
            />
            <div>
              <Stars n={Math.round(stats?.avgRating ?? 0)} size={16} />
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 13,
                  color: "var(--color-text-secondary)",
                  marginTop: 6,
                }}
              >
                {t("dashboard.basedOn")}{" "}
                <strong>{stats?.totalReviews ?? 0}</strong>{" "}
                {t("dashboard.reviews")}
              </p>
              {(stats?.totalReviews ?? 0) === 0 && (
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 12,
                    color: "var(--color-text-muted)",
                    marginTop: 4,
                  }}
                >
                  {t("dashboard.addFirstReview")}
                </p>
              )}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {ratingDist.map(({ n, pct }) => (
              <div
                key={n}
                style={{ display: "flex", alignItems: "center", gap: 8 }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 12,
                    color: "var(--color-text-muted)",
                    width: 10,
                  }}
                >
                  {n}
                </span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 20 20"
                  fill="#F5A623"
                  style={{ flexShrink: 0 }}
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <div
                  style={{
                    flex: 1,
                    height: 7,
                    background: "var(--color-border)",
                    borderRadius: 99,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: "100%",
                      background:
                        n >= 4
                          ? "var(--color-amber)"
                          : n === 3
                            ? "#F5A62380"
                            : "#EF4444",
                      borderRadius: 99,
                      transition: "width 0.8s ease",
                    }}
                  />
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 11,
                    color: "var(--color-text-muted)",
                    width: 28,
                    textAlign: "right",
                  }}
                >
                  {pct}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* This week */}
        <div
          style={{
            background: "white",
            border: "1px solid var(--color-border)",
            borderRadius: 16,
            padding: "22px 24px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 20,
            }}
          >
            <div>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 600,
                  fontSize: 15,
                  color: "var(--color-navy)",
                  marginBottom: 2,
                }}
              >
                {t("dashboard.thisWeek")}
              </h3>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 12,
                  color: "var(--color-text-muted)",
                }}
              >
                {t("dashboard.reviewsPerDay")}
              </p>
            </div>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                fontSize: 22,
                color: "var(--color-navy)",
              }}
            >
              {stats?.recentWeek?.reduce(
                (sum: number, d: { count: number }) => sum + d.count,
                0,
              ) ?? 0}
            </span>
          </div>
          <BarChart data={weeklyData} todayIndex={todayBarIndex} />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 16,
              padding: "12px 0",
              borderTop: "1px solid var(--color-border)",
            }}
          >
            {[
              {
                label: t("dashboard.totalReviews"),
                value: stats?.totalReviews?.toString() ?? "0",
              },
              {
                label: t("dashboard.avgRating"),
                value: stats?.avgRating ? `${stats.avgRating} ★` : "—",
              },
              {
                label: t("dashboard.responseRate"),
                value: `${stats?.responseRate ?? 0}%`,
              },
            ].map(({ label, value }) => (
              <div key={label} style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 11,
                    color: "var(--color-text-muted)",
                    marginBottom: 2,
                  }}
                >
                  {label}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                    fontSize: 13,
                    color: "var(--color-navy)",
                  }}
                >
                  {value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Second row ── */}
      <div
        style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}
        className="dash-second-grid"
      >
        {/* Recent reviews */}
        <div
          style={{
            background: "white",
            border: "1px solid var(--color-border)",
            borderRadius: 16,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "18px 22px",
              borderBottom: "1px solid var(--color-border)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 600,
                  fontSize: 15,
                  color: "var(--color-navy)",
                }}
              >
                {t("dashboard.recentReviews")}
              </h3>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 12,
                  color: "var(--color-text-muted)",
                  marginTop: 1,
                }}
              >
                {t("dashboard.recentSubtitle")}
              </p>
            </div>
            <a
              href="/dashboard/reviews"
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 13,
                color: "var(--color-text-secondary)",
                textDecoration: "none",
                padding: "5px 12px",
                borderRadius: 8,
                border: "1px solid var(--color-border)",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--color-amber)";
                e.currentTarget.style.color = "var(--color-navy)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--color-border)";
                e.currentTarget.style.color = "var(--color-text-secondary)";
              }}
            >
              {t("dashboard.viewAll")}
            </a>
          </div>

          {reviews.length === 0 ? (
            <div style={{ padding: "40px 24px", textAlign: "center" }}>
              <p style={{ fontSize: 28, marginBottom: 10 }}>📭</p>
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 600,
                  fontSize: 15,
                  color: "var(--color-navy)",
                  marginBottom: 6,
                }}
              >
                {t("dashboard.noReviews")}
              </p>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 13,
                  color: "var(--color-text-muted)",
                }}
              >
                {user?.name
                  ? t("dashboard.welcomeNamed", {
                      name: user.name.split(" ")[0],
                    })
                  : t("dashboard.welcomeAnon")}
              </p>
            </div>
          ) : (
            reviews.map((r: any, i: number) => (
              <div
                key={r._id}
                style={{
                  padding: "14px 22px",
                  borderBottom:
                    i < reviews.length - 1
                      ? "1px solid var(--color-border)"
                      : "none",
                  background: r.isNegative ? "rgba(239,68,68,0.025)" : "white",
                  transition: "background 0.15s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = r.isNegative
                    ? "rgba(239,68,68,0.05)"
                    : "var(--color-surface)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = r.isNegative
                    ? "rgba(239,68,68,0.025)"
                    : "white";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 6,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <div
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: platformColors[r.platform] ?? "#8A97B0",
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 600,
                        fontSize: 13,
                        color: "var(--color-navy)",
                      }}
                    >
                      {r.author}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: 11,
                        color: "var(--color-text-muted)",
                      }}
                    >
                      {t("dashboard.onPlatform", { platform: r.platform })}
                    </span>
                    {r.isNegative && (
                      <span
                        style={{
                          fontFamily: "var(--font-body)",
                          fontWeight: 600,
                          fontSize: 10,
                          color: "#EF4444",
                          background: "#FEE2E2",
                          padding: "2px 7px",
                          borderRadius: 99,
                        }}
                      >
                        {t("dashboard.alertBadge")}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      flexShrink: 0,
                    }}
                  >
                    <Stars n={r.rating} size={12} />
                    <span
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: 11,
                        color: "var(--color-text-muted)",
                      }}
                    >
                      {new Date(r.date).toLocaleDateString(locale)}
                    </span>
                  </div>
                </div>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 13,
                    color: "var(--color-text-secondary)",
                    lineHeight: 1.55,
                    paddingLeft: 15,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {r.text}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Platforms + trend */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Platform breakdown */}
          <div
            style={{
              background: "white",
              border: "1px solid var(--color-border)",
              borderRadius: 16,
              padding: "18px 20px",
            }}
          >
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                fontSize: 15,
                color: "var(--color-navy)",
                marginBottom: 4,
              }}
            >
              {t("dashboard.platforms")}
            </h3>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 12,
                color: "var(--color-text-muted)",
                marginBottom: 16,
              }}
            >
              {t("dashboard.ratingPerSource")}
            </p>
            {platformBreakdown.length === 0 ? (
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 13,
                  color: "var(--color-text-muted)",
                  textAlign: "center",
                  padding: "16px 0",
                }}
              >
                {t("dashboard.noPlatforms")}
              </p>
            ) : (
              <div
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                {platformBreakdown.map((p: any) => (
                  <div
                    key={p.name}
                    style={{ display: "flex", alignItems: "center", gap: 10 }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: p.color,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: 13,
                        color: "var(--color-text-primary)",
                        flex: 1,
                      }}
                    >
                      {p.name}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: 11,
                        color: "var(--color-text-muted)",
                      }}
                    >
                      {p.count} {t("dashboard.reviews")}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 700,
                        fontSize: 14,
                        color: "var(--color-navy)",
                        width: 28,
                        textAlign: "right",
                      }}
                    >
                      {p.rating}
                    </span>
                    <ChangeChip value={p.change} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6-month trend */}
          <div
            style={{
              background: "white",
              border: "1px solid var(--color-border)",
              borderRadius: 16,
              padding: "18px 20px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 16,
              }}
            >
              <div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                    fontSize: 15,
                    color: "var(--color-navy)",
                    marginBottom: 2,
                  }}
                >
                  {t("dashboard.sixMonthTrend")}
                </h3>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 12,
                    color: "var(--color-text-muted)",
                  }}
                >
                  {t("dashboard.avgRatingOverTime")}
                </p>
              </div>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 20,
                  color: "var(--color-amber)",
                }}
              >
                ↑
              </span>
            </div>
            <TrendLine data={monthlyTrend} />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 900px) {
          .dash-main-grid   { grid-template-columns: 1fr !important; }
          .dash-second-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
