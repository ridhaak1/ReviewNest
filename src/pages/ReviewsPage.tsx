import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import api from "../lib/axios";
import { MOCK_REVIEWS, type Review } from "../data/mockReviews";

/* ─── Types ─── */
type Platform = "all" | "google" | "facebook";
type RatingFilter = "all" | "positive" | "negative" | "neutral";
type SortBy = "newest" | "oldest" | "rating_asc" | "rating_desc";

interface AllStats {
  positive: number;
  neutral: number;
  negative: number;
  replied: number;
  unreplied: number;
  negativeUnreplied: number;
}

const LIMIT = 10;

/* ─── Mock filter + sort + paginate (client-side) ─── */
function applyMockFilters(
  all: Review[],
  search: string,
  platform: Platform,
  ratingFilter: RatingFilter,
  sortBy: SortBy,
  page: number,
): { data: Review[]; total: number; totalPages: number; stats: AllStats } {
  let filtered = [...all];

  if (platform !== "all") filtered = filtered.filter((r) => r.platform === platform);
  if (ratingFilter === "positive") filtered = filtered.filter((r) => r.rating >= 4);
  if (ratingFilter === "negative") filtered = filtered.filter((r) => r.rating <= 2);
  if (ratingFilter === "neutral")  filtered = filtered.filter((r) => r.rating === 3);
  if (search.trim()) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      (r) => r.author.toLowerCase().includes(s) || r.text.toLowerCase().includes(s),
    );
  }

  filtered.sort((a, b) => {
    if (sortBy === "newest")      return new Date(b.date).getTime() - new Date(a.date).getTime();
    if (sortBy === "oldest")      return new Date(a.date).getTime() - new Date(b.date).getTime();
    if (sortBy === "rating_desc") return b.rating - a.rating;
    return a.rating - b.rating;
  });

  const total      = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const stats: AllStats = {
    positive:          filtered.filter((r) => r.rating >= 4).length,
    neutral:           filtered.filter((r) => r.rating === 3).length,
    negative:          filtered.filter((r) => r.rating <= 2).length,
    replied:           filtered.filter((r) => r.replied).length,
    unreplied:         filtered.filter((r) => !r.replied).length,
    negativeUnreplied: filtered.filter((r) => r.isNegative && !r.replied).length,
  };

  const start = (page - 1) * LIMIT;
  const data  = filtered.slice(start, start + LIMIT);

  return { data, total, totalPages, stats };
}

/* ─── Platform colors ─── */
const platformColors: Record<string, string> = {
  google:   "#4285F4",
  facebook: "#1877F2",
};

/* ─── Helpers ─── */
function Stars({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 20 20" fill={i < n ? "#F5A623" : "#E2E8F2"}>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

function RatingBadge({ rating }: { rating: number }) {
  const color = rating >= 4 ? "#0D9488" : rating === 3 ? "#F5A623" : "#EF4444";
  const bg    = rating >= 4 ? "rgba(13,148,136,0.10)" : rating === 3 ? "var(--color-amber-pale)" : "#FEE2E2";
  return (
    <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13, color, background: bg, padding: "3px 9px", borderRadius: 99 }}>
      {rating}.0
    </span>
  );
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

/* ─── Pagination ─── */
function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;

  const getPages = (): (number | "...")[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 4)              return [1, 2, 3, 4, 5, "...", totalPages];
    if (page >= totalPages - 3) return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, "...", page - 1, page, page + 1, "...", totalPages];
  };

  const btn = (active: boolean, disabled = false): React.CSSProperties => ({
    fontFamily: "var(--font-body)",
    fontWeight: active ? 700 : 500,
    fontSize: 13,
    minWidth: 36,
    height: 36,
    borderRadius: 8,
    border: active ? "none" : "1px solid var(--color-border)",
    background: active ? "var(--color-navy)" : "white",
    color: active ? "white" : disabled ? "var(--color-text-muted)" : "var(--color-text-secondary)",
    cursor: disabled ? "not-allowed" : "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 10px",
    opacity: disabled ? 0.45 : 1,
    transition: "all 0.15s ease",
  });

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, paddingTop: 8 }}>
      <button disabled={page === 1} onClick={() => onChange(page - 1)} style={btn(false, page === 1)}>
        {t("reviews.prev")}
      </button>

      {getPages().map((p, i) =>
        p === "..." ? (
          <span key={`e${i}`} style={{ color: "var(--color-text-muted)", padding: "0 2px", fontSize: 13 }}>…</span>
        ) : (
          <button key={p} onClick={() => onChange(p as number)} style={btn(p === page)}>
            {p}
          </button>
        ),
      )}

      <button disabled={page === totalPages} onClick={() => onChange(page + 1)} style={btn(false, page === totalPages)}>
        {t("reviews.next")}
      </button>
    </div>
  );
}

