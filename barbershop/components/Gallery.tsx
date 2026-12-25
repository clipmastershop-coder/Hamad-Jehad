"use client";

import { useEffect, useRef, useState } from "react";
import Photo, { type PhotoName } from "./Photo";

type Item = { name: PhotoName; title: string; alt: string; cell: string; pos?: string };

const items: Item[] = [
  { name: "gallery-parlour", title: "The corner chair", alt: "A leather barber chair lit in a dark panelled room hung with framed paintings", cell: "col-span-2 lg:col-span-7 aspect-[3/2] lg:aspect-auto" },
  { name: "gallery-profile", title: "Short crop, faded side", alt: "Side view of a man with a short textured crop and a faded side", cell: "lg:col-span-5 lg:row-span-2 aspect-[3/4] lg:aspect-auto" },
  { name: "gallery-clipper", title: "Clipper over the ear", alt: "Close view of clippers working along a hairline above the ear", cell: "lg:col-span-3 aspect-[3/4] lg:aspect-auto" },
  { name: "gallery-beard", title: "Full beard, sharp cheek line", alt: "Side view of a man with a full dark beard and a tapered haircut", cell: "lg:col-span-4 aspect-[3/4] lg:aspect-auto", pos: "50% 20%" },
  { name: "gallery-texture", title: "Curls, shaped by hand", alt: "A barber in gloves shaping a customer's curls with clippers", cell: "lg:col-span-4 aspect-[3/4] lg:aspect-auto", pos: "50% 60%" },
  { name: "gallery-recline", title: "Beard trim, chair laid back", alt: "A customer lying back in the chair while a barber trims the beard with scissors", cell: "col-span-2 lg:col-span-5 aspect-[3/2] lg:aspect-auto", pos: "60% 8%" },
  { name: "gallery-comb", title: "Comb and razor", alt: "Tattooed hands sectioning hair with a comb and a folding razor", cell: "col-span-2 lg:col-span-3 aspect-[3/2] lg:aspect-auto", pos: "50% 45%" },
];

export default function Gallery() {
  const box = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState<number | null>(null);
  const go = (n: number) => setI((v) => ((v ?? 0) + n + items.length) % items.length);

  // Phones: the photo follows the finger. A short flick is enough, a slow small drag settles back.
  const pic = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; t: number } | null>(null);
  const move = (x: number, ms: number) => {
    const el = pic.current;
    if (!el) return;
    el.style.transition = ms ? `transform ${ms}ms cubic-bezier(0.22, 1, 0.36, 1)` : "none";
    el.style.transform = x ? `translateX(${x}px)` : "";
  };
  const down = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" || drag.current) return; // ignore a second finger
    drag.current = { id: e.pointerId, x: e.clientX, t: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const track = (e: React.PointerEvent) => {
    if (drag.current?.id === e.pointerId) move(e.clientX - drag.current.x, 0);
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    const dx = e.clientX - d.x;
    const speed = Math.abs(dx) / Math.max(1, e.timeStamp - d.t);
    const turn = e.type === "pointerup" && (Math.abs(dx) > 90 || (speed > 0.3 && Math.abs(dx) > 24));
    if (turn) {
      const dir = dx < 0 ? 1 : -1;
      go(dir);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        move(dir * 60, 0); // the next photo comes from the side you pulled towards
        pic.current?.getBoundingClientRect();
      }
    }
    move(0, 260);
  };

  const item = i === null ? null : items[i];

  // Without this the browser starts its own fling after a flick, and swallows a quick tap on Close
  const showing = item !== null;
  useEffect(() => {
    const el = pic.current;
    if (!el) return;
    const hold = (e: TouchEvent) => { if (e.touches.length === 1) e.preventDefault(); };
    el.addEventListener("touchmove", hold, { passive: false });
    return () => el.removeEventListener("touchmove", hold);
  }, [showing]);

  return (
    <>
      <ul className="gallery grid grid-cols-2 gap-2 sm:gap-3 lg:auto-rows-[min(26vw,400px)] lg:grid-cols-12">
        {items.map((g, n) => (
          <li key={g.name} className={g.cell}>
            <button
              type="button"
              className="gallery-item relative block h-full w-full overflow-hidden rounded-[3px] bg-char"
              onClick={() => { setI(n); box.current?.showModal(); }}
              aria-label={`Open photo: ${g.title}`}
            >
              <span className="block h-full w-full">
                <Photo name={g.name} alt={g.alt} sizes="(min-width:1024px) 45vw, (min-width:640px) 50vw, 100vw" className="h-full w-full object-cover" pos={g.pos} />
              </span>
              <span className="cap absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-soot/90 to-transparent px-4 pb-4 pt-14 text-left lg:block">{g.title}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={box}
        className="lightbox bg-soot p-0 text-bone"
        aria-label="Photo viewer"
        onClose={() => { drag.current = null; }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      >
        {item && (
          <div className="flex h-full flex-col">
            <div className="flex flex-none justify-end px-3 pt-3">
              <button type="button" className="min-h-[44px] px-4 font-semibold" onClick={() => box.current?.close()}>Close</button>
            </div>
            <div ref={pic} className="min-h-0 flex-1 touch-none select-none px-4" onPointerDown={down} onPointerMove={track} onPointerUp={up} onPointerCancel={up}>
              <Photo key={item.name} name={item.name} alt={item.alt} sizes="100vw" eager className="h-full w-full object-contain" />
            </div>
            <div className="flex flex-none flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 sm:px-8">
              <p aria-live="polite" className="font-display text-xl">{item.title}</p>
              <div className="flex gap-3">
                <button type="button" className="btn btn-line btn-small" onClick={() => go(-1)}>Previous</button>
                <button type="button" className="btn btn-line btn-small" onClick={() => go(1)}>Next</button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
