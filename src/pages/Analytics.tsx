import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useAllReviews } from "../hooks/useAllReviews";
import { type Review } from "../data/mockReviews";

/* ─── Types ─── */
type DateRange = "7d" | "30d" | "90d" | "6m" | "all";
type PlatformFilter = "all" | "google" | "facebook";

/* ─── Date helpers ─── */
const TODAY = new Date("2026-04-17T12:00:00Z");

function subtractDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() - n);
  return r;
}
function subtractMonths(d: Date, n: number) {
  const r = new Date(d);
  r.setMonth(r.getMonth() - n);
  return r;
}

function getRangeBounds(range: DateRange) {
  const to = new Date(TODAY);
  let from: Date;
  switch (range) {
    case "7d":
      from = subtractDays(to, 7);
      break;
    case "30d":
      from = subtractDays(to, 30);
      break;
    case "90d":
      from = subtractDays(to, 90);
      break;
    case "6m":
      from = subtractMonths(to, 6);
      break;
    default:
      from = new Date("2020-01-01");
  }
  const dur = to.getTime() - from.getTime();
  return {
    from,
    to,
    prevFrom:
      range === "all" ? new Date("2010-01-01") : new Date(from.getTime() - dur),
    prevTo: new Date(from.getTime() - 1),
  };
}

function filterReviews(
  reviews: Review[],
  from: Date,
  to: Date,
  platform: PlatformFilter,
) {
  return reviews.filter((r) => {
    const d = new Date(r.date);
    return (
      d >= from && d <= to && (platform === "all" || r.platform === platform)
    );
  });
}

function avg(nums: number[]) {
  if (!nums.length) return 0;
  return parseFloat((nums.reduce((s, n) => s + n, 0) / nums.length).toFixed(2));
}

function computeStats(reviews: Review[]) {
  return {
    total: reviews.length,
    avgRating: avg(reviews.map((r) => r.rating)),
    positive: reviews.filter((r) => r.rating >= 4).length,
    neutral: reviews.filter((r) => r.rating === 3).length,
    negative: reviews.filter((r) => r.rating <= 2).length,
    replied: reviews.filter((r) => r.replied).length,
    responseRate:
      reviews.length > 0
        ? Math.round(
            (reviews.filter((r) => r.replied).length / reviews.length) * 100,
          )
        : 0,
  };
}

function buildTimeSeries(reviews: Review[], range: DateRange) {
  if (!reviews.length) return [];
  const useMonth = range === "90d" || range === "6m" || range === "all";
  const groups = new Map<string, number[]>();

  for (const r of reviews) {
    const d = new Date(r.date);
    let key: string;
    if (useMonth) {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    } else {
      const dow = d.getDay();
      const mon = new Date(d);
      mon.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1));
      key = mon.toISOString().split("T")[0];
    }
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r.rating);
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, ratings]) => ({
      label: useMonth
        ? new Date(key + "-15").toLocaleString("en-US", { month: "short" })
        : (() => {
            const d = new Date(key);
            return `${d.getDate()}/${d.getMonth() + 1}`;
          })(),
      count: ratings.length,
      avgRating: avg(ratings),
    }));
}

function buildRatingDist(reviews: Review[]) {
  return [5, 4, 3, 2, 1].map((n) => ({
    n,
    count: reviews.filter((r) => r.rating === n).length,
  }));
}

function buildDayDist(reviews: Review[], days: string[]) {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const r of reviews) {
    const i = new Date(r.date).getDay();
    counts[i === 0 ? 6 : i - 1]++;
  }
  return days.map((day, i) => ({ day, count: counts[i], isWeekend: i >= 5 }));
}

