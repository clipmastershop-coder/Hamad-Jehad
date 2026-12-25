import Database from "better-sqlite3";
import { randomInt } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { booking, findService } from "@/config/site";
import { openDays, shopNow, type Busy } from "./slots";

export type Booking = {
  code: string; service: string; date: string; start: number; end: number;
  name: string; phone: string; note: string; created_at: string;
};

let db: Database.Database | null = null;

function open() {
  if (db) return db;
  const dir = path.resolve(process.env.DATA_DIR || "./data");
  mkdirSync(dir, { recursive: true });
  db = new Database(path.join(dir, "bookings.db"));
  db.pragma("journal_mode = WAL");
  db.exec(`CREATE TABLE IF NOT EXISTS bookings (
    code TEXT PRIMARY KEY, service TEXT NOT NULL, date TEXT NOT NULL,
    start INTEGER NOT NULL, end INTEGER NOT NULL,
    name TEXT NOT NULL, phone TEXT NOT NULL, note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE INDEX IF NOT EXISTS bookings_date ON bookings(date);`);
  return db;
}

const busy = () =>
  open().prepare("SELECT date, start, end FROM bookings WHERE date >= ?").all(shopNow().date) as Busy[];

export const availability = (minutes: number) => openDays(minutes, busy());

export const upcoming = () =>
  open().prepare("SELECT * FROM bookings WHERE date >= ? ORDER BY date, start").all(shopNow().date) as Booking[];

export const cancel = (code: string) => open().prepare("DELETE FROM bookings WHERE code = ?").run(code).changes > 0;

export type Result =
  | { ok: true; code: string }
  | { ok: false; error: "invalid" | "taken" | "limit"; message: string };

const CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function create(input: Record<string, unknown>): Result {
  const text = (k: string, max: number) => (typeof input[k] === "string" ? (input[k] as string).trim().slice(0, max) : "");
  const service = findService(input.service);
  const name = text("name", 80);
  const phone = text("phone", 30).replace(/[^\d+]/g, "");
  const { date, start } = input;
  if (!service || typeof date !== "string" || typeof start !== "number")
    return { ok: false, error: "invalid", message: "Choose a service, a day and a time." };
  if (!name) return { ok: false, error: "invalid", message: "Enter your name." };
  if (!/^\+?\d{7,15}$/.test(phone)) return { ok: false, error: "invalid", message: "Enter a phone number we can reach you on." };

  // Check and insert in one immediate transaction, so two people cannot take the same chair.
  return open().transaction((): Result => {
    const free = availability(service.minutes).find((d) => d.date === date)?.times.includes(start);
    if (!free) return { ok: false, error: "taken", message: "That time has just been taken. Choose another one." };
    const { n } = open().prepare("SELECT COUNT(*) n FROM bookings WHERE phone = ? AND date >= ?").get(phone, shopNow().date) as { n: number };
    if (n >= booking.maxOpenPerPhone)
      return { ok: false, error: "limit", message: `This number already has ${n} upcoming visits.` };
    const code = Array.from({ length: 6 }, () => CODE[randomInt(CODE.length)]).join("");
    open()
      .prepare("INSERT INTO bookings (code, service, date, start, end, name, phone, note) VALUES (?,?,?,?,?,?,?,?)")
      .run(code, service.id, date, start, start + service.minutes, name, phone, text("note", 300));
    return { ok: true, code };
  }).immediate();
}
