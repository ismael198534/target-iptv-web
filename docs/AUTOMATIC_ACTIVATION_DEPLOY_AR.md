# نشر التفعيل التلقائي بعد الدفع

هذا الدليل يخص Target IPTV Player/Web `2.3.1` ومفتاح التوقيع ذي المعرف `web-2026-02`، ويحوّل دفع Stripe إلى ترخيص موقّع مرتبط بالجهاز، من دون نسخ رمز يدوي بعد الدفع.

## 1. جهّز Vercel قبل النشر

اضبط المتغيرات التالية في Project Settings → Environment Variables:

| المتغير | القيمة |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://target-iptv-web.vercel.app` |
| `NEXT_PUBLIC_APP_DOWNLOAD_URL` | رابط تنزيل التطبيق أو `/contact` مؤقتًا |
| `STRIPE_SECRET_KEY` | مفتاح Stripe السري للبيئة المستخدمة |
| `STRIPE_WEBHOOK_SECRET` | سر Webhook الخاص بهذه البيئة |
| `TARGET_ONLINE_LICENSE_PRIVATE_KEY_BASE64` | ناتج Base64 من حزمة المفتاح المنفصلة |

لا تستخدم بادئة `NEXT_PUBLIC_` مع أي مفتاح سري. اضبط مفتاح التوقيع قبل فتح الدفع؛ مسار Checkout يرفض بدء دفعة إذا لم يكن التوقيع جاهزًا.

## 2. حدّث Stripe Webhook

اجعل عنوان Endpoint:

`https://target-iptv-web.vercel.app/api/webhook`

واشترك في الحدثين:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`

سر Webhook في Test mode يختلف عن Live mode، لذلك حدّث `STRIPE_WEBHOOK_SECRET` عند الانتقال إلى الإنتاج.

## 3. انشر الموقع

من جذر مشروع الويب:

```bash
npm ci
npm run lint
npm run build
npx vercel --prod
```

أضف Rate Limit في Vercel Firewall لمساري `/api/license/claim` و`/api/checkout` قبل استخدام مفاتيح Stripe الحية. ابدأ بحد محافظ لكل IP، ثم راقب الطلبات لأن التطبيق يفحص مسار الترخيص عدة مرات عند الرجوع من الدفع.

## 4. ابنِ نسخة التطبيق المباشرة

الرابطان الرسميان مضبوطان افتراضيًا داخل السكربت:

```bash
./scripts/build_direct_release.sh macos
```

ولنطاق مختلف:

```bash
TARGET_PURCHASE_URL="https://example.com/checkout" \
TARGET_LICENSE_API_URL="https://example.com/api/license/claim" \
  ./scripts/build_direct_release.sh macos
```

يجب أن يكون الرابطان HTTPS في Release. نسخ App Store/Google Play تواصل استخدام مشتريات المتجر ولا تعرض الدفع الخارجي.

## 5. اختبر قبل Live mode

1. انشر بمفاتيح Stripe التجريبية وWebhook التجريبي.
2. شغّل نسخة Direct على جهاز اختبار وافتح App License.
3. اختر السنة أو مدى الحياة وأكمل الدفع ببطاقة اختبار Stripe الرسمية.
4. ارجع إلى التطبيق؛ سيبحث عن الدفعة ويثبت الترخيص الموقّع تلقائيًا. يمكن الضغط على «التحقق من التفعيل بعد الدفع» إذا تأخر تأكيد Stripe.
5. تأكد أن الخطة والتاريخ صحيحان وأن إعادة تشغيل التطبيق تبقي الترخيص فعالًا.
6. اختبر Refund لدفعة تجريبية، ثم افحص التفعيل مجددًا وتأكد أن الترخيص المسترد لا يبقى فعالًا.
7. بعد نجاح الاختبار، بدّل مفاتيح Stripe وWebhook إلى Live وأعد النشر.

## النتيجة للمستخدم

بعد انتهاء التجربة المجانية تظهر له خطتا 5€ سنويًا و15€ مدى الحياة. يختار الخطة، يدفع في Stripe، ويرجع إلى التطبيق ليجد التفعيل مطبقًا تلقائيًا على Device Key نفسه. أداة الإدارة اليدوية تبقى احتياطية ولا تشارك مفتاح الويب الخاص.
