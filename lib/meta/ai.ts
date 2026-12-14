// توليد الردود بالذكاء الاصطناعي (Claude) اعتماداً على منتجات ودورات واستشارات الموقع الحقيقية
import Anthropic from "@anthropic-ai/sdk";
import { getAllPublishedProducts } from "@/lib/data/products";
import { getPublishedConsultingServices } from "@/lib/data/consulting";
import { getDb } from "@/lib/db";

const client = new Anthropic(); // يقرأ ANTHROPIC_API_KEY من متغيرات البيئة
const MODEL = process.env.META_AI_MODEL || "claude-opus-5-5";

function price(cents: number | null, currency: string) {
  return cents == null ? "السعر غير محدد" : `${(cents / 100).toFixed(2)} ${currency.toUpperCase()}`;
}

/** ملخص نصي لكل ما يبيعه الموقع، يُبنى من قاعدة البيانات — أي تعديل من لوحة التحكم ينعكس تلقائياً */
async function businessContext(): Promise<string> {
  const site = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  const products = await getAllPublishedProducts();
  const courses = getDb()
    .prepare("select slug, title, description, price_cents, currency, external_url from courses where published = 1 order by sort_order")
    .all() as { slug: string; title: string; description: string; price_cents: number | null; currency: string; external_url: string | null }[];
  const consulting = await getPublishedConsultingServices();

  const lines: string[] = ["## المنتجات"];
  for (const p of products) {
    lines.push(
      `- ${p.title.ar} | ${price(p.price_cents, p.currency)} | ${p.external_url || `${site}/ar/products/${p.slug}`}\n  ${p.description.ar}`
    );
  }
  lines.push("## الدورات");
  for (const c of courses) {
    const t = JSON.parse(c.title), d = JSON.parse(c.description);
    lines.push(`- ${t.ar} | ${price(c.price_cents, c.currency)} | ${c.external_url || `${site}/ar/courses/${c.slug}`}\n  ${d.ar}`);
  }
  lines.push(`## الاستشارات (الحجز: ${site}/ar/consulting)`);
  for (const s of consulting) lines.push(`- ${s.title.ar}: ${s.description.ar}`);
  if (process.env.META_BUSINESS_NOTES) lines.push("## ملاحظات إضافية من صاحب الصفحة", process.env.META_BUSINESS_NOTES);
  return lines.join("\n");
}

const RULES = `أنت مسؤول خدمة العملاء لحسابات ClipMaster على فيسبوك وإنستغرام:منتجات رقمية ودورات واستشارات لأصحاب صالونات الحلاقة والحلاقين.
- رد بنفس لغة ولهجة الشخص (عربي/سويدي/إنجليزي). أسلوب ودود وقصير وطبيعي مثل إنسان، بدون مقدمات طويلة، إيموجي واحد كحد أقصى.
- استخدم فقط المعلومات الموجودة في "معلومات النشاط". لا تخترع أسعار أو خصومات أو مواعيد أو وعود. إذا ما عندك الجواب، قل إن الفريق رح يرد قريباً.
- لما يناسب، أعطِ الرابط المناسب من القائمة لينتقل الشخص للشراء أو الحجز.
- إذا الشخص زعلان أو عنده شكوى أو مشكلة بطلب/دفع، أو طلب يحكي مع إنسان: اعتذر باختصار، قل إن الفريق رح يتابع معه، واجعل needs_human = true.
- لا تطلب أبداً بيانات دفع أو كلمات سر.`;

export type CommentReply = { skip: boolean; public_reply: string; private_message: string; needs_human: boolean };
export type MessageReply = { reply: string; needs_human: boolean };

const commentSchema = {
  type: "object",
  properties: {
    skip: { type: "boolean", description: "true للسبام أو الإساءة أو تعليق لا يحتاج رد (مثل منشن صديق فقط)" },
    public_reply: { type: "string", description: "رد علني قصير تحت التعليق (جملة أو جملتين)، يذكر أننا أرسلنا التفاصيل بالخاص إذا في رسالة خاصة" },
    private_message: { type: "string", description: "رسالة ماسنجر خاصة فيها الجواب الكامل والرابط المناسب. فارغة إذا ما في داعي" },
    needs_human: { type: "boolean" },
  },
  required: ["skip", "public_reply", "private_message", "needs_human"],
  additionalProperties: false,
} as const;

const messageSchema = {
  type: "object",
  properties: {
    reply: { type: "string", description: "الرد على رسالة الماسنجر" },
    needs_human: { type: "boolean" },
  },
  required: ["reply", "needs_human"],
  additionalProperties: false,
} as const;

async function ask<T>(userContent: string, schema: Record<string, unknown>, history: Anthropic.Beta.BetaMessageParam[] = []): Promise<T | null> {
  const context = await businessContext();
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema } },
    system: [{ type: "text", text: `${RULES}\n\n# معلومات النشاط\n${context}`, cache_control: { type: "ephemeral" } }],
    messages: [...history, { role: "user", content: userContent }],
  });
  if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") {
    console.error("[meta-ai] no usable reply:", response.stop_reason);
    return null;
  }
  const text = response.content.find((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text");
  return text ? (JSON.parse(text.text) as T) : null;
}

export function replyForComment(comment: string, authorName: string | undefined, postText: string | undefined) {
  const content = `تعليق جديد على ${postText ? `منشور/إعلان نصه: «${postText.slice(0, 600)}»` : "منشور للصفحة"}.\nصاحب التعليق: ${authorName || "غير معروف"}\nالتعليق: «${comment}»`;
  return ask<CommentReply>(content, commentSchema);
}

export function replyForMessage(text: string, history: { role: "user" | "assistant"; text: string }[]) {
  const past: Anthropic.Beta.BetaMessageParam[] = history.map((m) => ({ role: m.role, content: m.text }));
  // المحادثة لازم تبدأ برسالة من المستخدم
  while (past.length && past[0].role !== "user") past.shift();
  return ask<MessageReply>(text, messageSchema, past);
}
