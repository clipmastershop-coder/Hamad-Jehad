"use client";

import { useEffect } from "react";

/**
 * Scroll movement for the whole page. The page is complete without it: nothing
 * is hidden in CSS, and nothing here runs with reduced motion.
 */
export default function Motion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let undo = () => {};
    let gone = false;

    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      const all = (s: string) => gsap.utils.toArray<HTMLElement>(s);

      mm.add("(min-width: 1px)", () => {
        // Hero sinks slowly as the page leaves it
        gsap.to(".hero-frame", { yPercent: 9, ease: "none", scrollTrigger: { trigger: "#top", start: "top top", end: "bottom top", scrub: true } });

        // The craft photograph is uncovered like a cape being drawn off, once. The rest simply stand.
        all("[data-uncover]").forEach((el) => {
          if (el.getBoundingClientRect().top < innerHeight) return;
          gsap.from(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 86%" } });
        });

        // The room opens from a framed picture to the full width of the screen
        gsap.fromTo("[data-open]", { clipPath: "inset(16% 14% 16% 14% round 4px)" }, {
          clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
          scrollTrigger: { trigger: "[data-open]", start: "top 88%", end: "top 8%", scrub: 0.4 },
        });

        all("[data-drift]").forEach((el) =>
          gsap.fromTo(el, { y: Number(el.dataset.drift) }, { y: -Number(el.dataset.drift), ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.5 } }),
        );
      });

      mm.add("(min-width: 1024px)", () => {
        // The visit: each step wipes its photograph over the one before
        const steps = all("[data-step]");
        const frames = all("[data-frame]");
        frames.slice(1).forEach((f, i) =>
          gsap.fromTo(f, { clipPath: "inset(100% 0% 0% 0%)" }, {
            clipPath: "inset(0% 0% 0% 0%)", ease: "none",
            scrollTrigger: { trigger: steps[i + 1], start: "top 62%", end: "top 24%", scrub: 0.3 },
          }),
        );
        steps.forEach((s) =>
          gsap.fromTo(s, { opacity: 0.45 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: s, start: "top 62%", end: "top 32%", scrub: true } }),
        );
      });
      undo = () => mm.revert();
    };

    const id = setTimeout(start, 200);
    return () => { gone = true; clearTimeout(id); undo(); };
  }, []);
  return null;
}