/* ─── SVG: Catmull-Rom smooth path ─── */
function smoothPath(pts: [number, number][]): string {
  if (pts.length < 2)
    return pts.length === 1 ? `M ${pts[0][0]} ${pts[0][1]}` : "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

/* ─── Chart: Overlay — volume bars behind rating line ─── */
function TrendChart({
  data,
}: {
  data: { label: string; count: number; avgRating: number }[];
}) {
  const { t } = useTranslation();
  const W = 620,
    PL = 40,
    PR = 44,
    PT = 28,
    PB = 28;
  const INNER_W = W - PL - PR;
  const INNER_H = 160;
  const H = PT + INNER_H + PB;

  const n = data.length;
  if (n === 0) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 220,
          color: "#94A3B8",
          fontFamily: "var(--font-body)",
          fontSize: 13,
        }}
      >
        {t("analytics.noDataPeriod")}
      </div>
    );
  }

  const xOf = (i: number) =>
    PL + (n <= 1 ? INNER_W / 2 : (i / (n - 1)) * INNER_W);
  const yOfR = (v: number) => PT + (1 - (v - 1) / 4) * INNER_H; // rating 1–5 → top–bottom
  const maxC = Math.max(...data.map((d) => d.count), 1);
  const yOfV = (v: number) => PT + INNER_H - (v / maxC) * INNER_H; // volume → bottom-up
  const barW = Math.max(Math.min((INNER_W / Math.max(n, 1)) * 0.5, 36), 8);

  const pts: [number, number][] = data
    .map((d, i) =>
      d.count > 0 ? ([xOf(i), yOfR(d.avgRating)] as [number, number]) : null,
    )
    .filter((p): p is [number, number] => p !== null);

  const linePath = smoothPath(pts);
  const areaPath =
    pts.length >= 2
      ? `${linePath} L ${pts[pts.length - 1][0]} ${PT + INNER_H} L ${pts[0][0]} ${PT + INNER_H} Z`
      : "";

  const ratingTicks = [5, 4, 3, 2, 1];
  const volTicks = [0, Math.round(maxC / 2), maxC];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: "100%", overflow: "visible" }}
    >
      <defs>
        <linearGradient id="t-area-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5A623" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#F5A623" stopOpacity="0.02" />
        </linearGradient>
        <clipPath id="t-clip">
          <rect x={PL} y={PT - 4} width={INNER_W} height={INNER_H + 8} />
        </clipPath>
      </defs>

      {/* ── Left Y axis: rating ── */}
      {ratingTicks.map((t) => {
        const y = yOfR(t);
        return (
          <g key={t}>
            <line
              x1={PL}
              y1={y}
              x2={W - PR}
              y2={y}
              stroke={t === 3 ? "#CBD5E1" : "#EEF0F5"}
              strokeWidth="1"
              strokeDasharray={t !== 3 ? "4 3" : undefined}
            />
            <text
              x={PL - 7}
              y={y + 4}
              textAnchor="end"
              fontSize="10"
              fontFamily="var(--font-body)"
              fill="#94A3B8"
              fontWeight="500"
            >
              {t}★
            </text>
          </g>
        );
      })}

      {/* ── Right Y axis: volume ── */}
      {volTicks.map((t) => {
        const y = yOfV(t);
        return (
          <text
            key={t}
            x={W - PR + 6}
            y={y + 4}
            textAnchor="start"
            fontSize="9"
            fontFamily="var(--font-body)"
            fill="#94A3B8"
          >
            {t}
          </text>
        );
      })}
      {/* Right axis label */}
      <text
        x={W - 6}
        y={PT + INNER_H / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="8"
        fontFamily="var(--font-body)"
        fill="#CBD5E1"
        transform={`rotate(-90, ${W - 6}, ${PT + INNER_H / 2})`}
      >
        {t("analytics.reviews")}
      </text>

      {/* ── Volume bars (background layer) ── */}
      {data.map((d, i) => {
        if (d.count === 0) return null;
        const bh = Math.max((d.count / maxC) * INNER_H, 3);
        const bx = xOf(i) - barW / 2;
        const by = PT + INNER_H - bh;
        return (
          <rect
            key={i}
            x={bx}
            y={by}
            width={barW}
            height={bh}
            rx="3"
            fill="#0F1F3D"
            opacity="0.12"
          >
            <title>
              {d.label}: {d.count} review{d.count !== 1 ? "s" : ""}
            </title>
          </rect>
        );
      })}

      {/* ── Area fill under rating line ── */}
      {areaPath && (
        <path d={areaPath} fill="url(#t-area-grad)" clipPath="url(#t-clip)" />
      )}

      {/* ── Rating line ── */}
      {linePath && (
        <path
          d={linePath}
          fill="none"
          stroke="#F5A623"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          clipPath="url(#t-clip)"
        />
      )}

      {/* ── Dots + value labels ── */}
      {data.map((d, i) => {
        if (d.count === 0) return null;
        const cx = xOf(i);
        const cy = yOfR(d.avgRating);
        return (
          <g key={i}>
            {/* Volume count above bar */}
            <text
              x={cx}
              y={yOfV(d.count) - 4}
              textAnchor="middle"
              fontSize="9"
              fontFamily="var(--font-body)"
              fill="#94A3B8"
            >
              {d.count}
            </text>
            {/* Rating dot */}
            <circle
              cx={cx}
              cy={cy}
              r="6"
              fill="white"
              stroke="#F5A623"
              strokeWidth="2.5"
            />
            <circle cx={cx} cy={cy} r="2.5" fill="#F5A623" />
            {/* Rating label above dot */}
            <text
              x={cx}
              y={cy - 11}
              textAnchor="middle"
              fontSize="10.5"
              fontFamily="var(--font-display)"
              fontWeight="700"
              fill="#0F1F3D"
            >
              {d.avgRating.toFixed(1)}
            </text>
            {/* X axis label */}
            <text
              x={cx}
              y={PT + INNER_H + 18}
              textAnchor="middle"
              fontSize="10"
              fontFamily="var(--font-body)"
              fill="#64748B"
            >
              {d.label}
            </text>
          </g>
        );
      })}

      {/* ── Axes ── */}
      <line
        x1={PL}
        y1={PT}
        x2={PL}
        y2={PT + INNER_H}
        stroke="#E2E8F2"
        strokeWidth="1.5"
      />
      <line
        x1={PL}
        y1={PT + INNER_H}
        x2={W - PR}
        y2={PT + INNER_H}
        stroke="#E2E8F2"
        strokeWidth="1.5"
      />

      {/* ── Legend ── */}
      <g>
        <circle
          cx={PL + 8}
          cy={PT - 12}
          r="5"
          fill="white"
          stroke="#F5A623"
          strokeWidth="2.5"
        />
        <circle cx={PL + 8} cy={PT - 12} r="2" fill="#F5A623" />
        <text
          x={PL + 18}
          y={PT - 8}
          fontSize="10"
          fontFamily="var(--font-body)"
          fill="#475569"
        >
          {t("analytics.legend.avgRating")}
        </text>
        <rect
          x={PL + 92}
          y={PT - 19}
          width="12"
          height="9"
          rx="2"
          fill="#0F1F3D"
          opacity="0.18"
        />
        <text
          x={PL + 109}
          y={PT - 8}
          fontSize="10"
          fontFamily="var(--font-body)"
          fill="#475569"
        >
          {t("analytics.legend.volume")}
        </text>
      </g>
    </svg>
  );
}

