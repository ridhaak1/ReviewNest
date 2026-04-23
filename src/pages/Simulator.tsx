import { useState, useEffect } from "react";
import api from "../lib/axios";

/* ─── Types ─── */
interface SimReview {
  _id: string;
  platform: "google" | "facebook";
  author: string;
  rating: number;
  text: string;
  date: string;
  likes: number;
  sentiment: "positive" | "neutral" | "negative";
}

/* ─── Random data pools ─── */
const NAMES = [
  "Sophie Martens", "Karim Benali", "Emma Dubois", "Luca De Smedt",
  "Nora Hassan", "Thomas Peeters", "Fatima El Amrani", "Jonas Claes",
  "Yara Van Berg", "Mehdi Bouazza", "Lisa Declercq", "Amine Taha",
  "Charlotte Willems", "Romain Fontaine", "Amina Berrada",
];
const POSITIVE_TEXTS = [
  "Absolutely loved it! The food was fresh and the service was incredibly fast. Will definitely come back.",
  "Great experience overall. The staff were friendly and the atmosphere was cozy. Highly recommend!",
  "One of the best places I've visited in Belgium. The quality is consistent and prices are fair.",
  "Fantastic! We celebrated our anniversary here and everything was perfect from start to finish.",
  "The attention to detail here is impressive. Every dish was beautifully presented and delicious.",
];
const NEUTRAL_TEXTS = [
  "Decent place. Nothing extraordinary but solid quality and good value for money.",
  "It was okay. The food was fine but the service was a bit slow during busy hours.",
  "Average experience. The place has potential but needs some improvements in consistency.",
  "Not bad, not great. I expected a bit more based on the reviews but it was acceptable.",
];
const NEGATIVE_TEXTS = [
  "Very disappointed. We waited over 40 minutes and the order was wrong when it finally arrived.",
  "The quality has dropped compared to our last visit. The staff seemed uninterested and unfriendly.",
  "Overpriced for what you get. The portions were small and one of the dishes was cold.",
  "Would not recommend. There was a long wait, and when we complained, the staff was dismissive.",
];

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randomRating(): number {
  const weights = [5, 5, 4, 4, 4, 4, 3, 2, 1]; // biased towards positive
  return weights[Math.floor(Math.random() * weights.length)];
}
function randomDate(): string {
  const now = Date.now();
  const past = now - 30 * 24 * 60 * 60 * 1000; // last 30 days
  const ts = past + Math.random() * (now - past);
  return new Date(ts).toISOString().slice(0, 10);
}

/* ─── Star component ─── */
function Stars({
  value,
  onChange,
  size = 32,
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
}) {
  const [hover, setHover] = useState(0);
  const active = hover || value;
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={active >= n ? "#FBBC04" : "none"}
          stroke={active >= n ? "#FBBC04" : "#CBD5E1"}
          strokeWidth={1.5}
          style={{ cursor: onChange ? "pointer" : "default", transition: "all 0.1s" }}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => onChange && setHover(n)}
          onMouseLeave={() => onChange && setHover(0)}
        >
          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
        </svg>
      ))}
    </div>
  );
}

/* ─── Sentiment badge ─── */
const sentimentStyle: Record<string, { bg: string; color: string; label: string }> = {
  positive: { bg: "#DCFCE7", color: "#16A34A", label: "Positive" },
  neutral:  { bg: "#FEF9C3", color: "#CA8A04", label: "Neutral"  },
  negative: { bg: "#FEE2E2", color: "#DC2626", label: "Negative" },
};

/* ─── Platform pill ─── */
function PlatformPill({ platform }: { platform: "google" | "facebook" }) {
  const cfg = {
    google:   { color: "#4285F4", label: "Google"   },
    facebook: { color: "#1877F2", label: "Facebook" },
  }[platform];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontFamily: "var(--font-body)",
        fontSize: 11,
        fontWeight: 600,
        color: cfg.color,
        background: `${cfg.color}18`,
        padding: "3px 8px",
        borderRadius: 99,
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: cfg.color,
          flexShrink: 0,
        }}
      />
      {cfg.label}
    </span>
  );
}

