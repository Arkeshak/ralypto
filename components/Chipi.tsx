"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type Expr = "normal" | "happy" | "surprised" | "sleepy";
type Msg = { from: "chipi" | "me"; text: string; links?: { label: string; href: string }[] };

/* Tiny website jobs Chipi brags about in its status pill. */
const ACTIVITIES = ["coding ./your-idea", "designing ✦ pixels", "building ⬡ bots"];

/* Idle tips Chipi blurts out when nobody pets it. */
const TIPS = [
  "Psst… the Hardware Lab builds robots like me.",
  "Pet me. I dare you. (Hover counts.)",
  "Three labs, one studio. I work in all of them.",
  "The real pocket-sized me lives on the Products page.",
];

const QUICK: { id: string; label: string }[] = [
  { id: "tour", label: "Take the lab tour" },
  { id: "work", label: "See our work" },
  { id: "chipi", label: "Meet the real Chipi" },
  { id: "project", label: "Start a project" },
];

const MOODS = ["Great!", "Curious", "Just browsing"];

function moodReply(mood: string): string {
  if (mood === "Great!") return "Yay! Happy you, happy circuits. Want the grand tour?";
  if (mood === "Curious") return "Curiosity detected. Excellent. Humans with questions are my favourite.";
  return "Browsing is a valid hobby. I'll float here if you need a guide.";
}

function quickReply(id: string): Msg {
  if (id === "tour")
    return {
      from: "chipi",
      text: "We have three labs under one roof. Pick your door:",
      links: [
        { label: "</> Software", href: "/software" },
        { label: "✦ Creative", href: "/creative" },
        { label: "⬡ Hardware", href: "/hardware" },
      ],
    };
  if (id === "work")
    return { from: "chipi", text: "Fresh from the build table. Go peek:", links: [{ label: "Selected work ›", href: "/work" }] };
  if (id === "chipi")
    return {
      from: "chipi",
      text: "That's me, but pocket-sized — blue OLED face and all. Small enough to carry, smart enough to surprise.",
      links: [{ label: "Meet CHIPI ›", href: "/products" }],
    };
  return {
    from: "chipi",
    text: "Yay, a new mission! Tell the humans everything here:",
    links: [{ label: "Start a project ›", href: "/contact" }],
  };
}

