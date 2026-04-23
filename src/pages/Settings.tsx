import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";
import type { AppLanguage } from "../context/AuthContext";

/* ─── Types ─── */
type Tab = "profile" | "business" | "notifications" | "platforms" | "billing";

interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  description?: string;
}

interface Platform {
  id: string;
  name: string;
  color: string;
  connected: boolean;
  account: string | null;
  reviews: number;
  lastSync: string | null;
}

/* ─── Platform base data ─── */
const platformBase: Platform[] = [
  {
    id: "google",
    name: "Google Business",
    color: "#4285F4",
    connected: false,
    account: null,
    reviews: 0,
    lastSync: null,
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877F2",
    connected: false,
    account: null,
    reviews: 0,
    lastSync: null,
  },
];

/* ─── Shared UI ─── */
function Toggle({ checked, onChange, label, description }: ToggleProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      {(label || description) && (
        <div>
          {label && (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 14,
                color: "var(--color-navy)",
              }}
            >
              {label}
            </p>
          )}
          {description && (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 12,
                color: "var(--color-text-muted)",
                marginTop: 2,
              }}
            >
              {description}
            </p>
          )}
        </div>
      )}
      <button
        onClick={() => onChange(!checked)}
        style={{
          width: 44,
          height: 24,
          borderRadius: 99,
          border: "none",
          cursor: "pointer",
          background: checked ? "var(--color-navy)" : "var(--color-border)",
          position: "relative",
          transition: "background 0.2s ease",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 3,
            left: checked ? 23 : 3,
            width: 18,
            height: 18,
            borderRadius: "50%",
            background: "white",
            transition: "left 0.2s ease",
            boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          }}
        />
      </button>
    </div>
  );
}

function Field({
  label,
  nl,
  children,
}: {
  label: string;
  nl?: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <label
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 500,
            fontSize: 14,
            color: "var(--color-navy)",
          }}
        >
          {label}
        </label>
        {nl && (
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 11,
              color: "var(--color-text-muted)",
            }}
          >
            {nl}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
}: {
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => onChange?.(e.target.value)}
      style={{
        width: "100%",
        padding: "10px 13px",
        borderRadius: 10,
        boxSizing: "border-box",
        border: "1px solid var(--color-border)",
        fontFamily: "var(--font-body)",
        fontSize: 14,
        color: disabled ? "var(--color-text-muted)" : "var(--color-navy)",
        background: disabled ? "var(--color-surface)" : "white",
        outline: "none",
        transition: "border-color 0.15s ease, box-shadow 0.15s ease",
        cursor: disabled ? "not-allowed" : "text",
      }}
      onFocus={(e) => {
        if (!disabled) {
          e.currentTarget.style.borderColor = "var(--color-amber)";
          e.currentTarget.style.boxShadow = "0 0 0 3px var(--color-amber-pale)";
        }
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "var(--color-border)";
        e.currentTarget.style.boxShadow = "none";
      }}
    />
  );
}

function SaveButton({
  onClick,
  saved,
  loading,
}: {
  onClick: () => void;
  saved: boolean;
  loading?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <button
      onClick={onClick}
      disabled={loading}
      style={{
        fontFamily: "var(--font-body)",
        fontWeight: 600,
        fontSize: 14,
        color: saved ? "#0D9488" : "var(--color-navy)",
        background: saved ? "rgba(13,148,136,0.10)" : "var(--color-amber)",
        border: "none",
        padding: "10px 24px",
        borderRadius: 10,
        cursor: "pointer",
        transition: "all 0.2s ease",
        display: "flex",
        alignItems: "center",
        gap: 8,
        opacity: loading ? 0.7 : 1,
      }}
      onMouseEnter={(e) => {
        if (!saved && !loading) {
          e.currentTarget.style.transform = "translateY(-1px)";
          e.currentTarget.style.boxShadow = "var(--shadow-amber)";
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "none";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {loading ? (
        <>
          <span
            style={{
              width: 14,
              height: 14,
              border: "2px solid var(--color-navy)",
              borderTopColor: "transparent",
              borderRadius: "50%",
              animation: "spin 0.6s linear infinite",
              display: "inline-block",
            }}
          />{" "}
          {t("common.saving")}
        </>
      ) : saved ? (
        t("common.saved")
      ) : (
        t("common.save")
      )}
    </button>
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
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
        }}
      >
        <h3
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 600,
            fontSize: 15,
            color: "var(--color-navy)",
            marginBottom: description ? 3 : 0,
          }}
        >
          {title}
        </h3>
        {description && (
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 12,
              color: "var(--color-text-muted)",
            }}
          >
            {description}
          </p>
        )}
      </div>
      <div style={{ padding: "20px 22px" }}>{children}</div>
    </div>
  );
}

