# مسار تطبيق شرف المستقل لنظام Android

هذا المجلد هو نقطة الانطلاق لبناء تطبيق Android مستقل عن TWA القديم، باستخدام Capacitor 7.

## هوية التطبيق
- الاسم الظاهر: شرف
- Application ID: `com.sharaf.platform`
- حزمة الويب: تُنسخ من ملفات جذر المستودع إلى `android/www` أثناء البناء.
- إصدار Capacitor: 7.4.3

## المتطلبات
- Node.js 20 أو أحدث
- Java JDK 17
- Android SDK: platform-tools وAndroid platform 35 وBuild Tools 35.0.0

## بناء نسخة Debug محلياً
من مجلد `android`:

```bash
npm install
npm run prepare:web
npx cap add android
npx cap sync android
npm run verify:web
cd android
./gradlew assembleDebug
```

ينتج ملف الاختبار عادة في:
`android/app/build/outputs/apk/debug/app-debug.apk`

## بناء CI على GitLab
ملف `.gitlab-ci.yml` في جذر المستودع يجهز Android SDK، ينسخ ملفات المنصة، ينشئ مشروع Android عبر Capacitor، ثم ينتج APK Debug كأثر بناء. يجب نقل المستودع إلى GitLab أو ربطه به قبل تشغيل هذا المسار.

## البيانات والنسخ الاحتياطي
تستخدم نسخة الويب الحالية IndexedDB باسم `DaftarAlAsaarDB` ومخزني `products` و`safetySnapshots`، كما تستخدم localStorage لإعدادات وسجلات أخرى. تحتفظ نسخة المنصة بواجهة نسخ احتياطي JSON واستعادة. يجب اختبار التصدير والاستعادة على Android فعلياً قبل الإصدار النهائي.

**تنبيه مهم:** لأن التطبيق الجديد يستخدم معرف الحزمة `com.sharaf.platform` ومصدر تخزين تطبيق مستقل، فلن تنتقل بيانات تثبيت TWA القديم تلقائياً. قبل إزالة التطبيق القديم، صدّر نسخة JSON من قسم «النسخ الاحتياطي ونقل البيانات»، ثم استعدها داخل التطبيق الجديد بعد تثبيته.

## التوقيع والإصدار النهائي
لا تضع ملف keystore أو كلمات مروره في المستودع. يُضاف التوقيع لاحقاً عبر متغيرات CI السرية بعد التحقق من المفتاح الجديد وحفظ نسخة احتياطية آمنة منه. يجب استخدام المفتاح نفسه لكل تحديث لاحق؛ تغيير المفتاح يمنع التحديث المعتاد فوق النسخة المثبتة.

## ما لم يُنجز بعد
هذا المسار هو إعداد مصدر وبناء أولي، وليس APK نهائياً. لم يُثبت بعد نجاح البناء في GitLab، ولم يُختبر APK على هاتف Android، ولم يُجهز توزيع التحديثات عبر Cloudflare R2/Worker.


ملاحظة البناء: يُنشئ prepare:icons موارد الأيقونات التقليدية والتكيفية (Adaptive Icon) قبل assembleDebug.
