// Webhook ميتا: يستقبل تعليقات ورسائل صفحة الفيسبوك وحساب إنستغرام المربوط فيها، ويرد عليها بالذكاء الاصطناعي
import { NextRequest, NextResponse } from "next/server";
import {
  isValidSignature,
  privateReplyToComment,
  replyToComment,
  replyToInstagramComment,
  sendMessage,
  typingOn,
} from "@/lib/meta/graph";
import { replyForComment, replyForMessage } from "@/lib/meta/ai";
import { getHistory, isPaused, markProcessed, pause, saveMessage } from "@/lib/meta/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HUMAN_PAUSE_HOURS = Number(process.env.META_HUMAN_PAUSE_HOURS || 12);

// خطوة التحقق اللي بتعملها ميتا لما تضيف رابط الـ Webhook
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === process.env.META_VERIFY_TOKEN) {
    return new NextResponse(p.get("hub.challenge") ?? "", { status: 200 });
  }
  return new NextResponse("forbidden", { status: 403 });
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!isValidSignature(raw, req.headers.get("x-hub-signature-256"))) {
    return new NextResponse("bad signature", { status: 401 });
  }
  const body = JSON.parse(raw);
  // نرد على ميتا فوراً (لازم خلال ثواني) ونكمل الشغل بالخلفية — السيرفر على Railway شغال باستمرار
  void handle(body).catch((e) => console.error("[meta] handler error", e));
  return NextResponse.json({ received: true });
}

async function handle(body: any) {
  if (process.env.META_AUTOMATION_ENABLED === "false") return;
  const platform: "facebook" | "instagram" | null =
    body.object === "page" ? "facebook" : body.object === "instagram" ? "instagram" : null;
  if (!platform) return;

  for (const entry of body.entry ?? []) {
    const ownId: string = String(entry.id); // ID الصفحة أو حساب إنستغرام
    for (const event of entry.messaging ?? []) await onMessage(event, ownId);
    for (const change of entry.changes ?? []) await onChange(change, ownId, platform);
  }
}

/* ---------- الرسائل (ماسنجر + دايركت إنستغرام) ---------- */
async function onMessage(event: any, ownId: string) {
  const msg = event.message;
  if (!msg || !msg.mid) return;

  if (msg.is_echo) {
    // رسالة طلعت من الصفحة. إذا ما كانت من البوت (يعني إنت رديت بنفسك) → نوقف البوت مع هذا الشخص فترة
    const appId = msg.app_id ? String(msg.app_id) : "";
    if (appId !== process.env.META_APP_ID && event.recipient?.id) pause(String(event.recipient.id), HUMAN_PAUSE_HOURS);
    return;
  }

  const psid = String(event.sender?.id ?? "");
  if (!psid || psid === ownId) return;
  if (!markProcessed(`msg:${msg.mid}`)) return;

  const text: string = msg.text ?? (msg.attachments?.length ? "[أرسل مرفق/صورة/صوت]" : "");
  if (!text) return;

  const history = getHistory(psid);
  saveMessage(psid, "user", text);
  if (isPaused(psid)) return; // إنت عم تحكي معه بنفسك

  await typingOn(psid);
  const out = await replyForMessage(text, history);
  if (!out?.reply) return;
  await sendMessage(psid, out.reply);
  saveMessage(psid, "assistant", out.reply);
  if (out.needs_human) {
    pause(psid, HUMAN_PAUSE_HOURS);
    console.warn(`[meta] محادثة تحتاج تدخل بشري: ${psid}`);
  }
}

/* ---------- التعليقات (فيسبوك feed + إنستغرام comments) ---------- */
async function onChange(change: any, ownId: string, platform: "facebook" | "instagram") {
  const v = change.value ?? {};
  let commentId: string, text: string, authorId: string, authorName: string | undefined, postText: string | undefined;

  if (platform === "facebook") {
    if (change.field !== "feed" || v.item !== "comment" || v.verb !== "add") return;
    commentId = v.comment_id;
    text = v.message ?? "";
    authorId = String(v.from?.id ?? "");
    authorName = v.from?.name;
    postText = v.post?.message;
  } else {
    if (change.field !== "comments") return;
    commentId = v.id;
    text = v.text ?? "";
    authorId = String(v.from?.id ?? "");
    authorName = v.from?.username;
  }

  if (!commentId || !text.trim()) return;
  if (authorId === ownId || authorId === process.env.META_PAGE_ID || authorId === process.env.META_IG_USER_ID) return; // تعليقاتنا نحن
  if (!markProcessed(`comment:${commentId}`)) return;

  const out = await replyForComment(text, authorName, postText);
  if (!out || out.skip) return;

  if (out.private_message) {
    await privateReplyToComment(commentId, out.private_message).catch((e) =>
      console.error("[meta] private reply failed", e.message)
    );
  }
  if (out.public_reply) {
    const send = platform === "facebook" ? replyToComment : replyToInstagramComment;
    await send(commentId, out.public_reply).catch((e) => console.error("[meta] public reply failed", e.message));
  }
}