/* ─── Tabs — labels are resolved at render time via useTranslation ─── */
const TAB_KEYS: Record<Tab, string> = {
  profile: "settings.tabs.profile",
  business: "settings.tabs.business",
  notifications: "settings.tabs.notifications",
  platforms: "settings.tabs.platforms",
  billing: "settings.tabs.billing",
};

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  {
    id: "profile",
    label: "Profile",
    icon: (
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
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    id: "business",
    label: "Business",
    icon: (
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
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: (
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
    ),
  },
  {
    id: "platforms",
    label: "Platforms",
    icon: (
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
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </svg>
    ),
  },
  {
    id: "billing",
    label: "Billing & Plan",
    icon: (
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
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
        <line x1="1" y1="10" x2="23" y2="10" />
      </svg>
    ),
  },
];

/* ─── Profile Tab ─── */
function ProfileTab() {
  const { user, logout, refreshUser } = useAuth();
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    language: (user?.language ?? "en") as AppLanguage,
  });
  const [pass, setPass] = useState({ current: "", next: "", confirm: "" });
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [passSaved, setPassSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [passSaving, setPassSaving] = useState(false);
  const [passError, setPassError] = useState("");

  const saveProfile = async () => {
    if (!form.name.trim()) {
      setSaveError(t("settings.profile.nameRequired"));
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      await api.put("/settings/profile", {
        name: form.name.trim(),
        phone: form.phone.trim() || undefined,
        language: form.language,
      });
      i18n.changeLanguage(form.language);
      localStorage.setItem("lang", form.language);
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setSaveError(t("settings.profile.saveError"));
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async () => {
    setPassError("");
    if (pass.next !== pass.confirm) {
      setPassError(t("settings.password.mismatch"));
      return;
    }
    if (pass.next.length < 8) {
      setPassError(t("settings.password.tooShort"));
      return;
    }
    setPassSaving(true);
    try {
      await api.put("/settings/password", {
        currentPassword: pass.current,
        newPassword: pass.next,
      });
      setPassSaved(true);
      setPass({ current: "", next: "", confirm: "" });
      setTimeout(() => setPassSaved(false), 2500);
    } catch (err: any) {
      setPassError(err.response?.data?.message ?? t("common.error"));
    } finally {
      setPassSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionCard
        title={t("settings.profile.title")}
        description={t("settings.profile.description")}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            marginBottom: 20,
          }}
          className="form-grid"
        >
          <Field label={t("settings.profile.name")}>
            <TextInput
              value={form.name}
              onChange={(v) => setForm((f) => ({ ...f, name: v }))}
            />
          </Field>
          <Field label={t("settings.profile.email")}>
            <TextInput value={form.email} type="email" disabled />
          </Field>
          <Field label={t("settings.profile.phone")}>
            <TextInput
              value={form.phone}
              onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
              placeholder="+32 478 00 00 00"
            />
          </Field>
          <Field label={t("settings.profile.language")}>
            <select
              value={form.language}
              onChange={(e) =>
                setForm((f) => ({ ...f, language: e.target.value as AppLanguage }))
              }
              style={{
                width: "100%",
                padding: "10px 13px",
                borderRadius: 10,
                border: "1px solid var(--color-border)",
                fontFamily: "var(--font-body)",
                fontSize: 14,
                color: "var(--color-navy)",
                background: "white",
                outline: "none",
                cursor: "pointer",
              }}
            >
              <option value="en">English</option>
              <option value="nl">Nederlands</option>
            </select>
          </Field>
        </div>
        {saveError && (
          <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "#EF4444", marginBottom: 12 }}>
            {saveError}
          </p>
        )}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <SaveButton onClick={saveProfile} saved={saved} loading={saving} />
        </div>
      </SectionCard>

      <SectionCard
        title={t("settings.password.title")}
        description={t("settings.password.description")}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            marginBottom: 20,
          }}
        >
          <Field label={t("settings.password.current")}>
            <TextInput
              value={pass.current}
              type="password"
              placeholder="••••••••"
              onChange={(v) => setPass((p) => ({ ...p, current: v }))}
            />
          </Field>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
            className="form-grid"
          >
            <Field label={t("settings.password.new")}>
              <TextInput
                value={pass.next}
                type="password"
                placeholder={t("settings.password.placeholder")}
                onChange={(v) => setPass((p) => ({ ...p, next: v }))}
              />
            </Field>
            <Field label={t("settings.password.confirm")}>
              <TextInput
                value={pass.confirm}
                type="password"
                placeholder={t("settings.password.repeat")}
                onChange={(v) => setPass((p) => ({ ...p, confirm: v }))}
              />
            </Field>
          </div>
          {passError && (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 12,
                color: "#EF4444",
              }}
            >
              {passError}
            </p>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <SaveButton
            onClick={savePassword}
            saved={passSaved}
            loading={passSaving}
          />
        </div>
      </SectionCard>

      <SectionCard
        title={t("settings.danger.title")}
        description={t("settings.danger.description")}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 14,
                color: "#EF4444",
              }}
            >
              {t("settings.danger.signout")}
            </p>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 12,
                color: "var(--color-text-muted)",
              }}
            >
              {t("settings.danger.signoutDescription")}
            </p>
          </div>
          <button
            onClick={logout}
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 600,
              fontSize: 13,
              color: "#EF4444",
              background: "#FEE2E2",
              border: "1px solid rgba(239,68,68,0.25)",
              padding: "8px 16px",
              borderRadius: 10,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#FECACA";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#FEE2E2";
            }}
          >
            {t("settings.danger.signout")}
          </button>
        </div>
      </SectionCard>
    </div>
  );
}