/* ─── Main page ─── */
export default function Simulator() {
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    platform: "google" as "google" | "facebook",
    author: "",
    rating: 5,
    text: "",
    date: today,
    likes: 0,
  });

  const [submitting, setSubmitting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [reviews, setReviews] = useState<SimReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  const loadReviews = () => {
    api
      .get("/simulator/reviews")
      .then(({ data }) => setReviews(data.data))
      .catch(() => {})
      .finally(() => setLoadingReviews(false));
  };

  useEffect(() => { loadReviews(); }, []);

  const set = (key: string, val: unknown) =>
    setForm((f) => ({ ...f, [key]: val }));

  const fillRandom = () => {
    const rating = randomRating();
    const textPool =
      rating >= 4 ? POSITIVE_TEXTS : rating === 3 ? NEUTRAL_TEXTS : NEGATIVE_TEXTS;
    setForm({
      platform: Math.random() > 0.4 ? "google" : "facebook",
      author: randomFrom(NAMES),
      rating,
      text: randomFrom(textPool),
      date: randomDate(),
      likes: Math.random() > 0.5 ? Math.floor(Math.random() * 20) : 0,
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      await api.post("/simulator/review", form);
      setSuccess("Review added successfully!");
      setForm((f) => ({ ...f, author: "", text: "", rating: 5, likes: 0, date: today }));
      loadReviews();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to add review.");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteOne = async (id: string) => {
    await api.delete(`/simulator/review/${id}`).catch(() => {});
    setReviews((r) => r.filter((rv) => rv._id !== id));
  };

  const clearAll = async () => {
    if (!window.confirm(`Delete all ${reviews.length} simulator reviews?`)) return;
    setClearing(true);
    await api.delete("/simulator/reviews").catch(() => {});
    setReviews([]);
    setClearing(false);
  };

  const ratingLabel = ["", "Poor", "Below average", "Average", "Good", "Excellent"][form.rating];

  return (
    <div
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: "32px 24px",
        fontFamily: "var(--font-body)",
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <span style={{ fontSize: 20 }}>🧪</span>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 22,
              color: "var(--color-navy)",
              margin: 0,
            }}
          >
            Review Simulator
          </h1>
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 11,
              fontWeight: 600,
              color: "#D97706",
              background: "#FEF3C7",
              border: "1px solid #FDE68A",
              padding: "2px 8px",
              borderRadius: 99,
            }}
          >
            DEV ONLY
          </span>
        </div>
        <p style={{ fontSize: 14, color: "var(--color-text-muted)", margin: 0 }}>
          Add mock reviews to MongoDB and see how the dashboard, filters, and stats respond in real time.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>

        {/* ── Form card ── */}
        <div
          style={{
            background: "white",
            border: "1px solid var(--color-border)",
            borderRadius: 16,
            padding: 24,
          }}
        >
          {/* Google-style header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div style={{ display: "flex", gap: 8 }}>
              {(["google", "facebook"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => set("platform", p)}
                  style={{
                    fontFamily: "var(--font-body)",
                    fontWeight: 600,
                    fontSize: 12,
                    padding: "5px 14px",
                    borderRadius: 99,
                    border: "1.5px solid",
                    borderColor: form.platform === p
                      ? (p === "google" ? "#4285F4" : "#1877F2")
                      : "var(--color-border)",
                    color: form.platform === p
                      ? (p === "google" ? "#4285F4" : "#1877F2")
                      : "var(--color-text-muted)",
                    background: form.platform === p
                      ? (p === "google" ? "#EBF3FF" : "#EBF0FF")
                      : "transparent",
                    cursor: "pointer",
                    transition: "all 0.15s",
                    textTransform: "capitalize",
                  }}
                >
                  {p === "google" ? "Google" : "Facebook"}
                </button>
              ))}
            </div>
            <button
              onClick={fillRandom}
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 12,
                color: "var(--color-navy)",
                background: "var(--color-amber)",
                border: "none",
                padding: "5px 12px",
                borderRadius: 8,
                cursor: "pointer",
              }}
            >
              ✦ Random
            </button>
          </div>

          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Author */}
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--color-navy)", marginBottom: 6 }}>
                Reviewer name
              </label>
              <input
                value={form.author}
                onChange={(e) => set("author", e.target.value)}
                placeholder="e.g. Sophie Martens"
                required
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: 9,
                  border: "1.5px solid var(--color-border)",
                  fontFamily: "var(--font-body)",
                  fontSize: 14,
                  color: "var(--color-navy)",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Stars */}
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--color-navy)", marginBottom: 10 }}>
                Rating
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Stars value={form.rating} onChange={(v) => set("rating", v)} size={30} />
                <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>{ratingLabel}</span>
              </div>
            </div>

            {/* Text */}
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--color-navy)", marginBottom: 6 }}>
                Review text
              </label>
              <textarea
                value={form.text}
                onChange={(e) => set("text", e.target.value)}
                placeholder="Write a review..."
                rows={4}
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: 9,
                  border: "1.5px solid var(--color-border)",
                  fontFamily: "var(--font-body)",
                  fontSize: 14,
                  color: "var(--color-navy)",
                  resize: "vertical",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Date + Likes */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--color-navy)", marginBottom: 6 }}>
                  Date
                </label>
                <input
                  type="date"
                  value={form.date}
                  max={today}
                  onChange={(e) => set("date", e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: 9,
                    border: "1.5px solid var(--color-border)",
                    fontFamily: "var(--font-body)",
                    fontSize: 13,
                    color: "var(--color-navy)",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--color-navy)", marginBottom: 6 }}>
                  Likes
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={form.likes}
                  onChange={(e) => set("likes", parseInt(e.target.value) || 0)}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: 9,
                    border: "1.5px solid var(--color-border)",
                    fontFamily: "var(--font-body)",
                    fontSize: 13,
                    color: "var(--color-navy)",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* Feedback */}
            {error && (
              <p style={{ fontSize: 13, color: "#DC2626", background: "#FEE2E2", padding: "8px 12px", borderRadius: 8, margin: 0 }}>
                {error}
              </p>
            )}
            {success && (
              <p style={{ fontSize: 13, color: "#16A34A", background: "#DCFCE7", padding: "8px 12px", borderRadius: 8, margin: 0 }}>
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 14,
                color: "var(--color-navy)",
                background: submitting ? "var(--color-border)" : "var(--color-amber)",
                border: "none",
                padding: "11px",
                borderRadius: 10,
                cursor: submitting ? "not-allowed" : "pointer",
                transition: "all 0.15s",
              }}
            >
              {submitting ? "Adding..." : "Add Review →"}
            </button>
          </form>
        </div>

        {/* ── Stats sidebar ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Quick stats */}
          <div
            style={{
              background: "white",
              border: "1px solid var(--color-border)",
              borderRadius: 16,
              padding: 20,
            }}
          >
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13, color: "var(--color-navy)", margin: "0 0 14px" }}>
              Simulator stats
            </p>
            {loadingReviews ? (
              <p style={{ fontSize: 13, color: "var(--color-text-muted)" }}>Loading...</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { label: "Total mock reviews", value: reviews.length },
                  { label: "Google", value: reviews.filter((r) => r.platform === "google").length },
                  { label: "Facebook", value: reviews.filter((r) => r.platform === "facebook").length },
                  { label: "Positive (4–5★)", value: reviews.filter((r) => r.rating >= 4).length },
                  { label: "Neutral (3★)", value: reviews.filter((r) => r.rating === 3).length },
                  { label: "Negative (1–2★)", value: reviews.filter((r) => r.rating <= 2).length },
                  {
                    label: "Avg rating",
                    value: reviews.length
                      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) + " ★"
                      : "—",
                  },
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>{label}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--color-navy)" }}>{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bulk actions */}
          <div
            style={{
              background: "white",
              border: "1px solid var(--color-border)",
              borderRadius: 16,
              padding: 20,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13, color: "var(--color-navy)", margin: 0 }}>
              Bulk actions
            </p>
            <BulkGenerateButton onDone={loadReviews} />
            <button
              onClick={clearAll}
              disabled={clearing || reviews.length === 0}
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 600,
                fontSize: 13,
                color: reviews.length === 0 ? "var(--color-text-muted)" : "#DC2626",
                background: reviews.length === 0 ? "var(--color-bg)" : "#FEE2E2",
                border: "1px solid",
                borderColor: reviews.length === 0 ? "var(--color-border)" : "#FECACA",
                padding: "9px 14px",
                borderRadius: 10,
                cursor: reviews.length === 0 || clearing ? "not-allowed" : "pointer",
                transition: "all 0.15s",
              }}
            >
              {clearing ? "Clearing..." : `🗑 Clear all (${reviews.length})`}
            </button>
          </div>
        </div>
      </div>

      {/* ── Reviews list ── */}
      <div style={{ marginTop: 32 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 16,
              color: "var(--color-navy)",
              margin: 0,
            }}
          >
            Mock reviews in database
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 12,
                color: "var(--color-text-muted)",
                marginLeft: 8,
              }}
            >
              ({reviews.length})
            </span>
          </h2>
          <a
            href="/dashboard/reviews"
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 13,
              fontWeight: 600,
              color: "var(--color-navy)",
              textDecoration: "none",
            }}
          >
            Open Reviews page →
          </a>
        </div>

        {loadingReviews ? (
          <p style={{ fontSize: 14, color: "var(--color-text-muted)" }}>Loading...</p>
        ) : reviews.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "48px 24px",
              border: "2px dashed var(--color-border)",
              borderRadius: 16,
              color: "var(--color-text-muted)",
              fontSize: 14,
            }}
          >
            No mock reviews yet. Add one using the form above or use "Generate 10 random".
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {reviews.map((rv) => {
              const s = sentimentStyle[rv.sentiment];
              return (
                <div
                  key={rv._id}
                  style={{
                    background: "white",
                    border: "1px solid var(--color-border)",
                    borderRadius: 12,
                    padding: "14px 16px",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 14,
                  }}
                >
                  {/* Avatar */}
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: "var(--color-amber)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: "var(--font-display)",
                      fontWeight: 700,
                      fontSize: 14,
                      color: "var(--color-navy)",
                      flexShrink: 0,
                    }}
                  >
                    {rv.author.charAt(0).toUpperCase()}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                      <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14, color: "var(--color-navy)" }}>
                        {rv.author}
                      </span>
                      <PlatformPill platform={rv.platform} />
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: s.color,
                          background: s.bg,
                          padding: "2px 7px",
                          borderRadius: 99,
                        }}
                      >
                        {s.label}
                      </span>
                      <Stars value={rv.rating} size={13} />
                    </div>
                    {rv.text && (
                      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0", lineHeight: 1.5 }}>
                        {rv.text}
                      </p>
                    )}
                    <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
                      <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                        {new Date(rv.date).toLocaleDateString("en-BE", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                      {rv.likes > 0 && (
                        <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                          👍 {rv.likes}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => deleteOne(rv._id)}
                    title="Delete"
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--color-text-muted)",
                      fontSize: 16,
                      padding: 4,
                      flexShrink: 0,
                      lineHeight: 1,
                    }}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Bulk generate ─── */