/* ─── Review Card ─── */
function ReviewCard({ review, onReply }: { review: Review; onReply: (id: string) => void }) {
  const { t, i18n } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const isLong  = review.text.length > 120;
  const color   = platformColors[review.platform] ?? "#8A97B0";
  const isNeg   = review.isNegative;
  const locale  = i18n.language === "nl" ? "nl-NL" : "en-BE";

  return (
    <div
      style={{
        background: isNeg ? "rgba(239,68,68,0.015)" : "white",
        border: `1px solid ${isNeg ? "rgba(239,68,68,0.20)" : "var(--color-border)"}`,
        borderLeft: `3px solid ${isNeg ? "#EF4444" : color}`,
        borderRadius: 14,
        padding: "18px 20px",
        transition: "all 0.2s ease",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "var(--shadow-md)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "none";             e.currentTarget.style.transform = "none"; }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--color-navy)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 12, color: "var(--color-amber)" }}>
              {getInitials(review.author)}
            </span>
          </div>
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14, color: "var(--color-navy)" }}>
              {review.author}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: color }} />
              <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)" }}>{review.platform}</span>
              <span style={{ color: "var(--color-border)" }}>·</span>
              <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)" }}>
                {new Date(review.date).toLocaleDateString(locale)}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {isNeg && (
            <span style={{ fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 11, color: "#EF4444", background: "#FEE2E2", padding: "3px 9px", borderRadius: 99 }}>
              {t("reviews.needsAttention")}
            </span>
          )}
          {review.replied && (
            <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 11, color: "#0D9488", background: "rgba(13,148,136,0.10)", padding: "3px 9px", borderRadius: 99 }}>
              {t("reviews.replied")}
            </span>
          )}
          <Stars n={review.rating} />
          <RatingBadge rating={review.rating} />
        </div>
      </div>

      {/* Text */}
      <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-text-secondary)", lineHeight: 1.65, marginBottom: 12 }}>
        {isLong && !expanded ? `${review.text.slice(0, 120)}…` : review.text}
        {isLong && (
          <button
            onClick={() => setExpanded((e) => !e)}
            style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 13, color: "var(--color-navy)", marginLeft: 4, padding: 0 }}
          >
            {expanded ? t("reviews.showLess") : t("reviews.readMore")}
          </button>
        )}
      </p>

      {/* Actions */}
      <div style={{ display: "flex", gap: 8 }}>
        {!review.replied && (
          <button
            onClick={() => onReply(review._id)}
            style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 12, color: "var(--color-navy)", background: "var(--color-amber-pale)", border: "1px solid rgba(245,166,35,0.25)", padding: "6px 12px", borderRadius: 8, cursor: "pointer", transition: "all 0.15s ease" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--color-amber)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "var(--color-amber-pale)"; }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            {t("reviews.reply")}
          </button>
        )}
        <button
          style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary)", background: "var(--color-surface)", border: "1px solid var(--color-border)", padding: "6px 12px", borderRadius: 8, cursor: "pointer", transition: "all 0.15s ease" }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--color-navy)"; e.currentTarget.style.color = "var(--color-navy)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border)"; e.currentTarget.style.color = "var(--color-text-secondary)"; }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          {t("reviews.openOn", { platform: review.platform })}
        </button>
      </div>
    </div>
  );
}