/* ─── Business Tab ─── */
function BusinessTab() {
  const [form, setForm] = useState({
    name: "",
    category: "restaurant",
    city: "",
    address: "",
    website: "",
    vat: "",
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/businesses/me")
      .then(({ data }) => {
        const b = data.data.business;
        setForm({
          name: b.name ?? "",
          category: b.category ?? "restaurant",
          city: b.city ?? "",
          address: b.address ?? "",
          website: b.website ?? "",
          vat: b.vat ?? "",
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.put("/businesses/me", form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      // silent
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            border: "3px solid var(--color-border)",
            borderTopColor: "var(--color-amber)",
            animation: "spin 0.8s linear infinite",
            margin: "0 auto",
          }}
        />
      </div>
    );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionCard
        title="Business information"
        description="This information appears on your reports and dashboard"
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            marginBottom: 20,
          }}
          className="form-grid"
        >
          <Field label="Business name" nl="Bedrijfsnaam">
            <TextInput
              value={form.name}
              onChange={(v) => setForm((f) => ({ ...f, name: v }))}
            />
          </Field>
          <Field label="Category" nl="Categorie">
            <select
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px 13px",
                borderRadius: 10,
                border: "1px solid var(--color-border)",
                fontFamily: "var(--font-body)",
                fontSize: 14,
                color: "var(--color-navy)",
                background: "white",
                outline: "none",
                cursor: "pointer",
              }}
            >
              <option value="restaurant">🍽️ Restaurant / Café</option>
              <option value="salon">✂️ Salon / Barbershop</option>
              <option value="playground">🎮 Playground / Entertainment</option>
              <option value="retail">🛍️ Retail / Shop</option>
              <option value="other">🏢 Other business</option>
            </select>
          </Field>
          <Field label="City" nl="Stad">
            <TextInput
              value={form.city}
              onChange={(v) => setForm((f) => ({ ...f, city: v }))}
            />
          </Field>
          <Field label="Address" nl="Adres">
            <TextInput
              value={form.address}
              onChange={(v) => setForm((f) => ({ ...f, address: v }))}
            />
          </Field>
          <Field label="Website">
            <TextInput
              value={form.website}
              onChange={(v) => setForm((f) => ({ ...f, website: v }))}
              placeholder="yourbusiness.be"
            />
          </Field>
          <Field label="VAT number" nl="BTW-nummer">
            <TextInput
              value={form.vat}
              onChange={(v) => setForm((f) => ({ ...f, vat: v }))}
              placeholder="BE0123.456.789"
            />
          </Field>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <SaveButton onClick={save} saved={saved} loading={saving} />
        </div>
      </SectionCard>
    </div>
  );
}

