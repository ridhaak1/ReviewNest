const footerLinks = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Changelog", href: "#changelog" },
  ],
  Company: [
    { label: "About us", href: "#about" },
    { label: "Blog", href: "#blog" },
    { label: "Careers", href: "#careers" },
    { label: "Contact", href: "#contact" },
  ],
  Legal: [
    { label: "Privacy policy", href: "#privacy" },
    { label: "Terms of service", href: "#terms" },
    { label: "Cookie policy", href: "#cookies" },
    { label: "GDPR", href: "#gdpr" },
  ],
};

const platforms = [
  { name: "Google", color: "#4285F4" },
  { name: "Facebook", color: "#1877F2" },
];

const socials = [
  {
    name: "LinkedIn",
    href: "#",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    name: "Twitter/X",
    href: "#",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

export const Footer = () => {
  return (
    <footer
      style={{
        background: "var(--color-navy)",
        color: "white",
        paddingTop: "var(--space-16)",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 var(--space-6)",
        }}
      >
        {/* Top Section */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "var(--space-10)",
            paddingBottom: "var(--space-12)",
            borderBottom: "1px solid rgba(255,255,255,0.10)",
          }}
          className="footer-top"
        >
          {/* Brand Column */}
          <div style={{ maxWidth: "320px" }}>
            {/* Logo + Name */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "var(--space-3)",
                marginBottom: "var(--space-4)",
              }}
            >
              <img
                src="/mainlogo"
                alt="ReviewNest"
                style={{
                  height: "32px",
                  width: "auto",
                  filter: "brightness(0) invert(1)",
                }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: "var(--font-bold)",
                  fontSize: "var(--text-xl)",
                  color: "white",
                  letterSpacing: "-0.02em",
                }}
              >
                Review<span style={{ color: "var(--color-amber)" }}>Nest</span>
              </span>
            </div>

            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "var(--text-sm)",
                color: "rgba(255,255,255,0.55)",
                lineHeight: "var(--leading-relaxed)",
                marginBottom: "var(--space-6)",
              }}
            >
              All your customer reviews in one place. Built for small businesses
              in Belgium and Europe.
            </p>

            {/* Platform badges */}
            <div style={{ marginBottom: "var(--space-6)" }}>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "11px",
                  fontWeight: "var(--font-medium)",
                  color: "rgba(255,255,255,0.35)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  marginBottom: "var(--space-3)",
                }}
              >
                Connects with
              </p>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "var(--space-2)",
                }}
              >
                {platforms.map((p) => (
                  <span
                    key={p.name}
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: "11px",
                      fontWeight: "var(--font-medium)",
                      color: "rgba(255,255,255,0.65)",
                      padding: "3px 10px",
                      borderRadius: "var(--radius-full)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      background: "rgba(255,255,255,0.05)",
                    }}
                  >
                    {p.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Socials */}
            <div style={{ display: "flex", gap: "var(--space-3)" }}>
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  aria-label={s.name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "36px",
                    height: "36px",
                    borderRadius: "var(--radius-md)",
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.10)",
                    color: "rgba(255,255,255,0.60)",
                    transition: "all var(--transition-fast)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(245,166,35,0.15)";
                    e.currentTarget.style.borderColor = "rgba(245,166,35,0.40)";
                    e.currentTarget.style.color = "var(--color-amber)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                    e.currentTarget.style.borderColor =
                      "rgba(255,255,255,0.10)";
                    e.currentTarget.style.color = "rgba(255,255,255,0.60)";
                  }}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Nav Columns */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "var(--space-8)",
            }}
            className="footer-nav-cols"
          >
            {Object.entries(footerLinks).map(([section, links]) => (
              <div key={section}>
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: "var(--font-semibold)",
                    fontSize: "var(--text-sm)",
                    color: "white",
                    marginBottom: "var(--space-4)",
                    letterSpacing: "0.01em",
                  }}
                >
                  {section}
                </p>
                <ul
                  style={{
                    listStyle: "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: "var(--space-3)",
                  }}
                >
                  {links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        style={{
                          fontFamily: "var(--font-body)",
                          fontSize: "var(--text-sm)",
                          color: "rgba(255,255,255,0.50)",
                          textDecoration: "none",
                          transition: "color var(--transition-fast)",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.color =
                            "rgba(255,255,255,0.90)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.color =
                            "rgba(255,255,255,0.50)")
                        }
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "var(--space-4)",
            padding: "var(--space-6) 0",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "var(--text-sm)",
              color: "rgba(255,255,255,0.30)",
            }}
          >
            © {new Date().getFullYear()} ReviewNest. All rights reserved.
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-2)",
            }}
          >
            {/* Belgium flag dot */}
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "var(--space-2)",
                fontFamily: "var(--font-body)",
                fontSize: "12px",
                color: "rgba(255,255,255,0.25)",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  width: "16px",
                  height: "11px",
                  borderRadius: "2px",
                  overflow: "hidden",
                }}
              >
                <span style={{ flex: 1, background: "#000" }} />
                <span style={{ flex: 1, background: "#FFD90C" }} />
                <span style={{ flex: 1, background: "#EF3340" }} />
              </span>
              Made in Belgium
            </span>
          </div>
        </div>
      </div>

      {/* Responsive styles */}
      <style>{`
        @media (min-width: 768px) {
          .footer-top {
            grid-template-columns: 340px 1fr !important;
          }
        }
        @media (max-width: 560px) {
          .footer-nav-cols {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
};
