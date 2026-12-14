// استدعاءات Meta Graph API لصفحة الفيسبوك (رد على تعليق، رسالة خاصة، رسالة ماسنجر)
import crypto from "crypto";

const GRAPH = `${process.env.META_GRAPH_BASE_URL || "https://graph.facebook.com"}/${process.env.META_GRAPH_VERSION || "v21.0"}`;

function pageToken(): string {
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!token) throw new Error("META_PAGE_ACCESS_TOKEN غير مُعدّ");
  return token;
}

async function graphPost(path: string, body: Record<string, unknown>) {
  const res = await fetch(`${GRAPH}${path}?access_token=${encodeURIComponent(pageToken())}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Graph ${path} ${res.status}: ${JSON.stringify(data)}`);
  }
  return data;
}

/** رد علني تحت التعليق */
export function replyToComment(commentId: string, message: string) {
  return graphPost(`/${commentId}/comments`, { message });
}

/** رد علني تحت تعليق إنستغرام */
export function replyToInstagramComment(commentId: string, message: string) {
  return graphPost(`/${commentId}/replies`, { message });
}

/** رسالة خاصة (Private Reply) لصاحب التعليق — مسموحة مرة وحدة لكل تعليق خلال 7 أيام */
export function privateReplyToComment(commentId: string, text: string) {
  return graphPost(`/me/messages`, {
    recipient: { comment_id: commentId },
    message: { text },
  });
}

/** رسالة ماسنجر عادية لشخص راسل الصفحة (ضمن نافذة 24 ساعة) */
export function sendMessage(psid: string, text: string) {
  return graphPost(`/me/messages`, {
    recipient: { id: psid },
    messaging_type: "RESPONSE",
    message: { text },
  });
}

/** يظهر "جاري الكتابة..." للزبون أثناء تجهيز الرد */
export function typingOn(psid: string) {
  return graphPost(`/me/messages`, { recipient: { id: psid }, sender_action: "typing_on" }).catch(() => {});
}

/** التحقق من توقيع Meta (X-Hub-Signature-256) على جسم الطلب الخام */
export function isValidSignature(rawBody: string, header: string | null): boolean {
  const secret = process.env.META_APP_SECRET;
  if (!secret || !header?.startsWith("sha256=")) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const given = header.slice("sha256=".length);
  if (given.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(given, "hex"), Buffer.from(expected, "hex"));
}