/* ─── Notifications Tab ─── */
function NotificationsTab() {
  const [settings, setSettings] = useState({
    alertNegative: true,
    alertThreshold: "2",
    weeklyReport: true,
    weeklyDay: "monday",
    monthlyReport: true,
    emailDigest: true,
    digestTime: "08:00",
    newReviewAny: false,
    browserPush: false,
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: unknown) => setSettings((s) => ({ ...s, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      // notifications settings endpoint — temporarily saved locally
      await new Promise((r) => setTimeout(r, 600));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionCard
        title="Alert notifications"
        description="Get notified instantly when something needs attention"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <Toggle
            checked={settings.alertNegative}
            onChange={(v) => set("alertNegative", v)}
            label="Instant alert for negative reviews"
            description="Send email immediately when a review with low rating is received"
          />
          {settings.alertNegative && (
            <div
              style={{
                padding: "14px 16px",
                background: "var(--color-surface)",
                borderRadius: 10,
                border: "1px solid var(--color-border)",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: 13,
                  color: "var(--color-navy)",
                  marginBottom: 10,
                }}
              >
                Alert threshold — send alert when rating is ≤
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                {["1", "2", "3"].map((n) => (
                  <button
                    key={n}
                    onClick={() => set("alertThreshold", n)}
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 10,
                      cursor: "pointer",
                      fontFamily: "var(--font-display)",
                      fontWeight: 700,
                      fontSize: 16,
                      background:
                        settings.alertThreshold === n
                          ? "var(--color-navy)"
                          : "white",
                      color:
                        settings.alertThreshold === n
                          ? "var(--color-amber)"
                          : "var(--color-text-secondary)",
                      border: `1px solid ${settings.alertThreshold === n ? "var(--color-navy)" : "var(--color-border)"}`,
                      transition: "all 0.15s ease",
                    }}
                  >
                    {n}★
                  </button>
                ))}
              </div>
            </div>
          )}
          <Toggle
            checked={settings.newReviewAny}
            onChange={(v) => set("newReviewAny", v)}
            label="Alert for every new review"
            description="Receive an email for each new review regardless of rating"
          />
          <Toggle
            checked={settings.browserPush}
            onChange={(v) => set("browserPush", v)}
            label="Browser push notifications"
            description="Allow ReviewNest to send push notifications in your browser"
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Scheduled reports"
        description="Automatic email summaries of your reputation"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <Toggle
            checked={settings.weeklyReport}
            onChange={(v) => set("weeklyReport", v)}
            label="Weekly report"
            description="Summary of all reviews and rating trend for the week"
          />
          {settings.weeklyReport && (
            <div
              style={{
                padding: "14px 16px",
                background: "var(--color-surface)",
                borderRadius: 10,
                border: "1px solid var(--color-border)",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: 13,
                  color: "var(--color-navy)",
                  marginBottom: 10,
                }}
              >
                Send every
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {["monday", "tuesday", "wednesday", "thursday", "friday"].map(
                  (d) => (
                    <button
                      key={d}
                      onClick={() => set("weeklyDay", d)}
                      style={{
                        fontFamily: "var(--font-body)",
                        fontWeight: 500,
                        fontSize: 12,
                        padding: "6px 12px",
                        borderRadius: 8,
                        cursor: "pointer",
                        background:
                          settings.weeklyDay === d
                            ? "var(--color-navy)"
                            : "white",
                        color:
                          settings.weeklyDay === d
                            ? "white"
                            : "var(--color-text-secondary)",
                        border: `1px solid ${settings.weeklyDay === d ? "var(--color-navy)" : "var(--color-border)"}`,
                        transition: "all 0.15s ease",
                        textTransform: "capitalize",
                      }}
                    >
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </button>
                  ),
                )}
              </div>
            </div>
          )}
          <Toggle
            checked={settings.monthlyReport}
            onChange={(v) => set("monthlyReport", v)}
            label="Monthly report"
            description="Full reputation overview sent on the 1st of each month"
          />
          <Toggle
            checked={settings.emailDigest}
            onChange={(v) => set("emailDigest", v)}
            label="Daily email digest"
            description="Short morning briefing with yesterday's new reviews"
          />
          {settings.emailDigest && (
            <div
              style={{
                padding: "14px 16px",
                background: "var(--color-surface)",
                borderRadius: 10,
                border: "1px solid var(--color-border)",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: 13,
                  color: "var(--color-navy)",
                  marginBottom: 8,
                }}
              >
                Send digest at
              </p>
              <input
                type="time"
                value={settings.digestTime}
                onChange={(e) => set("digestTime", e.target.value)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 9,
                  border: "1px solid var(--color-border)",
                  fontFamily: "var(--font-body)",
                  fontSize: 14,
                  color: "var(--color-navy)",
                  background: "white",
                  outline: "none",
                  cursor: "pointer",
                }}
              />
            </div>
          )}
        </div>
      </SectionCard>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <SaveButton onClick={save} saved={saved} loading={saving} />
      </div>
    </div>
  );
}

/* ─── Google Location Modal ─── */
interface GmbLocation {
  name: string;   // "accounts/{a}/locations/{l}"
  title: string;
  city?: string;
}
interface GmbAccountGroup {
  account: { name: string; accountName: string };
  locations: GmbLocation[];
}

function GoogleLocationModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState<GmbAccountGroup[]>([]);
  const [error, setError] = useState("");
  const [selecting, setSelecting] = useState("");

  useEffect(() => {
    api
      .get("/google/locations")
      .then(({ data }) => {
        const raw: any[] = data.data ?? [];
        setAccounts(
          raw.map((a: any) => ({
            account: { name: a.account.name, accountName: a.account.accountName },
            locations: (a.locations ?? []).map((l: any) => ({
              name: l.name,
              title: l.title,
              city: l.storefrontAddress?.locality,
            })),
          })),
        );
      })
      .catch((err: any) => {
        const msg =
          err?.response?.data?.message ??
          "Could not load your Google Business locations. Please try again.";
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, []);

  const select = async (loc: GmbLocation) => {
    setSelecting(loc.name);
    setError("");
    try {
      await api.post("/google/select-location", {
        locationName: loc.name,
        locationTitle: loc.title,
      });
      await api.post("/google/sync");
      onSuccess();
    } catch {
      setError("Failed to connect this location. Please try again.");
      setSelecting("");
    }
  };

  const totalLocations = accounts.reduce((n, a) => n + a.locations.length, 0);

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(14,20,39,0.55)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: 18,
          width: "100%",
          maxWidth: 460,
          maxHeight: "80vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "22px 24px 18px",
            borderBottom: "1px solid var(--color-border)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "#4285F418",
                border: "1px solid #4285F430",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            </div>
            <div>
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 15,
                  color: "var(--color-navy)",
                }}
              >
                Select your Google Business location
              </p>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 12,
                  color: "var(--color-text-muted)",
                  marginTop: 2,
                }}
              >
                Choose which location ReviewNest should monitor
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--color-text-muted)",
              fontSize: 20,
              lineHeight: 1,
              padding: 2,
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px 20px" }}>
          {loading && (
            <div style={{ display: "flex", justifyContent: "center", padding: 32 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  border: "3px solid var(--color-border)",
                  borderTopColor: "#4285F4",
                  animation: "spin 0.8s linear infinite",
                }}
              />
            </div>
          )}

          {error && (
            <div
              style={{
                background: "#FEF2F2",
                border: "1px solid rgba(239,68,68,0.25)",
                borderRadius: 10,
                padding: "10px 14px",
                fontFamily: "var(--font-body)",
                fontSize: 13,
                color: "#EF4444",
                marginBottom: 12,
              }}
            >
              {error}
            </div>
          )}

          {!loading && !error && totalLocations === 0 && (
            <div style={{ textAlign: "center", padding: "24px 0" }}>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 14,
                  color: "var(--color-text-muted)",
                }}
              >
                No Google Business locations found on this account.
              </p>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 12,
                  color: "var(--color-text-muted)",
                  marginTop: 6,
                }}
              >
                Make sure you're signed in to the correct Google account and have a verified Google Business Profile.
              </p>
            </div>
          )}

          {accounts.map(({ account, locations }) =>
            locations.length === 0 ? null : (
              <div key={account.name} style={{ marginBottom: 16 }}>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontWeight: 600,
                    fontSize: 11,
                    color: "var(--color-text-muted)",
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    marginBottom: 8,
                  }}
                >
                  {account.accountName}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {locations.map((loc) => (
                    <button
                      key={loc.name}
                      onClick={() => select(loc)}
                      disabled={!!selecting}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "12px 14px",
                        borderRadius: 10,
                        border: "1.5px solid var(--color-border)",
                        background:
                          selecting === loc.name ? "var(--color-surface)" : "white",
                        cursor: selecting ? "not-allowed" : "pointer",
                        textAlign: "left",
                        transition: "all 0.15s ease",
                        opacity: selecting && selecting !== loc.name ? 0.5 : 1,
                      }}
                      onMouseEnter={(e) => {
                        if (!selecting)
                          e.currentTarget.style.borderColor = "var(--color-navy)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "var(--color-border)";
                      }}
                    >
                      <div>
                        <p
                          style={{
                            fontFamily: "var(--font-display)",
                            fontWeight: 600,
                            fontSize: 14,
                            color: "var(--color-navy)",
                          }}
                        >
                          {loc.title}
                        </p>
                        {loc.city && (
                          <p
                            style={{
                              fontFamily: "var(--font-body)",
                              fontSize: 12,
                              color: "var(--color-text-muted)",
                              marginTop: 2,
                            }}
                          >
                            {loc.city}
                          </p>
                        )}
                      </div>
                      {selecting === loc.name ? (
                        <div
                          style={{
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            border: "2px solid var(--color-border)",
                            borderTopColor: "var(--color-navy)",
                            animation: "spin 0.8s linear infinite",
                            flexShrink: 0,
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            fontFamily: "var(--font-body)",
                            fontSize: 12,
                            fontWeight: 600,
                            color: "var(--color-navy)",
                            background: "var(--color-amber)",
                            padding: "4px 10px",
                            borderRadius: 99,
                            flexShrink: 0,
                          }}
                        >
                          Select →
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Platforms Tab ─── */
function PlatformsTab() {
  const [platforms, setPlatforms] = useState<Platform[]>(platformBase);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const loadPlatforms = () => {
    api
      .get("/businesses/me")
      .then(({ data }) => {
        const apiPlatforms: any[] = data.data.platforms ?? [];
        setPlatforms(
          platformBase.map((base) => {
            const found = apiPlatforms.find((p: any) => p.name === base.id);
            if (found && found.connected) {
              return {
                ...base,
                connected: true,
                account: found.accountLabel ?? `${base.name} Account`,
                reviews: found.reviewCount ?? 0,
                lastSync: found.lastSyncAt
                  ? new Date(found.lastSyncAt).toLocaleString("en-BE")
                  : null,
              };
            }
            return base;
          }),
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const [googleError, setGoogleError] = useState("");

  useEffect(() => {
    loadPlatforms();
    const params = new URLSearchParams(window.location.search);
    const googleStatus = params.get("google");
    window.history.replaceState({}, "", window.location.pathname);

    if (googleStatus === "select_location") {
      setShowLocationModal(true);
    } else if (googleStatus === "denied") {
      setGoogleError("Google access was denied. Please try again and accept the permissions.");
    } else if (googleStatus === "invalid_state") {
      setGoogleError("Security check failed (state mismatch). Please try connecting again.");
    } else if (googleStatus === "error") {
      const reason = params.get("reason") ?? "";
      setGoogleError(`Google connection failed${reason ? `: ${decodeURIComponent(reason)}` : ""}. Check the backend console for details.`);
    }
  }, []);

  const connectGoogle = () => {
    window.location.href = `${import.meta.env.VITE_API_URL ?? "http://localhost:5000/api"}/google/connect`;
  };

  const syncNow = async (platformId: string) => {
    setSyncingId(platformId);
    try {
      if (platformId === "google") {
        await api.post("/google/sync");
      }
      loadPlatforms();
    } catch {
    } finally {
      setSyncingId(null);
    }
  };

  const toggle = async (id: string) => {
    const platform = platforms.find((p) => p.id === id);
    if (!platform) return;
    setConnecting(id);
    try {
      if (platform.connected) {
        if (id === "google") {
          await api.delete("/google/disconnect");
        } else {
          await api.delete(`/businesses/platforms/${id}`);
        }
        loadPlatforms();
      } else {
        if (id === "google") {
          connectGoogle();
          return;
        }
        await api.post("/businesses/platforms", { name: id });
        loadPlatforms();
      }
    } catch {
    } finally {
      setConnecting(null);
    }
  };

  if (loading)
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            border: "3px solid var(--color-border)",
            borderTopColor: "var(--color-amber)",
            animation: "spin 0.8s linear infinite",
            margin: "0 auto",
          }}
        />
      </div>
    );

  return (
    <>
      {showLocationModal && (
        <GoogleLocationModal
          onClose={() => setShowLocationModal(false)}
          onSuccess={() => {
            setShowLocationModal(false);
            setLoading(true);
            loadPlatforms();
          }}
        />
      )}
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {googleError && (
        <div
          style={{
            background: "#FEF2F2",
            border: "1px solid rgba(239,68,68,0.25)",
            borderRadius: 12,
            padding: "12px 16px",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#EF4444", flex: 1 }}>
            {googleError}
          </p>
          <button
            onClick={() => setGoogleError("")}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#EF4444", fontSize: 16, lineHeight: 1, flexShrink: 0 }}
          >
            ✕
          </button>
        </div>
      )}
      <div
        style={{
          background: "var(--color-amber-pale)",
          border: "1px solid rgba(245,166,35,0.25)",
          borderRadius: 12,
          padding: "12px 16px",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 13,
            color: "#8A5E00",
          }}
        >
          <strong>Growth plan:</strong> You can connect up to 6 platforms.{" "}
          <a href="#" style={{ color: "var(--color-navy)", fontWeight: 600 }}>
            Upgrade to Pro
          </a>{" "}
          for unlimited.
        </p>
      </div>

      {platforms.map((p) => (
        <div
          key={p.id}
          style={{
            background: "white",
            border: `1px solid ${p.connected ? "rgba(13,148,136,0.20)" : "var(--color-border)"}`,
            borderRadius: 14,
            padding: "18px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            transition: "all 0.2s ease",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: `${p.color}18`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: p.color,
                }}
              />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                    fontSize: 14,
                    color: "var(--color-navy)",
                  }}
                >
                  {p.name}
                </p>
                {p.connected && (
                  <span
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: 11,
                      fontWeight: 500,
                      color: "#0D9488",
                      background: "rgba(13,148,136,0.10)",
                      padding: "2px 8px",
                      borderRadius: 99,
                    }}
                  >
                    ● Connected
                  </span>
                )}
              </div>
              {p.connected && p.account ? (
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 12,
                    color: "var(--color-text-muted)",
                    marginTop: 2,
                  }}
                >
                  {p.account} · {p.reviews} reviews
                  {p.lastSync ? ` · Synced ${p.lastSync}` : ""}
                </p>
              ) : (
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 12,
                    color: "var(--color-text-muted)",
                    marginTop: 2,
                  }}
                >
                  Not connected
                </p>
              )}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {p.connected && (
              <button
                onClick={() => syncNow(p.id)}
                disabled={syncingId === p.id}
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: 12,
                  color: "var(--color-text-secondary)",
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  padding: "7px 14px",
                  borderRadius: 9,
                  cursor: syncingId === p.id ? "not-allowed" : "pointer",
                  transition: "all 0.15s ease",
                  opacity: syncingId === p.id ? 0.6 : 1,
                }}
                onMouseEnter={(e) => {
                  if (!syncingId) e.currentTarget.style.borderColor = "var(--color-navy)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--color-border)";
                }}
              >
                {syncingId === p.id ? "Syncing…" : "↻ Sync now"}
              </button>
            )}
            <button
              onClick={() => toggle(p.id)}
              disabled={connecting === p.id}
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 600,
                fontSize: 12,
                color: p.connected ? "#EF4444" : "var(--color-navy)",
                background: p.connected ? "#FEE2E2" : "var(--color-amber)",
                border: "none",
                padding: "7px 16px",
                borderRadius: 9,
                cursor: "pointer",
                transition: "all 0.15s ease",
                opacity: connecting === p.id ? 0.6 : 1,
              }}
            >
              {connecting === p.id
                ? "..."
                : p.connected
                  ? "Disconnect"
                  : "Connect →"}
            </button>
          </div>
        </div>
      ))}
    </div>
    </>
  );
}

