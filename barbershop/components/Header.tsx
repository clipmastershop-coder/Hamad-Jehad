"use client";

import { useEffect, useRef, useState } from "react";
import Wordmark from "./Wordmark";

const links = [
  ["#visit", "The visit"],
  ["#services", "Services"],
  ["#craft", "The craft"],
  ["#room", "The room"],
  ["#gallery", "Gallery"],
] as const;

export default function Header() {
  const [solid, setSolid] = useState(false);
  const [bar, setBar] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const hero = document.getElementById("top");
    const book = document.getElementById("book");
    if (!hero || !book) return;
    let past = false, booking = false;
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.target === hero) past = !e.isIntersecting;
          else booking = e.isIntersecting || e.boundingClientRect.top < 0;
        }
        setSolid(past);
        setBar(past && !booking);
      },
      { rootMargin: "-90px 0px 0px 0px" },
    );
    io.observe(hero);
    io.observe(book);
    return () => io.disconnect();
  }, []);

  const close = () => menu.current?.close();

  return (
    <>
      <a href="#main" className="btn btn-brass fixed left-4 top-4 z-[60] -translate-y-24 focus:translate-y-0">Skip to content</a>
      <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${solid ? "bg-soot" : ""}`}>
        <div className="wrap flex h-[72px] items-center justify-between gap-6">
          <a href="#top" className="flex min-h-[44px] items-center" aria-label="Mässing, back to top">
            <Wordmark className="text-[1.7rem]" />
          </a>
          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {links.map(([href, label]) => (
              <a key={href} href={href} className="py-3 text-bone/85 transition-colors hover:text-brass-light">{label}</a>
            ))}
            <a href="#book" className="btn btn-brass btn-small">Book</a>
          </nav>
          <button
            type="button"
            className="-mr-3 min-h-[44px] px-3 font-semibold lg:hidden"
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
          >
            Menu
          </button>
        </div>
      </header>

      <dialog
        ref={menu}
        aria-label="Menu"
        className="menu m-0 h-[100dvh] max-h-none w-screen max-w-none bg-soot p-0 text-bone lg:hidden"
      >
        <div className="wrap flex h-full flex-col pb-8">
          <div className="flex h-[72px] flex-none items-center justify-between">
            <Wordmark className="text-[1.7rem]" />
            <button type="button" className="-mr-3 min-h-[44px] px-3 font-semibold" onClick={close}>Close</button>
          </div>
          <nav aria-label="Menu" className="my-auto grid">
            {links.map(([href, label]) => (
              <a key={href} href={href} onClick={close} className="py-2.5 font-display text-[clamp(2rem,10vw,3.2rem)] leading-tight">{label}</a>
            ))}
          </nav>
          <a href="#book" onClick={close} className="btn btn-brass">Book an appointment</a>
        </div>
      </dialog>

      {/* Phones: booking stays one tap away between the hero and the booking section */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-soot via-soot/90 to-transparent px-4 pb-4 pt-8 transition-[transform,visibility] ease-blade lg:hidden ${bar ? "duration-300" : "invisible translate-y-full duration-200"}`}
      >
        <a href="#book" className="btn btn-brass w-full">Book an appointment</a>
      </div>
    </>
  );
}
