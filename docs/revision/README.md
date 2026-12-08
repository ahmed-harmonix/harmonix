# Harmonix — مراجعة المواد

## النشر على GitHub Pages
1. فك ضغط الملف ده جوه الريبو (أو الفرع) اللي بيتنشر.
2. المسار المقصود: `https://ahmed-harmonix.github.io/harmonix/revision/`
   يعني محتويات المجلد (index.html + assets/ + sw.js + manifest.webmanifest + .nojekyll) تتحط جوه مجلد `revision/` في الريبو.
3. متغيرش أي حاجة: كل الروابط نسبية (`./assets/...`) والتنقل بالـ hash (`#/s/...`) فمفيش أي إعداد سيرفر.
4. ارفع الملفات زي ما هي. لو رفعتها من غير ملف `.nojekyll`، GitHub Pages بيعمل skip للملفات اللي بتبدأ بـ `_` (مش موجودة هنا، بس سيب الملف).
5. أول زيارة بتحمّل الموقع كامل؛ بعد كده الـ service worker (`sw.js`) بيخليه يفتح أوفلاين. لو عملت تحديث للمحتوى، غيّر اسم الكاش في `sw.js` (`harmonix-revision-v1`) عشان الأجهزة تسحب النسخة الجديدة.

## اللي جوه
- `index.html` — الصفحة الوحيدة (SPA).
- `assets/app.js` — التطبيق + كل البنك (٢٠٣٣ سؤال) داخل نفس الملف.
- `assets/app.css` — التصميم (هوية هارمونيكس: #191410، ذهبي #e2b04a، تيل #35e0b8).
- `assets/*.woff2` — خطوط Amiri وMarcellus محليّة (مفيش CDN).
- `sw.js` + `manifest.webmanifest` + أيقونة التطبيق.