/* ─── Billing Tab ─── */
function BillingTab() {
  const { user } = useAuth();
  const [billing, setBilling] = useState("yearly");

  const planName =
    user?.plan === "pro"
      ? "Pro"
      : user?.plan === "growth"
        ? "Growth"
        : "Starter";
  const planPrice = {
    starter: { monthly: 0, yearly: 0 },
    growth: { monthly: 29, yearly: 23 },
    pro: { monthly: 69, yearly: 55 },
  };
  const currentPrice = planPrice[user?.plan ?? "starter"];

  const features = {
    current: [
      "3 business locations",
      "All 6 platforms",
      "Instant alerts",
      "Weekly & monthly reports",
      "Unlimited reviews",
      "Email support",
    ],
    pro: [
      "Unlimited locations",
      "White-label PDF reports",
      "Multi-user access",
      "Priority support",
      "Custom integrations",
    ],
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionCard
        title="Current plan"
        description={`You are on the ${planName} plan`}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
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
                  fontSize: 18,
                  color: "var(--color-amber)",
                }}
              >
                {planName[0]}
              </span>
            </div>
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 4,
                }}
              >
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: 18,
                    color: "var(--color-navy)",
                  }}
                >
                  {planName}
                </p>
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#0D9488",
                    background: "rgba(13,148,136,0.10)",
                    padding: "2px 8px",
                    borderRadius: 99,
                  }}
                >
                  Active
                </span>
              </div>
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 22,
                  color: "var(--color-navy)",
                }}
              >
                €
                {billing === "yearly"
                  ? currentPrice.yearly
                  : currentPrice.monthly}
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontWeight: 400,
                    fontSize: 13,
                    color: "var(--color-text-muted)",
                  }}
                >
                  /mo{billing === "yearly" ? " · billed yearly" : ""}
                </span>
              </p>
            </div>
          </div>
          <div
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 10,
              padding: "5px 6px",
              display: "inline-flex",
              gap: 4,
            }}
          >
            {[
              ["monthly", "Monthly"],
              ["yearly", "Yearly −20%"],
            ].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setBilling(val)}
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: 12,
                  padding: "6px 12px",
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  background:
                    billing === val ? "var(--color-navy)" : "transparent",
                  color:
                    billing === val ? "white" : "var(--color-text-secondary)",
                  transition: "all 0.15s ease",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div
          style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 8 }}
        >
          {features.current.map((f) => (
            <span
              key={f}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "var(--font-body)",
                fontSize: 12,
                color: "var(--color-text-secondary)",
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                padding: "5px 10px",
                borderRadius: 8,
              }}
            >
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="8" fill="rgba(13,148,136,0.12)" />
                <path
                  d="M5 8l2 2 4-4"
                  stroke="#0D9488"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {f}
            </span>
          ))}
        </div>
        <div
          style={{
            marginTop: 16,
            paddingTop: 16,
            borderTop: "1px solid var(--color-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 13,
              color: "var(--color-text-muted)",
            }}
          >
            Next billing date:{" "}
            <strong style={{ color: "var(--color-navy)" }}>
              April 1, 2026
            </strong>
          </p>
          <button
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 500,
              fontSize: 13,
              color: "#EF4444",
              background: "none",
              border: "1px solid rgba(239,68,68,0.25)",
              padding: "6px 14px",
              borderRadius: 9,
              cursor: "pointer",
            }}
          >
            Cancel plan
          </button>
        </div>
      </SectionCard>

      {user?.plan !== "pro" && (
        <div
          style={{
            background: "var(--color-navy)",
            borderRadius: 16,
            padding: "22px 24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -40,
              right: -40,
              width: 180,
              height: 180,
              background:
                "radial-gradient(circle, rgba(245,166,35,0.15) 0%, transparent 65%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 11,
                  fontWeight: 500,
                  color: "var(--color-amber)",
                  letterSpacing: "0.07em",
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                Upgrade
              </p>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 20,
                  color: "white",
                  marginBottom: 6,
                }}
              >
                Upgrade to Pro
              </h3>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 13,
                  color: "rgba(255,255,255,0.55)",
                  marginBottom: 14,
                  maxWidth: 400,
                }}
              >
                Unlimited locations, white-label reports, multi-user access and
                priority support.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {features.pro.map((f) => (
                  <span
                    key={f}
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: 11,
                      color: "rgba(255,255,255,0.65)",
                      background: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      padding: "4px 10px",
                      borderRadius: 8,
                    }}
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 28,
                  color: "white",
                  lineHeight: 1,
                }}
              >
                €55
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontWeight: 400,
                    fontSize: 13,
                    color: "rgba(255,255,255,0.45)",
                  }}
                >
                  /mo
                </span>
              </p>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 11,
                  color: "rgba(255,255,255,0.35)",
                  marginTop: 2,
                  marginBottom: 14,
                }}
              >
                billed yearly
              </p>
              <a
                href="#"
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 600,
                  fontSize: 14,
                  color: "var(--color-navy)",
                  background: "var(--color-amber)",
                  textDecoration: "none",
                  padding: "10px 20px",
                  borderRadius: 10,
                  display: "inline-block",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "none";
                }}
              >
                Upgrade now →
              </a>
            </div>
          </div>
        </div>
      )}

      <SectionCard
        title="Invoice history"
        description="Bekijk en download uw facturen"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {[
            {
              date: "March 1, 2026",
              amount: "€276.00",
              period: "Annual — Growth",
              status: "Paid",
            },
            {
              date: "March 1, 2025",
              amount: "€276.00",
              period: "Annual — Growth",
              status: "Paid",
            },
          ].map((inv, i, arr) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 10,
                padding: "13px 0",
                borderBottom:
                  i < arr.length - 1 ? "1px solid var(--color-border)" : "none",
              }}
            >
              <div>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontWeight: 500,
                    fontSize: 14,
                    color: "var(--color-navy)",
                  }}
                >
                  {inv.period}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 12,
                    color: "var(--color-text-muted)",
                    marginTop: 2,
                  }}
                >
                  {inv.date}
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                    fontSize: 15,
                    color: "var(--color-navy)",
                  }}
                >
                  {inv.amount}
                </p>
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 11,
                    fontWeight: 500,
                    color: "#0D9488",
                    background: "rgba(13,148,136,0.10)",
                    padding: "2px 8px",
                    borderRadius: 99,
                  }}
                >
                  {inv.status}
                </span>
                <button
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 12,
                    color: "var(--color-text-secondary)",
                    background: "none",
                    border: "1px solid var(--color-border)",
                    padding: "5px 12px",
                    borderRadius: 8,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

