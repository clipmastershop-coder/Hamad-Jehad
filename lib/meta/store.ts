// تخزين بسيط في نفس قاعدة SQLite: منع تكرار الرد، سجل المحادثة، وإيقاف البوت لما ترد أنت بنفسك
import { getDb } from "@/lib/db";

let ready = false;
function db() {
  const d = getDb();
  if (!ready) {
    d.exec(`
      create table if not exists meta_processed (
        id text primary key,
        created_at text not null default (datetime('now'))
      );
      create table if not exists meta_messages (
        psid text not null,
        role text not null,
        text text not null,
        created_at text not null default (datetime('now'))
      );
      create index if not exists meta_messages_psid on meta_messages (psid, created_at);
      create table if not exists meta_paused (
        psid text primary key,
        until text not null
      );
    `);
    ready = true;
  }
  return d;
}

/** يرجّع true أول مرة بس — لتجنب الرد مرتين على نفس الحدث (Meta بتعيد الإرسال أحياناً) */
export function markProcessed(id: string): boolean {
  const res = db().prepare("insert or ignore into meta_processed (id) values (?)").run(id);
  return res.changes === 1;
}

export function saveMessage(psid: string, role: "user" | "assistant", text: string) {
  db().prepare("insert into meta_messages (psid, role, text) values (?, ?, ?)").run(psid, role, text);
}

/** آخر الرسائل مع هذا الشخص (الأقدم أولاً) */
export function getHistory(psid: string, limit = 12): { role: "user" | "assistant"; text: string }[] {
  const rows = db()
    .prepare("select role, text from meta_messages where psid = ? order by rowid desc limit ?")
    .all(psid, limit) as { role: "user" | "assistant"; text: string }[];
  return rows.reverse();
}

export function pause(psid: string, hours: number) {
  db()
    .prepare(
      "insert into meta_paused (psid, until) values (?, datetime('now', ?)) on conflict(psid) do update set until = excluded.until"
    )
    .run(psid, `+${hours} hours`);
}

export function isPaused(psid: string): boolean {
  const row = db().prepare("select 1 from meta_paused where psid = ? and until > datetime('now')").get(psid);
  return Boolean(row);
}