export default function Chipi() {
  const [visible, setVisible] = useState(false);
  const [greet, setGreet] = useState(false);
  const [open, setOpen] = useState(false);
  const [expr, setExpr] = useState<Expr>("normal");
  const [action, setAction] = useState<"wave" | "jump" | "spin" | null>(null);
  const [activity, setActivity] = useState(0);
  const [tip, setTip] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [hearts, setHearts] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const timers = useRef<number[]>([]);
  const lastTouch = useRef(0);

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const later = useCallback(
    (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, reduced ? 0 : ms);
      timers.current.push(id);
    },
    [reduced]
  );

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /* Grand entrance: pop in, look surprised, then say hi. */
  useEffect(() => {
    later(() => {
      setVisible(true);
      if (!reduced) {
        setExpr("surprised");
        later(() => setExpr("normal"), 1400);
        later(() => setGreet(true), 900);
      } else {
        setGreet(true);
      }
    }, 1400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Cycle the website jobs in the status pill. */
  useEffect(() => {
    if (reduced || !visible) return;
    const id = window.setInterval(() => setActivity((a) => (a + 1) % ACTIVITIES.length), 3600);
    return () => window.clearInterval(id);
  }, [reduced, visible]);

  /* Idle life: wave, jump, spin, or blurt a tip. Falls asleep when ignored. */
  useEffect(() => {
    if (reduced || !visible) return;
    let quiet = 0;
    const id = window.setInterval(() => {
      if (open || greet) {
        quiet = 0;
        return;
      }
      quiet += 1;
      if (quiet >= 6) {
        setExpr("sleepy");
        return;
      }
      const roll = Math.random();
      if (roll < 0.3) {
        setAction("wave");
        setTimeout(() => setAction(null), 1600);
      } else if (roll < 0.5) {
        setAction("jump");
        setTimeout(() => setAction(null), 900);
      } else if (roll < 0.62) {
        setAction("spin");
        setTimeout(() => setAction(null), 900);
      } else if (roll < 0.85) {
        setTip(TIPS[Math.floor(Math.random() * TIPS.length)]);
        setTimeout(() => setTip(null), 5200);
      }
    }, 13000);
    return () => window.clearInterval(id);
  }, [reduced, visible, open, greet]);

  /* Pupils follow the cursor. */
  useEffect(() => {
    if (reduced) return;
    if (window.matchMedia("(hover: none)").matches) return;
    let ticking = false;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const head = headRef.current;
        if (!head) return;
        const r = head.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const d = Math.max(1, Math.hypot(dx, dy));
        const m = Math.min(6, d / 28);
        head.style.setProperty("--px", `${((dx / d) * m).toFixed(1)}px`);
        head.style.setProperty("--py", `${((dy / d) * m).toFixed(1)}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  /* Close the panel with Escape. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);

  const wake = useCallback(() => {
    setExpr((e) => (e === "sleepy" ? "surprised" : e));
    later(() => setExpr((e) => (e === "surprised" ? "normal" : e)), 900);
  }, [later]);

  /* Petting: hover or tap makes Chipi happy and float a heart. */
  const pet = useCallback(() => {
    const now = Date.now();
    if (now - lastTouch.current < 900) return;
    lastTouch.current = now;
    wake();
    if (reduced) return;
    setExpr("happy");
    setHearts((h) => h + 1);
    later(() => setExpr("normal"), 1400);
  }, [later, reduced, wake]);

  const say = useCallback(
    (items: Msg[]) => {
      setTyping(true);
      later(() => {
        setTyping(false);
        setMsgs((m) => [...m, ...items]);
      }, 750);
    },
    [later]
  );

  const openChat = useCallback(() => {
    setGreet(false);
    setTip(null);
    wake();
    setOpen(true);
    setMsgs((m) => {
      if (m.length) return m;
      later(() => {
        setTyping(false);
        setMsgs([
          { from: "chipi", text: "Hi! I'm Chipi — Ralypto's tiniest teammate." },
          { from: "chipi", text: "I code a little, design a little, and beep a lot." },
        ]);
      }, 650);
      setTyping(true);
      return m;
    });
  }, [later, wake]);

  const pickMood = (mood: string) => {
    setGreet(false);
    setOpen(true);
    if (!reduced) {
      setExpr("happy");
      later(() => setExpr("normal"), 1500);
    }
    setMsgs([{ from: "me", text: mood }]);
    say([{ from: "chipi", text: moodReply(mood) }]);
  };

  const pickQuick = (id: string, label: string) => {
    setMsgs((m) => [...m, { from: "me", text: label }]);
    say([quickReply(id)]);
  };

  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [msgs, typing, open]);

  if (!visible) return null;
  const glyph = ["</>", "✦", "⬡"][activity % 3];

  return (
    <div
      ref={wrapRef}
      className={`chipi ${open ? "is-open" : ""} expr-${expr}${action ? ` act-${action}` : ""}`}
      aria-label="Chipi, the Ralypto website buddy"
    >
      {/* Status pill: Chipi's current website job */}
      {!open && !greet && (
        <button type="button" className="chipi-status" onClick={openChat} aria-label="Chat with Chipi">
          <span className="chipi-status__dot" aria-hidden="true" />
          <span key={activity} className="chipi-status__text">{ACTIVITIES[activity]}</span>
        </button>
      )}

      {/* Idle tip bubble */}
      {tip && !open && !greet && (
        <div className="chipi-tip" role="status">
          {tip}
          <button type="button" onClick={() => setTip(null)} aria-label="Dismiss tip">×</button>
        </div>
      )}

      {/* Greeting bubble: hi + how are you */}
      {greet && !open && (
        <div className="chipi-hello" role="dialog" aria-label="Chipi says hi">
          <button type="button" className="chipi-x" onClick={() => setGreet(false)} aria-label="Say hi later">×</button>
          <p className="chipi-hello__hi">Hi! I&apos;m <b>Chipi</b> ✦</p>
          <p className="chipi-hello__ask">How are you today?</p>
          <div className="chipi-hello__moods">
            {MOODS.map((m) => (
              <button key={m} type="button" onClick={() => pickMood(m)}>{m}</button>
            ))}
          </div>
        </div>
      )}

      {/* The robot */}
      <div className="chipi-stage">
        {expr === "sleepy" && (
          <span className="chipi-zzz" aria-hidden="true"><i>z</i><i>Z</i><i>Z</i></span>
        )}
        {hearts > 0 && (
          <span key={hearts} className="chipi-heart" aria-hidden="true">♥</span>
        )}
        <button
          type="button"
          className="chipi-bot"
          onClick={() => (open ? setOpen(false) : openChat())}
          onPointerEnter={pet}
          aria-expanded={open}
          aria-label={open ? "Close Chipi chat" : "Open Chipi chat"}
        >
          <span className="chipi-float">
            <svg viewBox="0 0 120 132" width="104" height="114" aria-hidden="true">
              <defs>
                <linearGradient id="chipiBody" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#1b3168" />
                  <stop offset="1" stopColor="#050f2e" />
                </linearGradient>
                <linearGradient id="chipiFace" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#0e357f" />
                  <stop offset="1" stopColor="#06173f" />
                </linearGradient>
              </defs>
              {/* antenna */}
              <line x1="60" y1="16" x2="60" y2="6" stroke="#3b4d7d" strokeWidth="3" strokeLinecap="round" />
              <circle className="chipi-antenna" cx="60" cy="5" r="3.6" fill="#ffaf0d" />
              {/* arms */}
              <rect x="13" y="88" width="12" height="26" rx="6" fill="#0b1a45" stroke="rgba(255,255,255,.16)" />
              <g className="chipi-arm">
                <rect x="95" y="88" width="12" height="26" rx="6" fill="#0b1a45" stroke="rgba(255,255,255,.16)" />
              </g>
              {/* feet */}
              <ellipse cx="46" cy="121" rx="10" ry="5" fill="#02071a" stroke="rgba(255,255,255,.14)" />
              <ellipse cx="74" cy="121" rx="10" ry="5" fill="#02071a" stroke="rgba(255,255,255,.14)" />
              {/* body */}
              <rect x="30" y="80" width="60" height="36" rx="15" fill="url(#chipiBody)" stroke="rgba(255,255,255,.16)" />
              <rect x="45" y="89" width="30" height="18" rx="6" fill="#04102e" stroke="rgba(255,175,13,.55)" />
              <text x="60" y="102.5" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#ffaf0d">{glyph}</text>
              {/* head */}
              <rect x="18" y="14" width="84" height="66" rx="27" fill="url(#chipiBody)" stroke="rgba(255,255,255,.16)" />
              <rect x="28" y="24" width="64" height="46" rx="17" fill="url(#chipiFace)" stroke="rgba(125,180,255,.35)" />
              {/* cheeks */}
              <circle cx="38" cy="60" r="3.6" fill="#ffaf0d" opacity=".45" />
              <circle cx="82" cy="60" r="3.6" fill="#ffaf0d" opacity=".45" />
              <g ref={headRef}>
                {expr === "happy" ? (
                  <g stroke="#fff" strokeWidth="3.4" strokeLinecap="round" fill="none">
                    <path d="M40 49 Q47 40 54 49" />
                    <path d="M66 49 Q73 40 80 49" />
                  </g>
                ) : expr === "sleepy" ? (
                  <g stroke="#9dbcff" strokeWidth="3" strokeLinecap="round" fill="none">
                    <path d="M41 47 Q47 51 53 47" />
                    <path d="M67 47 Q73 51 79 47" />
                  </g>
                ) : (
                  <g className="chipi-eyes">
                    {expr === "surprised" ? (
                      <g fill="#fff">
                        <circle cx="47" cy="46" r="10" />
                        <circle cx="73" cy="46" r="10" />
                      </g>
                    ) : (
                      <g fill="#fff">
                        <rect x="38.5" y="36" width="17" height="21" rx="8.5" />
                        <rect x="64.5" y="36" width="17" height="21" rx="8.5" />
                      </g>
                    )}
                    <g className="chipi-pupils" fill="#050f2e">
                      <circle cx="47" cy="47" r={expr === "surprised" ? 5.4 : 5} />
                      <circle cx="73" cy="47" r={expr === "surprised" ? 5.4 : 5} />
                      <circle cx="48.8" cy="45.2" r="1.7" fill="#fff" />
                      <circle cx="74.8" cy="45.2" r="1.7" fill="#fff" />
                    </g>
                  </g>
                )}
              </g>
              {/* mouth */}
              {expr === "happy" ? (
                <path d="M48 60 Q60 74 72 60 Q60 65 48 60 Z" fill="#7db4ff" />
              ) : expr === "surprised" ? (
                <ellipse cx="60" cy="63" rx="4" ry="5.5" fill="#9dbcff" />
              ) : expr === "sleepy" ? (
                <line x1="55" y1="63" x2="65" y2="63" stroke="#9dbcff" strokeWidth="2.6" strokeLinecap="round" />
              ) : (
                <path d="M50 60 Q60 67 70 60" stroke="#9dbcff" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              )}
            </svg>
          </span>
          <span className="chipi-shadow" aria-hidden="true" />
        </button>
      </div>

      {/* Chat panel */}
      {open && (
        <div className="chipi-panel" role="dialog" aria-label="Chat with Chipi">
          <header className="chipi-panel__head">
            <span className="chipi-panel__face" aria-hidden="true">
              <i />
            </span>
            <span className="chipi-panel__who">
              <b>Chipi</b>
              <small><span className="chipi-online" aria-hidden="true" />online · beeping nearby</small>
            </span>
            <button type="button" className="chipi-x" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
          </header>
          <div ref={bodyRef} className="chipi-panel__body">
            {msgs.map((m, i) => (
              <div key={i} className={`chipi-msg chipi-msg--${m.from}`}>
                <p>{m.text}</p>
                {m.links && (
                  <span className="chipi-msg__links">
                    {m.links.map((l) => (
                      <Link key={l.href + l.label} href={l.href} onClick={() => setOpen(false)}>
                        {l.label}
                      </Link>
                    ))}
                  </span>
                )}
              </div>
            ))}
            {typing && (
              <div className="chipi-msg chipi-msg--chipi chipi-typing" aria-label="Chipi is typing">
                <span aria-hidden="true"><i /><i /><i /></span>
              </div>
            )}
          </div>
          <div className="chipi-panel__quick" role="group" aria-label="Quick questions">
            {QUICK.map((q) => (
              <button key={q.id} type="button" onClick={() => pickQuick(q.id, q.label)}>
                {q.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
