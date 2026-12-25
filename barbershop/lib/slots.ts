import { booking, holidays, hours, site } from "@/config/site";

/** Bookings are kept in shop-local time: a date string and minutes from midnight. */
export type Busy = { date: string; start: number; end: number };
export type Day = { date: string; times: number[] };

export function shopNow(at = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: site.timeZone,
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(at).map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

const asUtc = (date: string) => new Date(`${date}T00:00:00Z`);

export function addDays(date: string, n: number) {
  const d = asUtc(date);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Every open day in the booking window with the start times that still fit `minutes`. */
export function openDays(minutes: number, busy: Busy[], now = shopNow()): Day[] {
  const days: Day[] = [];
  for (let i = 0; i < booking.daysAhead; i++) {
    const date = addDays(now.date, i);
    const open = hours[asUtc(date).getUTCDay()];
    if (!open || holidays.includes(date.slice(5))) continue;
    const taken = busy.filter((b) => b.date === date);
    const times: number[] = [];
    for (let t = open[0]; t + minutes <= open[1]; t += booking.slotEvery) {
      const dayOffset = i * 1440;
      if (dayOffset + t < now.minutes + booking.noticeMinutes) continue;
      if (fits(t, t + minutes, taken)) times.push(t);
    }
    days.push({ date, times });
  }
  return days;
}

/** True when a chair is free for the whole visit. */
function fits(start: number, end: number, taken: Busy[]) {
  const overlapping = taken.filter((b) => b.start < end && b.end > start);
  // Peak load only changes where a visit begins, so checking those points is enough.
  const points = [start, ...overlapping.map((b) => Math.max(b.start, start))];
  return points.every((p) => overlapping.filter((b) => b.start <= p && b.end > p).length < booking.chairs);
}

export const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export const longDate = (date: string) =>
  asUtc(date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export const dayParts = (date: string) => {
  const f = (o: Intl.DateTimeFormatOptions) => asUtc(date).toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
  return { weekday: f({ weekday: "short" }), day: f({ day: "numeric" }), month: f({ month: "short" }) };
};
