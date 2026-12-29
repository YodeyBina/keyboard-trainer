#!/usr/bin/env node
/**
 * בונה מתוך shortcuts.js:
 *   - דף מדריך סטטי לכל תוכנה (excel.html וכו'), עם כל הקיצורים כ-HTML רגיל
 *   - sitemap.xml ו-404.html
 *   - רשימת המדריכים בדף הבית (בין הסימונים guides:start ו-guides:end)
 *
 * הרצה:  node build.js
 * לכתובת אחרת (למשל דומיין משלכם):  SITE_URL=https://example.com/ node build.js
 *
 * ה-lastmod ב-sitemap משתנה רק כשתוכן הדף באמת השתנה (seo-lastmod.json).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

global.window = {};
require('./shortcuts.js');
const { SHORTCUTS, GUIDES, keyLabel } = window;

const BASE = (process.env.SITE_URL || 'https://yodeybina.github.io/keyboard-trainer/').replace(/\/?$/, '/');
const SITE = 'מאמן קיצורי המקלדת';
const OG_IMAGE = BASE + 'og-image.png';
const ROOT = __dirname;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
const write = (file, content) => {
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), content);
};

const forGuide = (g) => SHORTCUTS.filter((s) => s.group === g.group);

/* ===== גרסת קבצים: ?v=hash בכתובות ה-CSS וה-JS ===== */

const ASSETS = ['fonts.css', 'style.css', 'shortcuts.js', 'app.js'];
const VERSION = hash(ASSETS.map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n')).slice(0, 8);
const v = (file) => `${file}?v=${VERSION}`;

/** מחליף כתובות של קבצי CSS/JS ב-HTML לכתובות עם גרסה */
const versioned = (html) => ASSETS.reduce((out, f) => out.replace(
  new RegExp(`((?:href|src)=")(${f.replace('.', '\\.')})(?:\\?v=[0-9a-f]+)?(")`, 'g'), `$1${f}?v=${VERSION}$3`), html);

/* ===== חלקים משותפים ===== */

/** מחיל את ערכת הנושא שנבחרה, לפני הציור, כדי למנוע הבהוב */
const THEME_SCRIPT = `<script>try{var t=JSON.parse(localStorage.getItem('kbd-trainer:v1')).theme;if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}</script>`;

const FAVICON = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='2' y='4' width='28' height='26' rx='7' fill='%232b3480'/%3E%3Crect x='5' y='5' width='22' height='20' rx='5' fill='%23ffb627'/%3E%3Cpath d='M12 10v11M20 10l-7 6 7 5' stroke='%231b2150' stroke-width='3' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E">`;

function keysHtml(steps) {
  return steps.map((codes, i) => {
    const keys = codes.map((c) => `<kbd>${esc(keyLabel(c))}</kbd>`).join('<span class="plus">+</span>');
    return (i ? '<span class="then">ואז</span>' : '') + `<span class="combo" dir="ltr">${keys}</span>`;
  }).join('');
}

function row(s) {
  const tag = s.osBlocked ? ' <span class="tag" title="את הקיצור הזה תופסים Windows או הדפדפן, ולכן מתרגלים אותו במקלדת שעל המסך">נתפס על ידי המערכת</span>' : '';
  return `        <tr>
          <th scope="row">${esc(s.name)}${tag}</th>
          <td class="keys"><span class="steps">${keysHtml(s.steps)}</span></td>
          <td class="what">${esc(s.description)}</td>
        </tr>`;
}

/* ===== דף מדריך ===== */

function guidePage(g, others) {
  const list = forGuide(g);
  const url = `${BASE}${g.slug}.html`;
  /* גוגל חותכת כותרות ארוכות, לכן "רשימה ותרגול" נוסף רק כשיש מקום */
  const long = `${g.title}: רשימה ותרגול | ${SITE}`;
  const title = long.length <= 60 ? long : `${g.title} | ${SITE}`;
  const description = `${list.length} קיצורי מקלדת: ${g.topics}. עם הסבר לכל קיצור ותרגול אינטראקטיבי בעברית.`;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE, item: BASE },
      { '@type': 'ListItem', position: 2, name: g.title, item: url }
    ]
  };

  return `<!doctype html>
<html lang="he" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#222a66">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="he_IL">
  <meta property="og:site_name" content="${SITE}">
  <meta property="og:title" content="${esc(g.title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${OG_IMAGE}">
  <meta name="twitter:card" content="summary_large_image">
  ${FAVICON}
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="apple-touch-icon" href="icon-192.png">
  ${THEME_SCRIPT}
  <link rel="stylesheet" href="${v('fonts.css')}">
  <link rel="stylesheet" href="${v('style.css')}">
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
  <header class="guide-top">
    <a class="brand" href="./">
      <span class="brand-keys" aria-hidden="true" dir="ltr"><kbd>K</kbd><kbd>ל</kbd></span>
      <span class="brand-name">${SITE}</span>
    </a>
    <a class="btn btn-primary" href="./?app=${g.slug}">לתרגול של ${esc(g.label)}</a>
  </header>

  <main class="guide">
    <nav class="crumbs" aria-label="מיקום באתר">
      <a href="./">דף הבית</a><span aria-hidden="true">‹</span><span>${esc(g.label)}</span>
    </nav>

    <h1>${esc(g.title)}</h1>
    <p class="lead">${esc(g.intro)}</p>
    <p class="count">${list.length} קיצורים ברשימה</p>

    <div class="guide-table">
      <table>
        <thead>
          <tr><th scope="col">פעולה</th><th scope="col">קיצור</th><th scope="col">מה זה עושה</th></tr>
        </thead>
        <tbody>
${list.map(row).join('\n')}
        </tbody>
      </table>
    </div>

    <section class="cta">
      <h2>רוצים לזכור את זה באמת?</h2>
      <p>קריאה לא מספיקה. בתרגול לוחצים את הקיצור במקלדת ומקבלים תשובה מיד, והאתר זוכר מה כבר הצלחתם.</p>
      <a class="btn btn-primary" href="./?app=${g.slug}">להתחיל לתרגל</a>
    </section>

    <section class="more">
      <h2>מדריכים נוספים</h2>
      <ul class="guide-links">
${others.map((o) => `        <li><a href="${o.slug}.html"><strong>${esc(o.label)}</strong><span>${forGuide(o).length} קיצורים</span></a></li>`).join('\n')}
      </ul>
    </section>
  </main>

  <footer>
    <p>הזיהוי באתר נעשה לפי מיקום המקש, ולכן הוא עובד גם כשהמקלדת בעברית.</p>
  </footer>
</body>
</html>
`;
}

