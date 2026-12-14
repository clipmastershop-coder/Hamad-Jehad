# أتمتة فيسبوك + إنستغرام (رد ذكي على التعليقات والرسائل)

## شو بتعمل
- **تعليق على منشور أو إعلان** (فيسبوك أو إنستغرام): رد علني قصير تحت التعليق + رسالة خاصة فيها التفاصيل والرابط.
- **رسالة ماسنجر أو دايركت إنستغرام**: رد طبيعي بنفس لغة ولهجة الشخص، ويتذكر آخر الرسائل معه.
- الردود مبنية على المنتجات والدورات والاستشارات الموجودة في لوحة التحكم، ولما تعدّل سعر أو منتج بيتحدّث البوت تلقائياً.
- **لما ترد إنت بنفسك** على شخص من ماسنجر أو إنستغرام، البوت بيسكت معه 12 ساعة (`META_HUMAN_PAUSE_HOURS`).
- الشكاوى ومشاكل الدفع وطلبات «بدي أحكي مع إنسان»: البوت بيعتذر، وبيقول إن الفريق رح يتابع، وبيسكت مع الشخص.
- السبام والمنشن الفاضي بيتجاهلهم.
- لإيقاف كل شي فوراً: `META_AUTOMATION_ENABLED=false`.

> ⚠️ ميتا ما بتسمح بالأتمتة على **الحساب الشخصي**، حتى لو كان بالوضع الاحترافي. الأتمتة بتشتغل على **صفحة فيسبوك** وعلى **حساب إنستغرام احترافي** مربوط بالصفحة.

---

## الإعداد (مرة وحدة)

### 1. اربط إنستغرام بالصفحة
إنستغرام ← الإعدادات ← نوع الحساب: **احترافي (Business أو Creator)**. بعدين من إعدادات صفحة فيسبوك ← **الحسابات المرتبطة** ← إنستغرام ← اربطه.
وبإنستغرام: الإعدادات ← الرسائل ← **أدوات مرتبطة ← السماح بالوصول للرسائل** ← فعّلها.

### 2. اعمل تطبيق على Meta for Developers
1. [developers.facebook.com/apps](https://developers.facebook.com/apps) ← **Create App** ← النوع **Business**.
2. من **App settings ← Basic** خذ **App ID** و**App Secret**.
3. أضف المنتجات: **Messenger** و**Instagram** (Instagram API with Facebook Login) و**Webhooks**.

### 3. توكن الصفحة الدائم
1. من [Graph API Explorer](https://developers.facebook.com/tools/explorer) اختار تطبيقك، واطلب الصلاحيات:
   `pages_show_list, pages_read_engagement, pages_manage_metadata, pages_messaging, pages_read_user_content, pages_manage_engagement, instagram_basic, instagram_manage_comments, instagram_manage_messages, business_management`
2. Generate Access Token، وبعدين حوّله لتوكن طويل المدة من [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken) ← Extend.
3. بالتوكن الطويل نفّذ `GET /me/accounts`، وانسخ `access_token` الخاص بصفحة Clip Master، هاد توكن الصفحة وما بينتهي. وخذ كمان `id` الصفحة.
4. نفّذ `GET /{page-id}?fields=instagram_business_account`، والرقم اللي بيطلع هو `META_IG_USER_ID`.

### 4. مفتاح Claude
من [platform.claude.com](https://platform.claude.com) ← API Keys، اعمل مفتاح جديد وحطه بـ `ANTHROPIC_API_KEY`.

### 5. حط المتغيرات على Railway
Service ← **Variables**:
```
ANTHROPIC_API_KEY=...
META_APP_ID=...
META_APP_SECRET=...
META_VERIFY_TOKEN=أي كلمة عشوائية طويلة تختارها
META_PAGE_ID=...
META_IG_USER_ID=...
META_PAGE_ACCESS_TOKEN=...
META_BUSINESS_NOTES=مثلاً: الرد على الاستشارات خلال 24 ساعة، خصم 20% هالأسبوع بكود X ...
```

### 6. سجّل الـ Webhook
بالتطبيق ← **Webhooks**:
- **Page**: Callback URL = `https://موقعك/api/meta/webhook`، Verify Token = نفس `META_VERIFY_TOKEN`، واشترك بـ `feed` و`messages` و`message_echoes`.
- **Instagram**: نفس الرابط والتوكن، واشترك بـ `comments` و`messages` و`message_echoes`.

بعدين اربط الصفحة بالتطبيق (مرة وحدة):
```
POST /{page-id}/subscribed_apps?subscribed_fields=feed,messages,message_echoes&access_token={توكن الصفحة}
```

### 7. التفعيل للعموم
طول ما التطبيق بوضع **Development**، البوت بيرد بس على الناس اللي إلهم دور بالتطبيق (إنت والمختبرين). للرد على كل الناس:
- **App Review**: اطلب `pages_messaging` و`pages_manage_engagement` و`instagram_manage_comments` و`instagram_manage_messages` و`pages_read_user_content` (مع فيديو قصير بيورجي البوت شغال).
- **Business Verification** للبزنس.
- بعد الموافقة حوّل التطبيق لـ **Live**.

---

## ملاحظات
- الرسالة الخاصة على التعليق مسموحة **مرة وحدة لكل تعليق** وخلال 7 أيام، وهاد قانون ميتا.
- رسائل الماسنجر والدايركت بيرد عليها البوت بس خلال **24 ساعة** من آخر رسالة من الشخص.
- النموذج المستخدم: `claude-opus-5-5` بجهد منخفض (سريع ورخيص). بتقدر تغيّره بـ `META_AI_MODEL`.
- الكود: `app/api/meta/webhook/route.ts` و`lib/meta/` (`graph.ts` و`ai.ts` و`store.ts`).