function BulkGenerateButton({ onDone }: { onDone: () => void }) {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  const generate = async () => {
    setRunning(true);
    setProgress(0);
    const count = 10;
    for (let i = 0; i < count; i++) {
      const rating = [5,5,4,4,4,3,3,2,1,5][i];
      const textPool = rating >= 4 ? POSITIVE_TEXTS : rating === 3 ? NEUTRAL_TEXTS : NEGATIVE_TEXTS;
      await api.post("/simulator/review", {
        platform: i % 3 === 0 ? "facebook" : "google",
        author: NAMES[i % NAMES.length],
        rating,
        text: randomFrom(textPool),
        date: randomDate(),
        likes: i % 2 === 0 ? Math.floor(Math.random() * 15) : 0,
      }).catch(() => {});
      setProgress(i + 1);
    }
    setRunning(false);
    onDone();
  };

  return (
    <button
      onClick={generate}
      disabled={running}
      style={{
        fontFamily: "var(--font-body)",
        fontWeight: 600,
        fontSize: 13,
        color: "var(--color-navy)",
        background: running ? "var(--color-bg)" : "var(--color-amber-pale, #FFF8E7)",
        border: "1px solid var(--color-border)",
        padding: "9px 14px",
        borderRadius: 10,
        cursor: running ? "not-allowed" : "pointer",
        transition: "all 0.15s",
        textAlign: "left",
      }}
    >
      {running ? `Generating... ${progress}/10` : "✦ Generate 10 random reviews"}
    </button>
  );
}
