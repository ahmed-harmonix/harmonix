# Harmonix

موقع تعلّم الموسيقى بالعربي: 34 قسم للدراسة والتدريب والأدوات، وعدّاد امتحانات الفرقة الأولى.
Arabic music-learning site: study, practice and tools for a first-year music-education student.

## Live

https://ahmed-harmonix.github.io/harmonix/

It installs as an app: open the link on a phone and choose "Add to Home Screen" (آيفون: مشاركة ثم إضافة إلى الشاشة الرئيسية، أندرويد: القائمة ثم تثبيت التطبيق).

## Structure

- `src/` — the app (React + TypeScript). `src/main.tsx` mounts it.
- `src/ds.tsx` + `src/ds.css` — the page component kit the app is written against (cards, rows, choice buttons, sliders, copy button). It is a local implementation so the site builds without any private package.
- `public/` — `manifest.webmanifest`, `sw.js` (offline cache) and the AH icons.
- `docs/` — the built site that GitHub Pages serves. Do not edit by hand.

## Build

```bash
npm install
npm run build     # writes docs/
```

Then commit `docs/` and push. Pages serves the `main` branch, `/docs` folder.
