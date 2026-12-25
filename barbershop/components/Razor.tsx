"use client";

import { useEffect, useRef, useState } from "react";

const notes = [
  ["Brass scales", "The handle balances the blade in the hand. Brass darkens where it is held most, so every razor ends up different."],
  ["Hollow-ground steel", "Both faces are ground inward. The edge stays thin and light on the skin, and you can hear it work."],
  ["About thirty degrees", "Lay the blade flatter and it pulls the hair. Tip it steeper and it scrapes the skin. The rest is a steady hand."],
];

export default function Razor() {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // The scroll track has its full height from the first paint, so links to sections below it land correctly.
  // It only falls back to a still picture with a plain list when the scene cannot or should not run.
  const [live, setLive] = useState(true);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState(0);

  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return setLive(false);
    const el = track.current!, cv = canvas.current!;
    let stop = () => {}, gone = false;

    // three.js is only fetched when the reader is about to arrive
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      let razor: Awaited<ReturnType<(typeof import("./razorScene"))["createRazor"]>>;
      try {
        const { createRazor } = await import("./razorScene");
        await document.fonts.ready;
        if (gone) return;
        razor = createRazor(cv);
      } catch {
        if (!gone) setLive(false); // no WebGL
        return;
      }
      let raf = 0, shown = -1, last = 0;
      const goal = () => {
        const r = el.getBoundingClientRect();
        return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      };
      const frame = (now: number) => {
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
        last = now;
        const g = goal();
        shown = shown < 0 || Math.abs(g - shown) < 0.0004 ? g : shown + (g - shown) * (1 - Math.exp(-10.5 * dt)); // same feel at 60 and 120 Hz
        razor.draw(shown);
        setNote(g < 0.3 ? 0 : g < 0.66 ? 1 : 2);
        if (shown === g) { raf = 0; last = 0; } else raf = requestAnimationFrame(frame);
      };
      const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
      const onScroll = () => {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) wake();
      };
      const ro = new ResizeObserver(() => { razor.resize(); shown = -1; wake(); });
      ro.observe(cv);
      addEventListener("scroll", onScroll, { passive: true });
      setReady(true);
      wake();
      stop = () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); ro.disconnect(); razor.dispose(); };
    }, { rootMargin: "120% 0px" });
    near.observe(el);
    return () => { gone = true; near.disconnect(); stop(); };
  }, []);

  // Without the scene the track is shorter, so let the scroll animations below re-measure
  useEffect(() => {
    if (!live) import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => ScrollTrigger.refresh());
  }, [live]);

  return (
    <>
    <noscript><style>{".razor-track.is-live{height:auto!important}.razor-stage,.razor-notes{position:relative!important;height:auto!important}.razor-note{grid-area:auto!important;opacity:1!important;transform:none!important}"}</style></noscript>
    <div ref={track} className={`razor-track relative ${live ? "is-live" : ""}`}>
      <div className="razor-stage relative">
        <img
          src="/images/razor-still.webp"
          alt="An open straight razor with a steel blade and brass handle, engraved Mässing"
          width={1600} height={900} loading="lazy"
          className={ready ? "hidden" : "razor-still mx-auto w-full max-w-[1200px] pt-24"}
        />
        <canvas ref={canvas} role="img" aria-label="A straight razor with a brass handle, unfolding as you scroll" className={`absolute inset-0 h-full w-full ${ready ? "" : "invisible"}`} />
        <div className="razor-notes wrap pb-24 lg:pb-16">
          <h2 className={live ? "sr-only" : "mb-10 max-w-[11ch] text-title"}>One blade, three things to get right</h2>
          <div className="grid gap-8 lg:gap-10">
            {notes.map(([title, text], i) => (
              <div key={title} className={`razor-note grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-end lg:gap-10 ${note === i ? "is-on" : ""}`}>
                <h3 className="text-title">{title}</h3>
                <p className="max-w-[46ch] text-lead text-bone/85">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