/* ─── Main Settings Page ─── */
export default function Settings() {
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const { t } = useTranslation();

  const tabContent: Record<Tab, React.ReactNode> = {
    profile: <ProfileTab />,
    business: <BusinessTab />,
    notifications: <NotificationsTab />,
    platforms: <PlatformsTab />,
    billing: <BillingTab />,
  };

  return (
    <div
      style={{
        display: "flex",
        gap: 24,
        maxWidth: 1000,
        alignItems: "flex-start",
      }}
      className="settings-layout"
    >
      <nav
        style={{
          width: 200,
          flexShrink: 0,
          background: "white",
          border: "1px solid var(--color-border)",
          borderRadius: 16,
          padding: "10px",
          position: "sticky",
          top: 88,
        }}
        className="settings-nav"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 10,
              border: "none",
              cursor: "pointer",
              fontFamily: "var(--font-body)",
              fontWeight: activeTab === tab.id ? 600 : 400,
              fontSize: 13,
              color:
                activeTab === tab.id
                  ? "var(--color-navy)"
                  : "var(--color-text-secondary)",
              background:
                activeTab === tab.id
                  ? "var(--color-amber-pale)"
                  : "transparent",
              textAlign: "left",
              transition: "all 0.15s ease",
              marginBottom: 2,
              borderLeft:
                activeTab === tab.id
                  ? "2px solid var(--color-amber)"
                  : "2px solid transparent",
            }}
            onMouseEnter={(e) => {
              if (activeTab !== tab.id)
                e.currentTarget.style.background = "var(--color-surface)";
            }}
            onMouseLeave={(e) => {
              if (activeTab !== tab.id)
                e.currentTarget.style.background = "transparent";
            }}
          >
            <span
              style={{
                color:
                  activeTab === tab.id
                    ? "var(--color-navy)"
                    : "var(--color-text-muted)",
                flexShrink: 0,
              }}
            >
              {tab.icon}
            </span>
            {t(TAB_KEYS[tab.id])}
          </button>
        ))}
      </nav>

      <div style={{ flex: 1, minWidth: 0 }}>{tabContent[activeTab]}</div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 700px) {
          .settings-layout { flex-direction: column !important; }
          .settings-nav { width: 100% !important; position: static !important; display: flex !important; flex-wrap: wrap !important; gap: 4px !important; padding: 8px !important; }
          .settings-nav button { flex: 1 1 auto !important; justify-content: center !important; border-left: none !important; border-bottom: 2px solid transparent !important; }
          .form-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
