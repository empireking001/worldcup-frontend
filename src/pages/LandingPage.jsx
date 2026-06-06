import { useState, useEffect, useRef } from "react";
import { api } from "../api.js";

const s = {
  topBar: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 200,
    background: "var(--red)",
    padding: "9px 20px",
    textAlign: "center",
    fontSize: ".78rem",
    fontWeight: 700,
    letterSpacing: "2px",
    textTransform: "uppercase",
  },
  hero: {
    minHeight: "100vh",
    padding: "80px 20px 60px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    background:
      "radial-gradient(ellipse at 70% -10%,rgba(200,16,46,.22) 0%,transparent 55%), radial-gradient(ellipse at 5% 90%,rgba(245,197,24,.1) 0%,transparent 45%), var(--dark)",
    position: "relative",
  },
  badge: {
    display: "inline-block",
    background: "rgba(245,197,24,.12)",
    border: "1px solid rgba(245,197,24,.3)",
    color: "var(--gold)",
    fontSize: ".72rem",
    fontWeight: 700,
    letterSpacing: "3px",
    textTransform: "uppercase",
    padding: "6px 16px",
    borderRadius: "3px",
    marginBottom: "22px",
  },
  h1: {
    fontFamily: "'Bebas Neue',sans-serif",
    fontSize: "clamp(3rem,11vw,6.5rem)",
    lineHeight: 0.92,
    letterSpacing: "1px",
  },
  sub: {
    fontSize: "clamp(.95rem,2.5vw,1.15rem)",
    color: "rgba(232,236,240,.65)",
    maxWidth: "520px",
    lineHeight: 1.7,
    margin: "18px auto 28px",
    fontWeight: 500,
  },
  fbox: {
    background: "var(--d3)",
    border: "1px solid rgba(245,197,24,.18)",
    borderRadius: "14px",
    padding: "32px 28px",
    maxWidth: "420px",
    width: "100%",
    position: "relative",
    overflow: "hidden",
  },
  ftitle: {
    fontFamily: "'Bebas Neue',sans-serif",
    fontSize: "1.3rem",
    letterSpacing: "2px",
    color: "var(--gold)",
    textAlign: "center",
    marginBottom: "20px",
  },
  label: {
    display: "block",
    fontSize: ".72rem",
    fontWeight: 700,
    letterSpacing: "1.5px",
    textTransform: "uppercase",
    color: "var(--muted)",
    marginBottom: "5px",
  },
  input: {
    width: "100%",
    background: "rgba(255,255,255,.04)",
    border: "1px solid var(--border)",
    borderRadius: "7px",
    padding: "11px 14px",
    color: "var(--text)",
    fontFamily: "'DM Sans',sans-serif",
    fontSize: ".93rem",
    outline: "none",
  },
  select: {
    width: "100%",
    background: "#1a1f26",
    border: "1px solid var(--border)",
    borderRadius: "7px",
    padding: "11px 14px",
    color: "var(--text)",
    fontFamily: "'DM Sans',sans-serif",
    fontSize: ".93rem",
    outline: "none",
    backgroundColor: "#1a1f26",
  },
  tgBtn: {
    width: "100%",
    background: "var(--d4)",
    border: "1px solid var(--border)",
    borderRadius: "7px",
    padding: "11px 14px",
    color: "var(--text)",
    fontFamily: "'DM Sans',sans-serif",
    fontSize: ".9rem",
    cursor: "pointer",
    textAlign: "left",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  cta: {
    width: "100%",
    background: "linear-gradient(135deg,var(--red),#8B0000)",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "15px",
    fontFamily: "'Bebas Neue',sans-serif",
    fontSize: "1.35rem",
    letterSpacing: "2px",
    cursor: "pointer",
    marginTop: "10px",
    boxShadow: "0 4px 22px rgba(200,16,46,.4)",
  },
  discl: {
    fontSize: ".7rem",
    color: "var(--muted)",
    textAlign: "center",
    marginTop: "10px",
    lineHeight: 1.6,
  },
  cdRow: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "12px",
    marginTop: "32px",
  },
  cdBlock: { textAlign: "center" },
  cdNum: {
    fontFamily: "'Bebas Neue',sans-serif",
    fontSize: "2.8rem",
    color: "var(--gold)",
    lineHeight: 1,
    display: "block",
  },
  cdLbl: {
    fontSize: ".65rem",
    letterSpacing: "2px",
    textTransform: "uppercase",
    color: "var(--muted)",
  },
  cdSep: {
    fontFamily: "'Bebas Neue',sans-serif",
    fontSize: "2.2rem",
    color: "var(--muted)",
    paddingBottom: "6px",
  },
  section: { padding: "60px 20px", maxWidth: "900px", margin: "0 auto" },
  secLabel: {
    fontSize: ".72rem",
    fontWeight: 700,
    letterSpacing: "4px",
    textTransform: "uppercase",
    color: "var(--gold)",
    textAlign: "center",
    marginBottom: "10px",
  },
  secTitle: {
    fontFamily: "'Bebas Neue',sans-serif",
    fontSize: "clamp(2rem,6vw,3.2rem)",
    textAlign: "center",
    marginBottom: "40px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
    gap: "16px",
  },
  ocard: {
    background: "var(--d3)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "24px 20px",
    position: "relative",
    overflow: "hidden",
  },
  footer: {
    padding: "28px 20px",
    textAlign: "center",
    borderTop: "1px solid var(--border)",
  },
};

