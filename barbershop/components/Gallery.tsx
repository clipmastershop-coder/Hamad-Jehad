"use client";

import { useRef, useState } from "react";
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
  const item = i === null ? null : items[i];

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
              <span data-uncover className="block h-full w-full">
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
        onClose={() => setI(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      >
        {item && (
          <div className="flex h-full flex-col">
            <div className="flex flex-none justify-end px-3 pt-3">
              <button type="button" className="min-h-[44px] px-4 font-semibold" onClick={() => box.current?.close()}>Close</button>
            </div>
            <div className="min-h-0 flex-1 px-4">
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