/* ─── Chart: Rating Distribution (vertical bars) ─── */
function RatingBarChart({
  data,
  total,
}: {
  data: { n: number; count: number }[];
  total: number;
}) {
  const { t } = useTranslation();
  const COLORS: Record<number, string> = {
    5: "#10B981",
    4: "#34D399",
    3: "#F5A623",
    2: "#FB923C",
    1: "#EF4444",
  };
  const W = 260,
    BAR_W = 34,
    GAP = 12,
    H = 140;
  const totalBarW = data.length * (BAR_W + GAP) - GAP;
  const startX = (W - totalBarW) / 2;
  const maxC = Math.max(...data.map((d) => d.count), 1);
  const CHART_H = 78;
  const BASE_Y = H - 44;

  if (total === 0) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: H,
          color: "#94A3B8",
          fontFamily: "var(--font-body)",
          fontSize: 12,
        }}
      >
        {t("analytics.noData")}
      </div>
    );
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%" }}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line
          key={f}
          x1={startX - 4}
          y1={BASE_Y - f * CHART_H}
          x2={startX + totalBarW + 4}
          y2={BASE_Y - f * CHART_H}
          stroke="#EEF0F5"
          strokeWidth="1"
        />
      ))}
      {data.map((d, i) => {
        const bh = d.count > 0 ? Math.max((d.count / maxC) * CHART_H, 4) : 0;
        const x = startX + i * (BAR_W + GAP);
        const by = BASE_Y - bh;
        const pct = Math.round((d.count / total) * 100);
        return (
          <g key={d.n}>
            <rect
              x={x}
              y={by}
              width={BAR_W}
              height={bh}
              rx="4"
              fill={COLORS[d.n]}
            >
              <title>
                {d.n}★: {d.count} reviews ({pct}%)
              </title>
            </rect>
            {d.count > 0 && (
              <text
                x={x + BAR_W / 2}
                y={by - 6}
                textAnchor="middle"
                fontSize="12"
                fontFamily="var(--font-display)"
                fontWeight="700"
                fill="#0F1F3D"
              >
                {d.count}
              </text>
            )}
            <text
              x={x + BAR_W / 2}
              y={BASE_Y + 14}
              textAnchor="middle"
              fontSize="12"
              fontFamily="var(--font-body)"
              fontWeight="600"
              fill={COLORS[d.n]}
            >
              {d.n}★
            </text>
            <text
              x={x + BAR_W / 2}
              y={BASE_Y + 28}
              textAnchor="middle"
              fontSize="9.5"
              fontFamily="var(--font-body)"
              fill="#94A3B8"
            >
              {pct}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ─── Chart: Platform split — large donut with labels ─── */
function PlatformDonut({ reviews }: { reviews: Review[] }) {
  const { t } = useTranslation();
  const google = reviews.filter((r) => r.platform === "google");
  const facebook = reviews.filter((r) => r.platform === "facebook");
  const total = reviews.length || 1;

  const R = 52,
    cx = 66,
    cy = 66,
    sw = 14;
  const circ = 2 * Math.PI * R;
  const gPct = Math.round((google.length / total) * 100);
  const fPct = Math.round((facebook.length / total) * 100);
  const gAng = (google.length / total) * circ;
  const fAng = (facebook.length / total) * circ;
  const rot = `rotate(-90 ${cx} ${cy})`;

  const platforms = [
    {
      name: "Google",
      color: "#ffee00",
      reviews: google,
      ang: gAng,
      offset: 0,
      pct: gPct,
    },
    {
      name: "Facebook",
      color: "#1877F2",
      reviews: facebook,
      ang: fAng,
      offset: circ - gAng,
      pct: fPct,
    },
  ];

  if (reviews.length === 0) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 140,
          color: "#94A3B8",
          fontFamily: "var(--font-body)",
          fontSize: 12,
        }}
      >
        {t("analytics.noData")}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
      {/* Donut */}
      <svg
        width="132"
        height="132"
        viewBox="0 0 132 132"
        style={{ flexShrink: 0 }}
      >
        {/* Background ring */}
        <circle
          cx={cx}
          cy={cy}
          r={R}
          fill="none"
          stroke="#EEF0F5"
          strokeWidth={sw}
        />
        {/* Segments */}
        {platforms.map(
          (p) =>
            p.reviews.length > 0 && (
              <circle
                key={p.name}
                cx={cx}
                cy={cy}
                r={R}
                fill="none"
                stroke={p.color}
                strokeWidth={sw}
                strokeDasharray={`${p.ang} ${circ}`}
                strokeDashoffset={p.offset}
                strokeLinecap="butt"
                transform={rot}
              >
                <title>
                  {p.name}: {p.reviews.length} reviews ({p.pct}%)
                </title>
              </circle>
            ),
        )}
        {/* Center label */}
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          fontFamily="var(--font-display)"
          fontWeight="700"
          fontSize="22"
          fill="#0F1F3D"
        >
          {reviews.length}
        </text>
        <text
          x={cx}
          y={cy + 10}
          textAnchor="middle"
          fontFamily="var(--font-body)"
          fontSize="10"
          fill="#94A3B8"
        >
          {t("analytics.reviews")}
        </text>
      </svg>

      {/* Platform detail rows */}
      <div
        style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}
      >
        {platforms.map((p) => {
          const avgR = avg(p.reviews.map((r) => r.rating));
          return (
            <div key={p.name}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 6,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 3,
                      background: p.color,
                      display: "inline-block",
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 600,
                      fontSize: 13,
                      color: "#334155",
                    }}
                  >
                    {p.name}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: 11,
                      color: "#94A3B8",
                    }}
                  >
                    {p.reviews.length} rev
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 700,
                      fontSize: 13,
                      color: "white",
                      background: p.color,
                      padding: "1px 7px",
                      borderRadius: 99,
                    }}
                  >
                    {p.pct}%
                  </span>
                </div>
              </div>
              <div
                style={{
                  height: 7,
                  background: "#EEF0F5",
                  borderRadius: 99,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${p.pct}%`,
                    height: "100%",
                    background: p.color,
                    borderRadius: 99,
                    transition: "width 0.8s ease",
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 3,
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 9.5,
                    color: "#94A3B8",
                  }}
                >
                  {t("analytics.avgRating")}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: 12,
                    color: p.color,
                  }}
                >
                  {p.reviews.length > 0 ? avgR.toFixed(1) + " ★" : "—"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Chart: Day of week ─── */
function DayChart({
  data,
}: {
  data: { day: string; count: number; isWeekend: boolean }[];
}) {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        alignItems: "flex-end",
        padding: "8px 0 0",
      }}
    >
      {data.map((d) => {
        const pct = (d.count / max) * 100;
        const barColor = d.isWeekend ? "#F5A623" : "#0F1F3D";
        return (
          <div
            key={d.day}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 5,
            }}
          >
            {d.count > 0 && (
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 10,
                  color: d.isWeekend ? "#8A5E00" : "#475569",
                  fontWeight: 600,
                }}
              >
                {d.count}
              </span>
            )}
            <div
              style={{
                width: "100%",
                height: 64,
                display: "flex",
                alignItems: "flex-end",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: `${Math.max(pct, d.count > 0 ? 6 : 2)}%`,
                  background: barColor,
                  opacity: d.count > 0 ? (d.isWeekend ? 1 : 0.75) : 0.12,
                  borderRadius: "3px 3px 0 0",
                  transition: "height 0.5s ease",
                }}
              />
            </div>
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 11,
                color: d.isWeekend ? "#8A5E00" : "#64748B",
                fontWeight: d.isWeekend ? 600 : 400,
              }}
            >
              {d.day}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Metric strip item ─── */
function Metric({
  label,
  value,
  change,
  unit = "",
  good = true,
}: {
  label: string;
  value: string | number;
  change: number;
  unit?: string;
  good?: boolean;
}) {
  const { t } = useTranslation();
  const isUp = change > 0;
  const isGood = good ? isUp : !isUp;
  const color = change === 0 ? "#94A3B8" : isGood ? "#10B981" : "#EF4444";
  const bg = change === 0 ? "#F1F5F9" : isGood ? "#ECFDF5" : "#FEF2F2";

  return (
    <div
      style={{
        flex: 1,
        padding: "16px 20px",
        borderRight: "1px solid #E8ECF2",
      }}
    >
      <p
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 11,
          color: "#94A3B8",
          marginBottom: 6,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        {label}
      </p>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 28,
            color: "#0F1F3D",
            lineHeight: 1,
          }}
        >
          {value}
          {unit}
        </span>
        {change !== 0 && (
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 600,
              fontSize: 11,
              color,
              background: bg,
              padding: "2px 7px",
              borderRadius: 99,
              whiteSpace: "nowrap",
            }}
          >
            {isUp ? "↑" : "↓"} {Math.abs(change).toFixed(1)}%
          </span>
        )}
      </div>
      <p
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 10,
          color: "#94A3B8",
          marginTop: 4,
        }}
      >
        {t("analytics.vsPrevious")}
      </p>
    </div>
  );
}

/* ─── Panel wrapper ─── */
function Panel({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: "white",
        border: "1px solid #E8ECF2",
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "12px 18px",
          borderBottom: "1px solid #EEF0F5",
          background: "#FAFBFC",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 600,
            fontSize: 13,
            color: "#334155",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          {title}
        </span>
        {action}
      </div>
      <div style={{ padding: "16px 18px" }}>{children}</div>
    </div>
  );
}

/* ─── pctChange helper ─── */
function pctChange(curr: number, prev: number) {
  if (prev === 0) return curr > 0 ? 100 : 0;
  return parseFloat((((curr - prev) / prev) * 100).toFixed(1));
}

/* ─── Period comparison rows ─── */
function CompareRow({
  label,
  curr,
  prev,
  unit = "",
  lowerIsBetter = false,
}: {
  label: string;
  curr: number;
  prev: number;
  unit?: string;
  lowerIsBetter?: boolean;
}) {
  const { t } = useTranslation();
  const maxVal = Math.max(curr, prev, 1);
  const change = pctChange(curr, prev);
  const isGood = lowerIsBetter ? change <= 0 : change >= 0;
  const changeColor = change === 0 ? "#94A3B8" : isGood ? "#10B981" : "#EF4444";

  return (
    <div style={{ marginBottom: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 5,
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 12,
            color: "#475569",
          }}
        >
          {label}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 14,
              color: "#0F1F3D",
            }}
          >
            {typeof curr === "number" && !Number.isInteger(curr)
              ? curr.toFixed(1)
              : curr}
            {unit}
          </span>
          {change !== 0 && (
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 600,
                fontSize: 10,
                color: changeColor,
                background: changeColor + "18",
                padding: "1px 6px",
                borderRadius: 99,
              }}
            >
              {change > 0 ? "+" : ""}
              {change.toFixed(1)}%
            </span>
          )}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {[
          { label: t("analytics.now"), val: curr, color: "#0F1F3D" },
          { label: t("analytics.prev"), val: prev, color: "#CBD5E1" },
        ].map((row) => (
          <div
            key={row.label}
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 9,
                color: row.color,
                width: 28,
              }}
            >
              {row.label}
            </span>
            <div
              style={{
                flex: 1,
                height: 6,
                background: "#EEF0F5",
                borderRadius: 99,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${(row.val / maxVal) * 100}%`,
                  height: "100%",
                  background: row.color,
                  borderRadius: 99,
                  transition: "width 0.8s ease",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Range values (labels resolved at render time) ─── */
const RANGE_OPT: { value: DateRange; labelKey: string }[] = [
  { value: "7d",  labelKey: "7D" },
  { value: "30d", labelKey: "30D" },
  { value: "90d", labelKey: "90D" },
  { value: "6m",  labelKey: "6M" },
  { value: "all", labelKey: "analytics.platform.all" },
];

/* ─── Main page ─── */
export default function AnalyticsPage() {
  const { t } = useTranslation();
  const [range, setRange] = useState<DateRange>("all");
  const [platform, setPlatform] = useState<PlatformFilter>("all");

  const { reviews: allReviews, isMock, loading } = useAllReviews();

  const translatedDays = [
    t("analytics.days.mon"), t("analytics.days.tue"), t("analytics.days.wed"),
    t("analytics.days.thu"), t("analytics.days.fri"), t("analytics.days.sat"),
    t("analytics.days.sun"),
  ];

  const { curr, prev, timeSeries, ratingDist, dayDist } = useMemo(() => {
    const { from, to, prevFrom, prevTo } = getRangeBounds(range);
    const curr = filterReviews(allReviews, from, to, platform);
    const prev = filterReviews(allReviews, prevFrom, prevTo, platform);
    return {
      curr,
      prev,
      timeSeries: buildTimeSeries(curr, range),
      ratingDist: buildRatingDist(curr),
      dayDist: buildDayDist(curr, translatedDays),
    };
  }, [allReviews, range, platform, translatedDays.join(",")]);

  const cs = useMemo(() => computeStats(curr), [curr]);
  const ps = useMemo(() => computeStats(prev), [prev]);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 300,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: "3px solid #EEF0F5",
              borderTopColor: "#F5A623",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto 12px",
            }}
          />
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 13,
              color: "#94A3B8",
            }}
          >
            {t("analytics.loading")}
          </p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 0,
        maxWidth: 1140,
      }}
    >
      {/* ── Toolbar ── */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 19,
              color: "#0F1F3D",
              marginBottom: 2,
            }}
          >
            {t("analytics.title")}
          </h2>
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 12,
              color: "#94A3B8",
            }}
          >
            {isMock
              ? t("analytics.mockData", { count: allReviews.length })
              : t("analytics.liveData", { count: allReviews.length })}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <div
            style={{
              display: "flex",
              background: "#F1F5F9",
              borderRadius: 8,
              padding: 3,
              gap: 2,
            }}
          >
            {RANGE_OPT.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRange(opt.value)}
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: range === opt.value ? 600 : 400,
                  fontSize: 12,
                  padding: "5px 12px",
                  borderRadius: 6,
                  border: "none",
                  cursor: "pointer",
                  background: range === opt.value ? "white" : "transparent",
                  color: range === opt.value ? "#0F1F3D" : "#64748B",
                  boxShadow:
                    range === opt.value ? "0 1px 3px rgba(0,0,0,0.10)" : "none",
                  transition: "all 0.15s ease",
                }}
              >
                {opt.value === "all" ? t("analytics.platform.all") : opt.labelKey}
              </button>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              background: "#F1F5F9",
              borderRadius: 8,
              padding: 3,
              gap: 2,
            }}
          >
            {(["all", "google", "facebook"] as PlatformFilter[]).map((p) => (
              <button
                key={p}
                onClick={() => setPlatform(p)}
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: platform === p ? 600 : 400,
                  fontSize: 12,
                  padding: "5px 11px",
                  borderRadius: 6,
                  border: "none",
                  cursor: "pointer",
                  background: platform === p ? "white" : "transparent",
                  color: platform === p ? "#0F1F3D" : "#64748B",
                  boxShadow:
                    platform === p ? "0 1px 3px rgba(0,0,0,0.10)" : "none",
                  transition: "all 0.15s ease",
                }}
              >
                {t(`analytics.platform.${p}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Metric strip ── */}
      <div
        style={{
          display: "flex",
          background: "white",
          border: "1px solid #E8ECF2",
          borderRadius: 12,
          overflow: "hidden",
          marginBottom: 16,
        }}
      >
        <Metric
          label={t("analytics.metrics.reviews")}
          value={cs.total}
          change={pctChange(cs.total, ps.total)}
        />
        <Metric
          label={t("analytics.metrics.avgRating")}
          value={cs.avgRating > 0 ? cs.avgRating.toFixed(1) : "—"}
          change={pctChange(cs.avgRating, ps.avgRating)}
          unit="★"
        />
        <Metric
          label={t("analytics.metrics.responseRate")}
          value={cs.responseRate}
          change={pctChange(cs.responseRate, ps.responseRate)}
          unit="%"
        />
        <Metric
          label={t("analytics.metrics.negative")}
          value={cs.negative}
          change={pctChange(cs.negative, ps.negative)}
          good={false}
        />
      </div>

      {/* ── Main chart ── */}
      <Panel
        title={t("analytics.panels.trend")}
        action={
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 11,
              color: "#94A3B8",
            }}
          >
            {t(timeSeries.length === 1 ? "analytics.periodSingular" : "analytics.periodPlural", { count: timeSeries.length })}
          </span>
        }
      >
        <TrendChart data={timeSeries} />
      </Panel>

      <div style={{ height: 14 }} />

      {/* ── Middle row ── */}
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}
        className="an-mid"
      >
        <Panel title={t("analytics.panels.ratingDist")}>
          <RatingBarChart data={ratingDist} total={cs.total} />
        </Panel>

        <Panel title={t("analytics.panels.platformSplit")}>
          <PlatformDonut reviews={curr} />
        </Panel>

        <Panel title={t("analytics.panels.comparison")}>
          {cs.total === 0 && ps.total === 0 ? (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 12,
                color: "#94A3B8",
                textAlign: "center",
                padding: "16px 0",
              }}
            >
              {t("analytics.notEnoughData")}
            </p>
          ) : (
            <>
              <CompareRow label={t("analytics.metrics.reviews")} curr={cs.total} prev={ps.total} />
              <CompareRow
                label={t("analytics.metrics.avgRating")}
                curr={cs.avgRating}
                prev={ps.avgRating}
              />
              <CompareRow
                label={t("analytics.metrics.responseRate")}
                curr={cs.responseRate}
                prev={ps.responseRate}
                unit="%"
              />
              <CompareRow
                label={t("analytics.metrics.negative")}
                curr={cs.negative}
                prev={ps.negative}
                lowerIsBetter
              />
            </>
          )}
        </Panel>
      </div>

      <div style={{ height: 14 }} />

      {/* ── Bottom row ── */}
      <div
        style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}
        className="an-bot"
      >
        <Panel
          title={t("analytics.panels.dayOfWeek")}
          action={
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 1,
                    background: "#0F1F3D",
                    opacity: 0.75,
                    display: "inline-block",
                  }}
                />
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 10,
                    color: "#64748B",
                  }}
                >
                  {t("analytics.weekdays")}
                </span>
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 1,
                    background: "#F5A623",
                    display: "inline-block",
                  }}
                />
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 10,
                    color: "#64748B",
                  }}
                >
                  {t("analytics.weekend")}
                </span>
              </span>
            </div>
          }
        >
          {cs.total > 0 ? (
            <DayChart data={dayDist} />
          ) : (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 12,
                color: "#94A3B8",
                textAlign: "center",
                padding: "16px 0",
              }}
            >
              {t("analytics.noData")}
            </p>
          )}
        </Panel>

        <Panel title={t("analytics.panels.sentiment")}>
          {cs.total > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                {
                  label: t("analytics.sentiment.positive"),
                  count: cs.positive,
                  color: "#10B981",
                  bg: "#ECFDF5",
                },
                {
                  label: t("analytics.sentiment.neutral"),
                  count: cs.neutral,
                  color: "#F5A623",
                  bg: "#FFFBEB",
                },
                {
                  label: t("analytics.sentiment.negative"),
                  count: cs.negative,
                  color: "#EF4444",
                  bg: "#FEF2F2",
                },
              ].map((s) => {
                const pct =
                  cs.total > 0 ? Math.round((s.count / cs.total) * 100) : 0;
                return (
                  <div key={s.label}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--font-body)",
                          fontSize: 12,
                          color: "#475569",
                        }}
                      >
                        {s.label}
                      </span>
                      <div
                        style={{
                          display: "flex",
                          gap: 6,
                          alignItems: "center",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "var(--font-display)",
                            fontWeight: 700,
                            fontSize: 13,
                            color: s.color,
                          }}
                        >
                          {s.count}
                        </span>
                        <span
                          style={{
                            fontFamily: "var(--font-body)",
                            fontSize: 10,
                            color: s.color,
                            background: s.bg,
                            padding: "1px 6px",
                            borderRadius: 99,
                          }}
                        >
                          {pct}%
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        height: 6,
                        background: "#EEF0F5",
                        borderRadius: 99,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: s.color,
                          borderRadius: 99,
                          transition: "width 0.8s ease",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
              <div
                style={{
                  borderTop: "1px solid #EEF0F5",
                  paddingTop: 10,
                  marginTop: 2,
                }}
              >
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: 11,
                      color: "#94A3B8",
                    }}
                  >
                    {t("analytics.replied")}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 700,
                      fontSize: 13,
                      color: "#0F1F3D",
                    }}
                  >
                    {cs.replied} / {cs.total}{" "}
                    <span
                      style={{
                        fontWeight: 400,
                        color: "#94A3B8",
                        fontSize: 11,
                      }}
                    >
                      ({cs.responseRate}%)
                    </span>
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 12,
                color: "#94A3B8",
                textAlign: "center",
                padding: "16px 0",
              }}
            >
              {t("analytics.noData")}
            </p>
          )}
        </Panel>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .an-mid { grid-template-columns: 1fr 1fr !important; }
          .an-bot { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 600px) {
          .an-mid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