/* ─── Reply Modal ─── */
function ReplyModal({ reviewId, reviews, onClose, onSend }: { reviewId: string; reviews: Review[]; onClose: () => void; onSend: (id: string) => void }) {
  const { t, i18n } = useTranslation();
  const review  = reviews.find((r) => r._id === reviewId);
  const [text, setText]       = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError]     = useState("");
  const locale  = i18n.language === "nl" ? "nl-NL" : "en-BE";

  if (!review) return null;

  const handleSend = async () => {
    if (!text.trim()) return;
    setSending(true);
    setError("");
    try {
      await api.post(`/reviews/${review._id}/reply`, { replyText: text });
      onSend(review._id);
      onClose();
    } catch {
      setError(t("reviews.modal.error"));
    } finally {
      setSending(false);
    }
  };

  const templates = [
    t("reviews.modal.template1"),
    t("reviews.modal.template2"),
    t("reviews.modal.template3"),
  ];

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(15,31,61,0.45)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ background: "white", borderRadius: 20, width: "100%", maxWidth: 520, boxShadow: "var(--shadow-xl)", overflow: "hidden", animation: "modalIn 0.2s ease" }}>
        {/* Header */}
        <div style={{ padding: "18px 22px", borderBottom: "1px solid var(--color-border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, color: "var(--color-navy)" }}>{t("reviews.modal.title")}</h3>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)", marginTop: 2 }}>{review.author} · {review.platform}</p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)", padding: 6, borderRadius: 8, fontSize: 18, lineHeight: 1 }}>✕</button>
        </div>

        {/* Original review */}
        <div style={{ padding: "14px 22px", background: "var(--color-surface)", borderBottom: "1px solid var(--color-border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <Stars n={review.rating} size={12} />
            <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)" }}>{new Date(review.date).toLocaleDateString(locale)}</span>
          </div>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.55, fontStyle: "italic" }}>"{review.text}"</p>
        </div>

        {/* Templates */}
        <div style={{ padding: "14px 22px", borderBottom: "1px solid var(--color-border)" }}>
          <p style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, color: "var(--color-text-muted)", marginBottom: 8 }}>{t("reviews.modal.templates")}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {templates.map((tmpl, i) => (
              <button
                key={i}
                onClick={() => setText(tmpl)}
                style={{ textAlign: "left", padding: "8px 12px", borderRadius: 8, border: `1px solid ${text === tmpl ? "var(--color-amber)" : "var(--color-border)"}`, background: text === tmpl ? "var(--color-amber-pale)" : "white", cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.5, transition: "all 0.15s ease" }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--color-amber)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = text === tmpl ? "var(--color-amber)" : "var(--color-border)"; }}
              >
                {tmpl.length > 70 ? tmpl.slice(0, 70) + "…" : tmpl}
              </button>
            ))}
          </div>
        </div>

        {/* Textarea */}
        <div style={{ padding: "14px 22px" }}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("reviews.modal.placeholder")}
            rows={4}
            style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: "1px solid var(--color-border)", fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-navy)", background: "var(--color-surface)", resize: "vertical", outline: "none", boxSizing: "border-box", transition: "border-color 0.15s ease" }}
            onFocus={(e)  => { e.currentTarget.style.borderColor = "var(--color-amber)"; e.currentTarget.style.boxShadow = "0 0 0 3px var(--color-amber-pale)"; }}
            onBlur={(e)   => { e.currentTarget.style.borderColor = "var(--color-border)"; e.currentTarget.style.boxShadow = "none"; }}
          />

          {error && <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "#EF4444", marginTop: 6 }}>{error}</p>}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
            <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-text-muted)" }}>{text.length} {t("reviews.modal.characters")}</span>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={onClose}
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, color: "var(--color-text-secondary)", background: "var(--color-surface)", border: "1px solid var(--color-border)", padding: "9px 18px", borderRadius: 10, cursor: "pointer", transition: "all 0.15s ease" }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--color-navy)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border)"; }}
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleSend}
                disabled={!text.trim() || sending}
                style={{ fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 14, color: "var(--color-navy)", background: text.trim() ? "var(--color-amber)" : "var(--color-border)", border: "none", padding: "9px 20px", borderRadius: 10, cursor: text.trim() ? "pointer" : "not-allowed", transition: "all 0.15s ease", display: "flex", alignItems: "center", gap: 6 }}
              >
                {sending ? (
                  <><span style={{ width: 14, height: 14, border: "2px solid var(--color-navy)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.6s linear infinite", display: "inline-block" }} /> {t("reviews.modal.sending")}</>
                ) : t("reviews.modal.send")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Page ─── */
export default function ReviewsPage() {
  const { t } = useTranslation();
  const [search,       setSearch]       = useState("");
  const [platform,     setPlatform]     = useState<Platform>("all");
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [sortBy,       setSortBy]       = useState<SortBy>("newest");
  const [replyingTo,   setReplyingTo]   = useState<string | null>(null);

  const [reviews,    setReviews]    = useState<Review[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [total,      setTotal]      = useState(0);
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isMock,     setIsMock]     = useState(false);
  const [allStats,   setAllStats]   = useState<AllStats>({ positive: 0, neutral: 0, negative: 0, replied: 0, unreplied: 0, negativeUnreplied: 0 });

  const platformOptions = [
    { value: "all" as Platform,      label: t("reviews.allPlatforms"), color: "var(--color-navy)" },
    { value: "google" as Platform,   label: "Google",                  color: "#4285F4" },
    { value: "facebook" as Platform, label: "Facebook",                color: "#1877F2" },
  ];

  /* ─── Reset page when filters change ─── */
  const prevFilters = useRef({ search, platform, ratingFilter, sortBy });
  useEffect(() => {
    const prev = prevFilters.current;
    if (prev.search !== search || prev.platform !== platform || prev.ratingFilter !== ratingFilter || prev.sortBy !== sortBy) {
      prevFilters.current = { search, platform, ratingFilter, sortBy };
      setPage(1);
    }
  }, [search, platform, ratingFilter, sortBy]);

  /* ─── Fetch reviews ─── */
  useEffect(() => {
    const fetchReviews = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search)              params.set("search",   search);
        if (platform !== "all") params.set("platform", platform);
        if (ratingFilter !== "all") params.set("rating", ratingFilter);
        params.set("sort",  sortBy);
        params.set("page",  String(page));
        params.set("limit", String(LIMIT));

        const { data } = await api.get(`/reviews?${params}`);
        setReviews(data.data);
        setTotal(data.pagination.total);
        setTotalPages(data.pagination.pages);
        setIsMock(false);
        setAllStats({
          positive:          data.data.filter((r: Review) => r.rating >= 4).length,
          neutral:           data.data.filter((r: Review) => r.rating === 3).length,
          negative:          data.data.filter((r: Review) => r.rating <= 2).length,
          replied:           data.data.filter((r: Review) => r.replied).length,
          unreplied:         data.data.filter((r: Review) => !r.replied).length,
          negativeUnreplied: data.data.filter((r: Review) => r.isNegative && !r.replied).length,
        });
      } catch {
        const result = applyMockFilters(MOCK_REVIEWS, search, platform, ratingFilter, sortBy, page);
        setReviews(result.data);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        setAllStats(result.stats);
        setIsMock(true);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [search, platform, ratingFilter, sortBy, page]);

  /* ─── Reply handler ─── */
  const handleReply = (id: string) => {
    setReviews((prev) => prev.map((r) => (r._id === id ? { ...r, replied: true } : r)));
  };

  /* ─── Pagination range text ─── */
  const rangeStart = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const rangeEnd   = Math.min(page * LIMIT, total);

  const summaryStats = [
    { key: "total",    label: t("reviews.stats.total"),    value: total,              color: "var(--color-navy)" },
    { key: "positive", label: t("reviews.stats.positive"), value: allStats.positive,  color: "#0D9488" },
    { key: "neutral",  label: t("reviews.stats.neutral"),  value: allStats.neutral,   color: "#F5A623" },
    { key: "negative", label: t("reviews.stats.negative"), value: allStats.negative,  color: "#EF4444" },
    { key: "replied",  label: t("reviews.stats.replied"),  value: allStats.replied,   color: "#0D9488" },
    { key: "unreplied",label: t("reviews.stats.unreplied"),value: allStats.unreplied, color: "var(--color-text-muted)" },
  ];

  const ratingFilters: [RatingFilter, string][] = [
    ["all",      t("reviews.filters.all")],
    ["positive", t("reviews.filters.positive")],
    ["neutral",  t("reviews.filters.neutral")],
    ["negative", t("reviews.filters.negative")],
  ];

  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1100 }}>

        {/* ── Mock data banner ── */}
        {isMock && !loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(245,166,35,0.08)", border: "1px solid rgba(245,166,35,0.30)", borderRadius: 12, padding: "10px 16px" }}>
            <span style={{ fontSize: 15 }}>🧪</span>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#8A5E00" }}>
              <strong>
                {t(
                  MOCK_REVIEWS.length === 1
                    ? "reviews.mockBannerSingular"
                    : "reviews.mockBannerPlural",
                  { count: MOCK_REVIEWS.length },
                )}
              </strong>
            </p>
          </div>
        )}

        {/* ── Loading ── */}
        {loading && (
          <div style={{ display: "flex", justifyContent: "center", padding: "40px 0" }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", border: "3px solid var(--color-border)", borderTopColor: "var(--color-amber)", animation: "spin 0.8s linear infinite" }} />
          </div>
        )}

        {/* ── Alert strip ── */}
        {!loading && allStats.negativeUnreplied > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#FEF2F2", border: "1px solid rgba(239,68,68,0.20)", borderRadius: 12, padding: "11px 16px" }}>
            <span style={{ fontSize: 15 }}>🔔</span>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#991B1B" }}>
              <strong>{allStats.negativeUnreplied}</strong>{" "}
              {t(
                allStats.negativeUnreplied === 1
                  ? "reviews.alertStripSingular"
                  : "reviews.alertStripPlural",
              )}
            </p>
            <button
              onClick={() => setRatingFilter("negative")}
              style={{ marginLeft: "auto", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 12, color: "#EF4444", background: "none", border: "1px solid rgba(239,68,68,0.30)", padding: "4px 12px", borderRadius: 8, cursor: "pointer" }}
            >
              {t("reviews.showNegative")}
            </button>
          </div>
        )}

        {/* ── Summary stats ── */}
        {!loading && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
            {summaryStats.map(({ key, label, value, color }) => (
              <div key={key} style={{ background: "white", border: "1px solid var(--color-border)", borderRadius: 12, padding: "14px 16px" }}>
                <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 22, color, lineHeight: 1 }}>{value}</p>
                <p style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "var(--color-text-muted)", marginTop: 4 }}>{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* ── Filters ── */}
        <div style={{ background: "white", border: "1px solid var(--color-border)", borderRadius: 14, padding: "14px 18px", display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          {/* Search */}
          <div style={{ flex: "1 1 200px", position: "relative" }}>
            <svg style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("reviews.searchPlaceholder")}
              style={{ width: "100%", padding: "8px 10px 8px 32px", borderRadius: 9, border: "1px solid var(--color-border)", fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-navy)", background: "var(--color-surface)", outline: "none", boxSizing: "border-box", transition: "border-color 0.15s ease" }}
              onFocus={(e) => { e.currentTarget.style.borderColor = "var(--color-amber)"; }}
              onBlur={(e)  => { e.currentTarget.style.borderColor = "var(--color-border)"; }}
            />
          </div>

          {/* Platform pills */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {platformOptions.map((p) => (
              <button
                key={p.value}
                onClick={() => setPlatform(p.value)}
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, padding: "6px 12px", borderRadius: 99, border: "none", cursor: "pointer", background: platform === p.value ? "var(--color-navy)" : "var(--color-surface)", color: platform === p.value ? "white" : "var(--color-text-secondary)", transition: "all 0.15s ease", display: "flex", alignItems: "center", gap: 5 }}
              >
                {p.value !== "all" && (
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: platform === p.value ? "white" : p.color, display: "inline-block", opacity: platform === p.value ? 0.7 : 1 }} />
                )}
                {p.label}
              </button>
            ))}
          </div>

          {/* Rating filter */}
          <div style={{ display: "flex", gap: 6 }}>
            {ratingFilters.map(([val, label]) => (
              <button
                key={val}
                onClick={() => setRatingFilter(val)}
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, padding: "6px 11px", borderRadius: 8, cursor: "pointer", background: ratingFilter === val ? "var(--color-amber-pale)" : "white", color: ratingFilter === val ? "#8A5E00" : "var(--color-text-secondary)", border: `1px solid ${ratingFilter === val ? "rgba(245,166,35,0.35)" : "var(--color-border)"}`, transition: "all 0.15s ease" }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-navy)", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 9, padding: "7px 10px", cursor: "pointer", outline: "none" }}
          >
            <option value="newest">{t("reviews.sort.newest")}</option>
            <option value="oldest">{t("reviews.sort.oldest")}</option>
            <option value="rating_desc">{t("reviews.sort.ratingDesc")}</option>
            <option value="rating_asc">{t("reviews.sort.ratingAsc")}</option>
          </select>
        </div>

        {/* ── Results header ── */}
        {!loading && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-text-muted)" }}>
              {total === 0 ? (
                t("reviews.noResults")
              ) : (
                <>
                  {t("reviews.showing")}{" "}
                  <strong style={{ color: "var(--color-navy)" }}>{rangeStart}–{rangeEnd}</strong>
                  {" "}{t("reviews.of")}{" "}
                  <strong style={{ color: "var(--color-navy)" }}>{total}</strong>
                  {totalPages > 1 && (
                    <span style={{ color: "var(--color-border)" }}> · {t("reviews.page")} {page}/{totalPages}</span>
                  )}
                </>
              )}
            </p>
            {(search || platform !== "all" || ratingFilter !== "all") && (
              <button
                onClick={() => { setSearch(""); setPlatform("all"); setRatingFilter("all"); }}
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, color: "#EF4444", background: "#FEE2E2", border: "none", padding: "4px 12px", borderRadius: 8, cursor: "pointer" }}
              >
                {t("reviews.clearFilters")}
              </button>
            )}
          </div>
        )}

        {/* ── Empty state ── */}
        {!loading && reviews.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 24px", background: "white", borderRadius: 16, border: "1px solid var(--color-border)" }}>
            <p style={{ fontSize: 32, marginBottom: 12 }}>🔍</p>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 16, color: "var(--color-navy)", marginBottom: 6 }}>{t("reviews.noResults")}</p>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-text-muted)" }}>
              {search || platform !== "all" || ratingFilter !== "all"
                ? t("reviews.adjustFilters")
                : t("reviews.connectPlatforms")}
            </p>
          </div>
        )}

        {/* ── Reviews list ── */}
        {!loading && reviews.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {reviews.map((review) => (
              <ReviewCard key={review._id} review={review} onReply={(id) => setReplyingTo(id)} />
            ))}
          </div>
        )}

        {/* ── Pagination ── */}
        {!loading && totalPages > 1 && (
          <div style={{ background: "white", border: "1px solid var(--color-border)", borderRadius: 14, padding: "14px 18px" }}>
            <Pagination page={page} totalPages={totalPages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
          </div>
        )}
      </div>

      {/* ── Reply modal ── */}
      {replyingTo !== null && (
        <ReplyModal reviewId={replyingTo} reviews={reviews} onClose={() => setReplyingTo(null)} onSend={handleReply} />
      )}

      <style>{`
        @keyframes modalIn { from { opacity: 0; transform: scale(0.96) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes spin    { to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
}