/* ===== דף הבית: רשימת מדריכים ===== */

function homeGuides() {
  return GUIDES.map((g) => `        <li><a href="${g.slug}.html"><strong>${esc(g.label)}</strong><span>${forGuide(g).length} קיצורים</span></a></li>`).join('\n');
}

function injectHome() {
  const file = path.join(ROOT, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const re = /<!-- guides:start -->[\s\S]*?<!-- guides:end -->/;
  if (!re.test(html)) throw new Error('חסרים הסימונים guides:start / guides:end ב-index.html');
  const next = versioned(html.replace(re, () => `<!-- guides:start -->\n${homeGuides()}\n<!-- guides:end -->`));
  if (next !== html) fs.writeFileSync(file, next);
  return next;
}

/* ===== 404 ===== */

function notFound() {
  return `<!doctype html>
<html lang="he" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>הדף לא נמצא | ${SITE}</title>
  <meta name="robots" content="noindex">
  <link rel="stylesheet" href="${BASE}fonts.css">
  <link rel="stylesheet" href="${BASE}style.css">
</head>
<body>
  <main class="empty" style="min-height:70vh;align-content:center">
    <h1>הדף הזה לא נמצא</h1>
    <p>ייתכן שהכתובת השתנתה. אפשר להמשיך לתרגל מהדף הראשי.</p>
    <a class="btn btn-primary" href="${BASE}">למאמן קיצורי המקלדת</a>
  </main>
</body>
</html>
`;
}

/* ===== sitemap עם lastmod אמיתי ===== */

function sitemap(pages) {
  const storeFile = path.join(ROOT, 'seo-lastmod.json');
  let store = {};
  try { store = JSON.parse(fs.readFileSync(storeFile, 'utf8')); } catch { /* הרצה ראשונה */ }
  const today = new Date().toISOString().slice(0, 10);

  const out = {};
  const urls = pages.map(({ loc, content }) => {
    const h = hash(content);
    out[loc] = store[loc] && store[loc].hash === h ? store[loc] : { hash: h, date: today };
    return `  <url>\n    <loc>${BASE}${loc}</loc>\n    <lastmod>${out[loc].date}</lastmod>\n  </url>`;
  });
  fs.writeFileSync(storeFile, JSON.stringify(out, null, 2) + '\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

/* ===== הרצה ===== */

const home = injectHome();
const pages = [{ loc: '', content: home + SHORTCUTS.length }];

GUIDES.forEach((g) => {
  const html = guidePage(g, GUIDES.filter((o) => o !== g));
  write(`${g.slug}.html`, html);
  pages.push({ loc: `${g.slug}.html`, content: html });
});

write('404.html', notFound());
write('sitemap.xml', sitemap(pages));
console.log(`נבנו ${GUIDES.length} מדריכים, sitemap.xml ו-404.html (${BASE})`);

/* הגנה מטעות נתונים: צעד שמסתיים במקש עזר (למשל Ctrl+Shift כשהתכוונו ל-Ctrl+S) */
{
  const g = { window: {} };
  require('vm').runInNewContext(require('fs').readFileSync(__dirname + '/shortcuts.js', 'utf8'), g);
  const bad = g.window.SHORTCUTS.filter((s) => s.id !== 'win-language' &&
    s.steps.some((step) => /^(Control|Shift|Alt|Meta)/.test(step[step.length - 1])));
  if (bad.length) throw new Error('צירוף שמסתיים במקש עזר: ' + bad.map((s) => s.id).join(', '));
}
