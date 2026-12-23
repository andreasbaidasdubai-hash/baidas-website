"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { Lang } from "@/context/LanguageContext";

/* Construction progress that the visitor scrolls through: the picture is
   pinned while the page moves, and scrolling picks the frame. Frames are one
   site-camera still a day (public/zeitraffer), ending with the
   finished roof slab on 18 December 2026. */

const DATES = [
  "2026-08-01", "2026-08-02", "2026-08-03", "2026-08-04", "2026-08-05", "2026-08-06",
  "2026-08-07", "2026-08-08", "2026-08-09", "2026-08-10", "2026-08-11", "2026-08-12",
  "2026-08-13", "2026-08-14", "2026-08-15", "2026-08-16", "2026-08-17", "2026-08-18",
  "2026-08-19", "2026-08-20", "2026-08-22", "2026-08-23", "2026-08-24", "2026-08-25",
  "2026-08-26", "2026-08-27", "2026-08-28", "2026-08-29", "2026-08-30", "2026-08-31",
  "2026-09-01", "2026-09-02", "2026-09-03", "2026-09-04", "2026-09-05", "2026-09-06",
  "2026-09-07", "2026-09-08", "2026-09-09", "2026-09-10", "2026-09-12", "2026-09-13",
  "2026-09-14", "2026-09-15", "2026-09-16", "2026-09-17", "2026-09-18", "2026-09-19",
  "2026-09-20", "2026-09-21", "2026-09-22", "2026-09-23", "2026-09-24", "2026-09-25",
  "2026-09-26", "2026-09-27", "2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01",
  "2026-10-02", "2026-10-03", "2026-10-04", "2026-10-05", "2026-10-06", "2026-10-07",
  "2026-10-08", "2026-10-09", "2026-10-10", "2026-10-11", "2026-10-12", "2026-10-13",
  "2026-10-14", "2026-10-15", "2026-10-16", "2026-10-17", "2026-10-18", "2026-10-19",
  "2026-10-20", "2026-10-21", "2026-10-23", "2026-10-24", "2026-10-25", "2026-10-26",
  "2026-10-27", "2026-10-28", "2026-10-29", "2026-10-30", "2026-10-31", "2026-11-01",
  "2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07",
  "2026-11-08", "2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13",
  "2026-11-14", "2026-11-15", "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19",
  "2026-11-20", "2026-11-21", "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26",
  "2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02",
  "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09",
  "2026-12-10", "2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16",
  "2026-12-17", "2026-12-18", "2026-12-18",
];
const LAST = DATES.length - 1;

const TITLE: Record<Lang, string> = {
  de: "Schweizer Handwerkskunst.",
  en: "Swiss craftsmanship.",
  fr: "Le savoir-faire suisse.",
  ar: "الحِرفية السويسرية.",
};

const LOCALE: Record<Lang, string> = { de: "de-CH", en: "en-GB", fr: "fr-CH", ar: "ar-AE" };

const src = (size: "s" | "l", i: number) => `/zeitraffer/${size}/${String(i + 1).padStart(3, "0")}.webp`;

export function Zeitraffer({ lang }: { lang: Lang }) {
  const reduce = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [size, setSize] = useState<"s" | "l">("s");
  const [near, setNear] = useState(false);
  const loaded = useRef<boolean[]>([]);
  const [, setArrived] = useState(0);

  // The frames are a few megabytes, so nothing loads until the section is close.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "1200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    setSize(window.innerWidth * Math.min(window.devicePixelRatio, 2) > 900 ? "l" : "s");
  }, []);

  useEffect(() => {
    if (!near) return;
    loaded.current = [];
    // Every 8th frame first, then the gaps: the whole build is there early,
    // coarse at first, instead of only its first months.
    const order = [...new Set([8, 4, 2, 1].flatMap((step) => DATES.map((_, i) => i).filter((i) => i % step === 0)).concat(LAST))];
    order.sort((a, b) => Number(b === LAST) - Number(a === LAST));
    order.forEach((i) => {
      const img = new window.Image();
      img.onload = () => { loaded.current[i] = true; setArrived((n) => n + 1); };
      img.src = src(size, i);
    });
  }, [near, size]);

  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const room = r.height - window.innerHeight;
      if (room <= 0) return;
      // Reach the roof a little before the pin releases, so it can be looked at.
      const p = Math.min(1, Math.max(0, -r.top / (room * 0.88)));
      setFrame(Math.round(p * LAST));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [reduce]);

  // Without motion there is no pinning: just the finished roof.
  const target = reduce ? LAST : frame;
  // Show the nearest frame that has arrived, so the picture never stalls on a slow line.
  let shown = target;
  for (let d = 0; d <= LAST; d++) {
    if (loaded.current[target - d]) { shown = target - d; break; }
    if (loaded.current[target + d]) { shown = target + d; break; }
  }
  const month = (iso: string, style: "long" | "short") =>
    new Intl.DateTimeFormat(LOCALE[lang], { month: style, timeZone: "UTC" }).format(new Date(iso));
  const months = DATES.filter((d, i) => i === 0 || d.slice(0, 7) !== DATES[i - 1].slice(0, 7));
  const current = DATES[target].slice(0, 7);

  return (
    <div ref={track} style={{ height: reduce ? "auto" : "600vh", marginTop: "clamp(3.5rem,8vw,6rem)" }}>
      <div style={reduce ? undefined : { position: "sticky", top: 0, height: "100svh", display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 56 }}>
        {/* capped by the screen height too, so the title and timeline never fall off a short laptop screen */}
        <div style={{ width: "100%", maxWidth: "calc((100svh - 250px) * 16 / 9)", minWidth: "min(100%, 320px)", margin: "0 auto" }}>
          <h3 style={{ fontFamily: "var(--font-geist-sans)", fontWeight: 600, fontSize: "clamp(1.9rem,4.2vw,3.2rem)", color: "#16181A", lineHeight: 1.1, letterSpacing: "-0.03em", margin: 0 }}>
            {TITLE[lang]}
          </h3>
          <p style={{ fontFamily: "var(--font-geist-sans)", fontSize: 11, letterSpacing: "0.28em", textTransform: "uppercase", color: "#9A9DA2", margin: "12px 0 16px" }}>
            {month(DATES[target], "long")}
          </p>
          <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", overflow: "hidden", background: "#E9E3D8" }}>
            {near && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src(size, shown)} alt={TITLE[lang]} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/zeitraffer/mark.svg" alt="" aria-hidden="true" style={{ position: "absolute", insetInlineEnd: "3%", bottom: "5%", width: "8%", minWidth: 30, filter: "drop-shadow(0 1px 4px rgba(0,0,0,0.55))" }} />
          </div>
          <div style={{ height: 2, background: "rgba(22,24,26,0.12)", marginTop: 14 }}>
            <div style={{ height: 2, width: `${(target / LAST) * 100}%`, background: "#16181A" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontFamily: "var(--font-geist-sans)", fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase" }}>
            {months.map((d) => (
              <span key={d} style={{ color: d.slice(0, 7) === current ? "#16181A" : "#9A9DA2", fontWeight: d.slice(0, 7) === current ? 700 : 400 }}>{month(d, "short")}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
