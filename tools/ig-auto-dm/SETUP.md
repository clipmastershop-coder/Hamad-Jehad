# تشغيل أداة الرد التلقائي على إنستجرام (sysy-ig-auto-dm)

المصدر: https://github.com/ahmed-sysy/sysy-ig-auto-dm (commit `68019d6`، رخصة MIT)
الدليل: https://www.prceg.com/2026/11/instagram-auto-dm.html

الأداة **مستقلة عن موقع Next.js** — هي Cloudflare Worker منفصل، بيشتغل كل 5 دقايق،
يقرأ تعليقات آخر 3 ريلز، ولو التعليق فيه كلمة من جدول Google Sheet يبعت للشخص
رسالة خاصة + رد عام تحت التعليق.

## اللي محتاجه
- حساب إنستجرام Professional مربوط بصفحة فيسبوك داخل Business Portfolio.
- تطبيق Meta (use case: Manage messaging & content on Instagram) وتوكن دائم من
  System User بالصلاحيات: `instagram_business_basic`, `instagram_business_manage_comments`, `instagram_business_manage_messages`.
- حساب Cloudflare (مجاني) + Google Sheet منشور CSV (استورد `ig_rules_template.csv`).

## النشر بالـ CLI (من داخل هذا المجلد)
```bash
cd tools/ig-auto-dm
npx wrangler login
npx wrangler kv namespace create ig_auto_dm_state   # انسخ الـ id في wrangler.jsonc مكان REPLACE_WITH_YOUR_KV_NAMESPACE_ID
# عدّل IG_USER_ID و OWN_USERNAME و SHEET_CSV_URL في wrangler.jsonc
npx wrangler secret put IG_ACCESS_TOKEN
npx wrangler secret put ADMIN_SECRET
npx wrangler deploy
```
(أو انسخ `worker.js` في محرر Cloudflare من المتصفح زي ما الدليل شارح.)

## الاختبار — بالترتيب
1. `https://sysy-ig-auto-dm.<subdomain>.workers.dev/status?secret=ADMIN_SECRET` — لازم `"ok": true`.
2. `/run?dry=1&secret=...` — تجربة بدون إرسال، بيعرض التعليقات اللي هيرد عليها.
3. `/run?max=1&secret=...` — يبعت رسالة واحدة حقيقية.

⚠️ الـ Cron (`*/5 * * * *`) مفعّل في `wrangler.jsonc`، يعني بعد `deploy` هيبدأ يبعت
رسائل حقيقية لوحده خلال 5 دقايق. لو عايز تجرب الأول، شيل الـ cron من الملف قبل أول نشر
ورجّعه بعد ما الـ dry run يطلع سليم.