function Countdown() {
  const [t, setT] = useState({});
  useEffect(() => {
    const tick = () => {
      const diff = new Date("2026-06-11T19:00:00-05:00") - new Date();
      if (diff <= 0) {
        setT({ d: "00", h: "00", m: "00", s: "00" });
        return;
      }
      setT({
        d: String(Math.floor(diff / 86400000)).padStart(2, "0"),
        h: String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0"),
        m: String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0"),
        s: String(Math.floor((diff % 60000) / 1000)).padStart(2, "0"),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div style={s.cdRow}>
      {[
        ["d", "Days"],
        ["h", "Hrs"],
        ["m", "Mins"],
        ["s", "Secs"],
      ].map(([k, l], i) => (
        <>
          {i > 0 && (
            <span key={`sep${i}`} style={s.cdSep}>
              :
            </span>
          )}
          <div key={k} style={s.cdBlock}>
            <span style={s.cdNum}>{t[k] || "00"}</span>
            <span style={s.cdLbl}>{l}</span>
          </div>
        </>
      ))}
    </div>
  );
}

export default function LandingPage({ settings: initSettings, goAdmin }) {
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    whatsapp: "",
    team: "",
  });
  const [tgJoined, setTgJoined] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const subId = useRef(null);

  useEffect(() => {
    const load = initSettings || {};
    setSettings(load);
    // track pageview
    const src =
      new URLSearchParams(window.location.search).get("utm_source") ||
      detectSource();
    api.pageview({ source: src, country: "" }).catch(() => {});
  }, [initSettings]);

  function detectSource() {
    const ref = document.referrer;
    if (ref.includes("t.me") || ref.includes("telegram")) return "Telegram";
    if (ref.includes("twitter") || ref.includes("x.com")) return "Twitter/X";
    if (ref.includes("facebook")) return "Facebook";
    if (ref.includes("whatsapp")) return "WhatsApp";
    if (ref.includes("instagram")) return "Instagram";
    if (ref.includes("tiktok")) return "TikTok";
    if (!ref) return "Direct";
    return "Other";
  }

  async function handleSubmit() {
    if (!form.name.trim() || !form.email.trim()) {
      setErr("Please enter your name and email.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setErr("Please enter a valid email.");
      return;
    }
    setErr("");
    setLoading(true);
    try {
      const src =
        new URLSearchParams(window.location.search).get("utm_source") ||
        detectSource();
      const res = await api.subscribe({
        ...form,
        telegram: tgJoined,
        source: src,
      });
      subId.current = res.id;
      setSubmitted(true);
      // redirect after delay
      const delay = (parseInt(settings?.redirectDelay) || 3) * 1000;
      const mode = settings?.mode || "cpa";
      let link = mode === "stake" ? settings?.stakeLink : settings?.cpaLink;
      if (mode === "both")
        link = Math.random() > 0.5 ? settings?.cpaLink : settings?.stakeLink;
      if (link) {
        setTimeout(() => {
          if (subId.current) api.markCpa(subId.current).catch(() => {});
          window.open(link, "_blank");
        }, delay);
      }
    } catch (e) {
      if (e.message?.includes("already"))
        setErr("This email is already subscribed!");
      else setErr("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const cfg = settings || {};
  const daysLeft = Math.max(
    0,
    Math.floor((new Date("2026-06-11T19:00:00-05:00") - new Date()) / 86400000),
  );

  return (
    <div>
      {/* Top bar */}
      <div style={s.topBar}>
        🏆 FIFA WORLD CUP 2026 — KICKOFF IN {daysLeft} DAYS · FREE PREDICTIONS
        BELOW
      </div>

      {/* Hero */}
      <section style={s.hero}>
        <div
          style={{
            fontSize: "1.5rem",
            marginBottom: "18px",
            animation: "fadeUp .4s ease both",
          }}
        >
          🇳🇬 🇧🇷 🇬🇧 🇩🇪 🇫🇷 🇦🇷 🇵🇹 🇲🇦 🇰🇪 🇬🇭
        </div>
        <div style={{ ...s.badge, animation: "fadeUp .4s .05s ease both" }}>
          {cfg.badgeText || "⚽ Free Daily Match Predictions — World Cup 2026"}
        </div>
        <h1
          style={{ ...s.h1, animation: "fadeUp .4s .1s ease both" }}
          dangerouslySetInnerHTML={{
            __html: (cfg.headline || "GET WINNING WORLD CUP PREDICTIONS FREE")
              .replace(/FREE/g, '<span style="color:var(--red)">FREE</span>')
              .replace(
                /WINNING/g,
                '<span style="color:var(--gold)">WINNING</span>',
              ),
          }}
        />
        <p style={{ ...s.sub, animation: "fadeUp .4s .15s ease both" }}>
          {cfg.subheadline ||
            "Join thousands of football fans getting daily expert match tips, bracket picks & exclusive betting guides — completely free, straight to your inbox."}
        </p>

        {/* Social proof */}
        {cfg.showSocialProof !== false && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              justifyContent: "center",
              marginBottom: "24px",
              animation: "fadeUp .4s .2s ease both",
            }}
          >
            <div style={{ display: "flex" }}>
              {["🇰🇪", "🇬🇭", "🇧🇷", "🇬🇧"].map((f, i) => (
                <span
                  key={i}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    border: "2px solid var(--dark)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: ".8rem",
                    marginLeft: i === 0 ? 0 : -7,
                    background: ["#E74C3C", "#3498DB", "#2ECC71", "#9B59B6"][i],
                  }}
                >
                  {f}
                </span>
              ))}
            </div>
            <span style={{ fontSize: ".82rem", color: "var(--muted)" }}>
              <strong style={{ color: "var(--gold)" }}>3,241+</strong> fans
              joined this week
            </span>
          </div>
        )}

        {/* Form */}
        <div style={{ ...s.fbox, animation: "fadeUp .4s .25s ease both" }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "3px",
              background:
                "linear-gradient(90deg,var(--red),var(--gold),var(--red))",
              backgroundSize: "200%",
              animation: "shimmer 2.5s linear infinite",
            }}
          />
          <p style={s.ftitle}>⚽ Claim Free Predictions</p>

          {!submitted ? (
            <div>
              {[
                {
                  id: "name",
                  label: "Your Name",
                  placeholder: "e.g. James Okafor",
                  type: "text",
                },
                {
                  id: "email",
                  label: "Email Address",
                  placeholder: "your@email.com",
                  type: "email",
                },
              ].map((f) => (
                <div key={f.id} style={{ marginBottom: "13px" }}>
                  <label style={s.label}>{f.label}</label>
                  <input
                    style={s.input}
                    type={f.type}
                    placeholder={f.placeholder}
                    value={form[f.id]}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, [f.id]: e.target.value }))
                    }
                  />
                </div>
              ))}

              {cfg.showWhatsapp !== false && (
                <div style={{ marginBottom: "13px" }}>
                  <label style={s.label}>
                    WhatsApp Number{" "}
                    <span style={{ color: "var(--muted)", fontWeight: 400 }}>
                      (optional)
                    </span>
                  </label>
                  <input
                    style={s.input}
                    type="tel"
                    placeholder="+234 or +44..."
                    value={form.whatsapp}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, whatsapp: e.target.value }))
                    }
                  />
                </div>
              )}

              {cfg.showTelegram !== false && (
                <div style={{ marginBottom: "13px" }}>
                  <label style={s.label}>
                    Join Our Telegram (live updates)
                  </label>
                  <button
                    style={{
                      ...s.tgBtn,
                      ...(tgJoined
                        ? { borderColor: "var(--green)", color: "var(--green)" }
                        : {}),
                    }}
                    onClick={() => {
                      if (cfg.telegramLink)
                        window.open(cfg.telegramLink, "_blank");
                      setTgJoined(true);
                    }}
                  >
                    <span>📢</span>{" "}
                    <span>
                      {tgJoined ? "✓ Joined Telegram" : "Join Telegram Channel"}
                    </span>
                  </button>
                </div>
              )}

              <div style={{ marginBottom: "13px" }}>
                <label style={s.label}>Favourite Team</label>
                <select
                  style={s.select}
                  value={form.team}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, team: e.target.value }))
                  }
                >
                  <option
                    value=""
                    style={{ background: "#1a1f26", color: "#ffffff" }}
                  >
                    -- Pick your team --
                  </option>
                  {[
                    "🇧🇷 Brazil",
                    "🇩🇪 Germany",
                    "🇫🇷 France",
                    "🇦🇷 Argentina",
                    "🏴󠁧󠁢󠁥󠁮󠁧󠁿 England",
                    "🇵🇹 Portugal",
                    "🇳🇬 Nigeria",
                    "🇲🇦 Morocco",
                    "🇰🇪 Kenya",
                    "🇬🇭 Ghana",
                    "🇿🇦 South Africa",
                    "🌍 Other",
                  ].map((t) => (
                    <option
                      key={t}
                      value={t}
                      style={{ background: "#1a1f26", color: "#ffffff" }}
                    >
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {err && (
                <p
                  style={{
                    color: "var(--red)",
                    fontSize: ".8rem",
                    marginBottom: "8px",
                  }}
                >
                  {err}
                </p>
              )}

              <button style={s.cta} onClick={handleSubmit} disabled={loading}>
                {loading
                  ? "SUBMITTING..."
                  : `⚽ ${cfg.ctaText || "GET MY FREE PREDICTIONS NOW"}`}
              </button>
              <p style={s.discl}>
                100% Free · No spam · Unsubscribe anytime
                <br />
                You may receive partner offers relevant to football & betting.
              </p>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "10px 0" }}>
              <div style={{ fontSize: "3rem", marginBottom: "10px" }}>✅</div>
              <h3
                style={{
                  fontFamily: "'Bebas Neue',sans-serif",
                  fontSize: "1.9rem",
                  color: "var(--gold)",
                  marginBottom: "8px",
                }}
              >
                You're In!
              </h3>
              <p style={{ fontSize: ".88rem", color: "var(--muted)" }}>
                Check your email for today's predictions.
                <br />
                Redirecting you to a special offer...
              </p>
            </div>
          )}
        </div>

        {/* Countdown */}
        {cfg.showCountdown !== false && (
          <div
            style={{
              animation: "fadeUp .4s .3s ease both",
              textAlign: "center",
            }}
          >
            <p
              style={{
                fontSize: ".72rem",
                fontWeight: 700,
                letterSpacing: "3px",
                textTransform: "uppercase",
                color: "var(--muted)",
                marginTop: "32px",
                marginBottom: "12px",
              }}
            >
              ⏳ Time until World Cup 2026 kickoff
            </p>
            <Countdown />
          </div>
        )}
      </section>

      {/* Offers */}
      <section style={s.section}>
        <p style={s.secLabel}>Partner Offers</p>
        <h2 style={s.secTitle}>BOOST YOUR WORLD CUP EXPERIENCE</h2>
        <div style={s.grid}>
          {(
            cfg.offers || [
              {
                icon: "🎰",
                name: "Stake.com Sign Up",
                desc: "The world's biggest crypto casino. Bet on every World Cup match with BTC, ETH & more.",
                payout: "FREE",
                payoutSub: "to join · instant access",
                hot: true,
              },
              {
                icon: "🎁",
                name: "Free Bet Offer",
                desc: "New users get up to $50 in free bets on any World Cup match. No deposit needed.",
                payout: "$50",
                payoutSub: "free bet for new users",
                hot: true,
              },
              {
                icon: "📱",
                name: "Live Score App",
                desc: "Download the #1 rated football app. Live scores, lineups & World Cup stats.",
                payout: "FREE",
                payoutSub: "instant download",
                hot: false,
              },
            ]
          ).map((o, i) => (
            <div key={i} style={s.ocard}>
              {o.hot && (
                <div
                  style={{
                    position: "absolute",
                    top: 12,
                    right: -28,
                    background: "var(--red)",
                    fontSize: ".65rem",
                    fontWeight: 700,
                    letterSpacing: "2px",
                    padding: "3px 32px",
                    transform: "rotate(45deg)",
                    color: "#fff",
                  }}
                >
                  HOT
                </div>
              )}
              <div style={{ fontSize: "2rem", marginBottom: "12px" }}>
                {o.icon}
              </div>
              <div
                style={{
                  fontFamily: "'Bebas Neue',sans-serif",
                  fontSize: "1.1rem",
                  letterSpacing: "1px",
                  marginBottom: "6px",
                }}
              >
                {o.name}
              </div>
              <div
                style={{
                  fontSize: ".84rem",
                  color: "var(--muted)",
                  lineHeight: 1.6,
                  marginBottom: "14px",
                }}
              >
                {o.desc}
              </div>
              <div
                style={{
                  fontFamily: "'Bebas Neue',sans-serif",
                  fontSize: "1.4rem",
                  color: "var(--gold)",
                }}
              >
                {o.payout}{" "}
                <span
                  style={{
                    fontFamily: "'DM Sans',sans-serif",
                    fontSize: ".75rem",
                    color: "var(--muted)",
                    fontWeight: 600,
                  }}
                >
                  {o.payoutSub}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={s.footer}>
        <p
          style={{ fontSize: ".72rem", color: "var(--muted)", lineHeight: 1.9 }}
        >
          {cfg.footerText ||
            "© 2026 WorldCupPredictions.info · This site contains affiliate & CPA partner links. We may earn a commission when you sign up. Gambling involves risk. Play responsibly. 18+ only."}
          {cfg.privacyUrl && (
            <>
              {" "}
              ·{" "}
              <a href={cfg.privacyUrl} style={{ color: "var(--muted)" }}>
                Privacy
              </a>
            </>
          )}
          {cfg.termsUrl && (
            <>
              {" "}
              ·{" "}
              <a href={cfg.termsUrl} style={{ color: "var(--muted)" }}>
                Terms
              </a>
            </>
          )}
        </p>
      </footer>

      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
      `}</style>
    </div>
  );
}
