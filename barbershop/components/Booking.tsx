"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SAMPLE, findService, groups, price } from "@/config/site";
import { clock, dayParts, longDate, openDays, type Day } from "@/lib/slots";

const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";

type Done = { code: string; service: string; date: string; start: number; name: string };

async function loadDays(id: string): Promise<Day[]> {
  if (PREVIEW) return openDays(findService(id)!.minutes, []);
  const r = await fetch(`/api/availability?service=${id}`);
  if (!r.ok) throw new Error();
  return r.json();
}

export default function Booking() {
  const [service, setService] = useState("cut");
  const [days, setDays] = useState<Day[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<number | null>(null);
  const [error, setError] = useState<{ field?: "name" | "phone" | "time"; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const doneHead = useRef<HTMLHeadingElement>(null);
  const request = useRef(0);

  const refresh = useCallback(async (id: string) => {
    const mine = ++request.current;
    setFailed(false);
    try {
      const d = await loadDays(id);
      if (mine !== request.current) return;
      setDays(d);
      // Keep the chosen day and time when they still work for the new service
      setDate((cur) => (d.some((x) => x.date === cur && x.times.length) ? cur : d.find((x) => x.times.length)?.date ?? null));
    } catch {
      if (mine === request.current) setFailed(true);
    }
  }, []);

  useEffect(() => { refresh(service); }, [service, refresh]);

  // "Book" buttons in the price list choose the service on the way down
  useEffect(() => {
    const pick = (e: MouseEvent) => {
      const id = (e.target as Element).closest?.("[data-book]")?.getAttribute("data-book");
      if (id && findService(id)) { setDone(null); setService(id); }
    };
    document.addEventListener("click", pick);
    return () => document.removeEventListener("click", pick);
  }, []);

  useEffect(() => { if (done) doneHead.current?.focus(); }, [done]);

  const chosen = findService(service)!;
  const times = useMemo(() => days?.find((d) => d.date === date)?.times ?? [], [days, date]);
  useEffect(() => { if (time !== null && days && !times.includes(time)) setTime(null); }, [times, time, days]);

  const slide = (dir: number) =>
    strip.current?.scrollBy({
      left: dir * strip.current.clientWidth * 0.8,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const fail = (field: "name" | "phone" | "time", text: string) => {
      setError({ field, text });
      const el = field === "time" ? form.querySelector<HTMLElement>("[name=time]") : form.querySelector<HTMLElement>(`[name=${field}]`);
      el?.focus();
    };
    if (!date || time === null) return fail("time", "Choose a time first.");
    if (!f.name.trim()) return fail("name", "Enter your name.");
    if (!/^\+?\d{7,15}$/.test(f.phone.replace(/[^\d+]/g, ""))) return fail("phone", "Enter a phone number with 7 to 15 digits.");
    setError(null);
    setSending(true);
    try {
      let code = "SAMPLE";
      if (!PREVIEW) {
        const r = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ service, date, start: time, name: f.name, phone: f.phone, note: f.note, website: f.website }),
        });
        const j = await r.json();
        if (!r.ok) {
          setError({ field: j.error === "taken" ? "time" : undefined, text: j.message });
          if (j.error === "taken") { setTime(null); refresh(service); }
          return;
        }
        code = j.code;
      }
      setDone({ code, service, date, start: time, name: f.name.trim() });
      setTime(null);
    } catch {
      setError({ text: "The booking did not go through. Check your connection and try again. What you typed is still here." });
    } finally {
      setSending(false);
    }
  }

  if (done) {
    const s = findService(done.service)!;
    return (
      <div className="brass-panel confirmed rounded-[4px] p-6 sm:p-12">
        <h3 ref={doneHead} tabIndex={-1} className="text-title outline-none">
          {PREVIEW ? "This is how a booking looks" : `See you ${dayParts(done.date).weekday}, ${done.name.split(" ")[0]}`}
        </h3>
        <dl className="mt-8 grid gap-x-10 gap-y-5 text-lead sm:grid-cols-3">
          <div><dt className="opacity-75">Service</dt><dd className="font-semibold">{s.name}, {price(s.price)}</dd></div>
          <div><dt className="opacity-75">When</dt><dd className="font-semibold">{longDate(done.date)}, {clock(done.start)}–{clock(done.start + s.minutes)}</dd></div>
          <div><dt className="opacity-75">Booking code</dt><dd className="font-semibold">{done.code}</dd></div>
        </dl>
        <p className="mt-8 max-w-[56ch] font-medium">
          {PREVIEW
            ? "Nothing was sent or saved: this is a preview of the site. On the live site the chair is now reserved."
            : "Your chair is reserved. We do not send a confirmation message, so keep the code or take a screenshot."}
        </p>
        <button type="button" onClick={() => { setDone(null); refresh(service); }} className="btn btn-dark mt-8">
          Book another visit
        </button>
      </div>
    );
  }

  const err = (f: string) => error?.field === f && <p id={`err-${f}`} className="mt-2 text-[#F0A184]">{error.text}</p>;

  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <fieldset className="min-w-0 rounded-[4px] bg-char p-5 sm:p-8">
        <legend className="float-left mb-4 w-full font-display text-head">What are we doing?</legend>
        <div className="clear-both hidden lg:block">
          {groups.map((g) => (
            <div key={g.id} className="mb-5 last:mb-0">
              <p className="mb-1 text-ash">{g.name}</p>
              {g.services.map((s) => (
                <label key={s.id} className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-[3px] px-3 transition-colors hover:bg-smoke/60 has-[:checked]:bg-smoke has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brass-light">
                  <input type="radio" name="service" value={s.id} checked={service === s.id} onChange={() => setService(s.id)} className="peer sr-only" />
                  <span aria-hidden="true" className="h-3 w-3 flex-none rounded-full border border-brass transition-colors peer-checked:bg-brass-light" />
                  <span className="flex-1">{s.name}</span>
                  <span className="tabular-nums text-ash">{s.minutes} min</span>
                  <span className="w-[4.6rem] text-right tabular-nums">{price(s.price)}</span>
                </label>
              ))}
            </div>
          ))}
        </div>
        {/* On phones the native picker is the quickest way through nine services */}
        <div className="clear-both lg:hidden">
          <label htmlFor="service-pick" className="sr-only">Service</label>
          <select id="service-pick" value={service} onChange={(e) => setService(e.target.value)} className="field">
            {groups.map((g) => (
              <optgroup key={g.id} label={g.name}>
                {g.services.map((s) => <option key={s.id} value={s.id}>{s.name}, {price(s.price)}</option>)}
              </optgroup>
            ))}
          </select>
          <p className="mt-3 text-ash">{chosen.note}. {chosen.minutes} minutes.</p>
        </div>
      </fieldset>

      <div className="grid min-w-0 gap-3">
        <fieldset className="min-w-0 rounded-[4px] bg-char p-5 sm:p-8">
          <legend className="float-left mb-4 w-full font-display text-head">When?</legend>
          {/* A mouse cannot swipe the day strip, so it gets buttons */}
          <div className="float-right -mt-[3.9rem] hidden gap-2 [@media(pointer:fine)]:flex">
            <button type="button" className="min-h-[44px] px-3 text-ash transition-colors hover:text-brass-light" onClick={() => slide(-1)}>Earlier</button>
            <button type="button" className="min-h-[44px] px-3 text-ash transition-colors hover:text-brass-light" onClick={() => slide(1)}>Later</button>
          </div>
          <div className="clear-both">
            {failed ? (
              <p>The free times did not load. <button type="button" className="link min-h-[44px]" onClick={() => refresh(service)}>Load times again</button></p>
            ) : (
              <>
                <div ref={strip} className="no-bar -mx-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:scroll-px-8 sm:px-8" role="radiogroup" aria-label="Day">
                  {(days ?? Array.from({ length: 8 }, () => null)).map((d, i) => {
                    if (!d) return <span key={i} className="h-[92px] w-[68px] flex-none rounded-[3px] bg-smoke/50" />;
                    const p = dayParts(d.date);
                    const full = !d.times.length;
                    return (
                      <label key={d.date} className={`relative grid h-[92px] w-[68px] flex-none snap-start place-content-center rounded-[3px] border text-center leading-tight transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brass-light ${full ? "border-transparent text-ash/60" : date === d.date ? "border-brass-light bg-brass-light text-soot" : "cursor-pointer border-smoke hover:border-brass"}`}>
                        <input type="radio" name="date" value={d.date} disabled={full} checked={date === d.date} onChange={() => setDate(d.date)} className="absolute inset-0 opacity-0" aria-label={longDate(d.date) + (full ? ", fully booked" : "")} />
                        <span aria-hidden="true">{p.weekday}</span>
                        <span aria-hidden="true" className="font-display text-[1.7rem]">{p.day}</span>
                        <span aria-hidden="true" className="text-[0.9rem]">{full ? "Full" : p.month}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="mt-5 grid min-h-[8.5rem] grid-cols-4 content-start gap-2 sm:grid-cols-6" role="radiogroup" aria-label={date ? `Time on ${longDate(date)}` : "Time"} aria-describedby={error?.field === "time" ? "err-time" : undefined}>
                  {times.map((t) => (
                    <label key={t} className={`relative grid min-h-[46px] cursor-pointer place-content-center rounded-[3px] border tabular-nums transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brass-light ${time === t ? "border-brass-light bg-brass-light font-semibold text-soot" : "border-smoke hover:border-brass"}`}>
                      <input type="radio" name="time" value={t} checked={time === t} onChange={() => { setTime(t); if (error?.field === "time") setError(null); }} className="absolute inset-0 cursor-pointer opacity-0" />
                      {clock(t)}
                    </label>
                  ))}
                  {days && !date && <p className="col-span-full">No free times in the next three weeks.</p>}
                </div>
                <div role="alert">{err("time")}</div>
              </>
            )}
          </div>
        </fieldset>

        <fieldset className="min-w-0 rounded-[4px] bg-char p-5 sm:p-8">
          <legend className="float-left mb-4 w-full font-display text-head">Who is coming?</legend>
          <div className="clear-both grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-1.5 block">Name</label>
              <input id="name" name="name" autoComplete="name" maxLength={80} className="field" aria-invalid={error?.field === "name"} aria-describedby={error?.field === "name" ? "err-name" : undefined} />
              {err("name")}
            </div>
            <div>
              <label htmlFor="phone" className="mb-1.5 block">Phone</label>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} className="field" aria-invalid={error?.field === "phone"} aria-describedby={error?.field === "phone" ? "err-phone" : "phone-why"} />
              {err("phone") || <p id="phone-why" className="mt-2 text-ash">Only used if we need to reach you about this visit.</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="note" className="mb-1.5 block">Anything we should know? <span className="text-ash">Optional</span></label>
              <input id="note" name="note" maxLength={300} className="field" />
            </div>
            <div hidden><label>Leave empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p aria-live="polite">
              <span className="font-semibold">{chosen.name}, {price(chosen.price)}</span>
              <br />
              <span className="text-ash">{date && time !== null ? `${longDate(date)}, ${clock(time)}` : "Choose a time"}</span>
            </p>
            <button type="submit" disabled={sending} className="btn btn-brass disabled:opacity-60">{sending ? "Reserving" : "Reserve the chair"}</button>
          </div>
          <div role="alert">{error && !error.field && <p className="mt-4 text-[#F0A184]">{error.text}</p>}</div>
          <p className="mt-4 text-ash">You pay at the shop, not here.{SAMPLE && " Prices and times are samples."}</p>
        </fieldset>
      </div>
    </form>
  );
}
