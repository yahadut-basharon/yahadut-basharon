// יוצר עמודים קבועים לגוגל: עמוד לכל כתבה (katava/<id>/), עמוד לכל גיליון (gilayon/<num>/),
// ארכיון (archive/), מפת אתר (sitemap.xml), robots.txt ודף 404.
// הנתונים: data.js + מה שנשמר מאזור הניהול ב-Supabase (בדיוק כמו שהאתר עצמו מחשב אותם).
// הרצה: node _build/seo.mjs   (מתוך תיקיית האתר). רץ גם אוטומטית כל יום ב-GitHub.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://yahadut-basharon.co.il';
const NAME = 'יהדות בשרון';
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// ---------- נתונים ----------
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(read('config.js'), ctx);
vm.runInContext(read('data.js'), ctx);
const P = ctx.window.PAPER;
const CFG = ctx.window.SITE_CONFIG || {};

async function cloud() {
  if (!CFG.supabaseUrl || !CFG.supabaseKey) return {};
  try {
    const r = await fetch(`${CFG.supabaseUrl}/rest/v1/site_content?select=key,value&key=like.data.*`, { headers: { apikey: CFG.supabaseKey } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return Object.fromEntries((await r.json()).map(x => [x.key, x.value]));
  } catch (e) { console.warn('לא הצלחתי לקרוא מהענן, ממשיכים עם data.js בלבד:', e.message); return {}; }
}
const parse = (v, d) => { try { const x = JSON.parse(v); return Array.isArray(x) ? x : d; } catch { return d; } };
const C = await cloud();
const list = (key, merge) => {
  const raw = C['data.' + key];
  if (!raw) return P[key] || [];
  return merge ? merge(parse(raw, P[key] || []), parse(C['data.' + key + '_deleted'] || '[]', [])) : parse(raw, P[key] || []);
};
const issues = list('issues', P.mergeIssues).filter(i => i && i.num != null).sort((a, b) => b.num - a.num);
const articles = list('articles', P.mergeArticles).filter(a => a && a.id && a.title);
const videos = list('videos', P.mergeVideos).filter(v => v && v.src).sort((a, b) => b.num - a.num);

// ---------- עזרים ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const abs = u => !u ? '' : /^https?:\/\//.test(u) ? u : /^data:/.test(u) ? '' : SITE + '/' + String(u).replace(/^\.?\//, '');
const iso = d => { const m = String(d || '').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…'; };
const slugNum = n => String(n);
const issueName = i => i.label ? `${i.label} ${NAME} – ${i.title}` : `גיליון ${i.num} – ${i.title}`;
const coverOf = i => i.cover || (i.folder ? `${i.folder}/cover.jpg` : '');
const exists = f => f && !/^https?:|^data:/.test(f) && fs.existsSync(path.join(ROOT, f));
const issueUrl = i => `${SITE}/gilayon/${slugNum(i.num)}/`;
const articleUrl = a => `${SITE}/katava/${encodeURIComponent(a.id)}/`;
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const ORG = {
  '@type': 'NewsMediaOrganization', '@id': SITE + '/#org', name: NAME, alternateName: 'עיתון יהדות בשרון', url: SITE + '/',
  logo: { '@type': 'ImageObject', url: SITE + '/assets/logo.png', width: 900, height: 249 },
  description: 'יהדות בשרון – העיתון השבועי של הציבור הדתי והחרדי בנתניה והשרון.',
  telephone: '+972-54-231-6935', areaServed: ['נתניה', 'השרון'], inLanguage: 'he'
};
const crumbs = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], n) => ({ '@type': 'ListItem', position: n + 1, name, item: url })) });

const CSS = `*{box-sizing:border-box}body{margin:0;font:17px/1.7 Heebo,system-ui,sans-serif;color:#231F20;background:#FBF7F2}
a{color:#B84A12}img{max-width:100%;height:auto}.top{background:#231F20;padding:14px 20px}.top a{display:inline-block}.top img{height:44px;width:auto;display:block}
.wrap{max-width:860px;margin:0 auto;padding:22px 20px 40px}.crumbs{font-size:15px;color:#6b6264;margin-bottom:14px}.crumbs a{color:inherit}
h1{font:900 clamp(28px,5vw,42px)/1.2 Rubik,Heebo,sans-serif;margin:6px 0 12px}h2{font:900 24px/1.3 Rubik,Heebo,sans-serif;margin:34px 0 12px}
.meta{display:flex;flex-wrap:wrap;gap:8px;font-size:15px;font-weight:700;margin-bottom:14px}.meta span{background:#fff;border:1.5px solid #eadfd4;border-radius:999px;padding:2px 12px}
.lead{font-size:19px}.fig{margin:20px 0;background:#fff;border:2px solid #eadfd4;border-radius:18px;padding:10px}.fig img{display:block;margin:0 auto;border-radius:10px}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0}.btn{display:inline-block;padding:12px 22px;border-radius:999px;font-weight:800;text-decoration:none;background:#F26722;color:#fff}
.btn--ink{background:#231F20}.btn--line{background:#fff;color:#231F20;border:2px solid #231F20}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px;list-style:none;padding:0;margin:0}.grid a{display:block;text-decoration:none;color:#231F20;font-weight:700;font-size:15px;line-height:1.35}
.grid img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px;border:1.5px solid #eadfd4;margin-bottom:6px;background:#fff}
.list{list-style:none;padding:0;margin:0;display:grid;gap:10px}.list a{display:block;background:#fff;border:1.5px solid #eadfd4;border-radius:14px;padding:12px 16px;text-decoration:none;color:#231F20}
.list b{display:block;font-size:17px}.list small{color:#6b6264;font-size:14px}.vids{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px}
.vids video{width:100%;aspect-ratio:9/16;background:#000;border-radius:12px}.foot{background:#231F20;color:#fff;padding:26px 20px;font-size:15px}.foot a{color:#fff}.foot .wrap{padding:0}`;

const GA = CFG.gaId ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(CFG.gaId)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${esc(CFG.gaId)}');</script>` : '';

function page({ url, title, desc, image, imageAlt, type = 'website', body, json, crumb }) {
  const img = image || SITE + '/assets/share.jpg';
  return `<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${esc(url)}">
<meta property="og:site_name" content="${NAME}">
<meta property="og:locale" content="he_IL">
<meta property="og:type" content="${type}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}">
${imageAlt ? `<meta property="og:image:alt" content="${esc(imageAlt)}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/app/apple-touch-icon.png">
<meta name="theme-color" content="#231F20">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;700;800&family=Rubik:wght@900&display=swap" rel="stylesheet">
<style>${CSS}</style>
${ld({ '@context': 'https://schema.org', '@graph': [ORG, ...(json || []), ...(crumb ? [crumbs(crumb)] : [])] })}
${GA}
</head>
<body>
<header class="top"><a href="/" aria-label="${NAME}, לעמוד הראשי"><img src="/assets/logo-white.png" alt="${NAME}" width="900" height="249"></a></header>
<main class="wrap">
${crumb ? `<nav class="crumbs" aria-label="מיקום באתר">${crumb.map(([n, u], k) => k === crumb.length - 1 ? `<span aria-current="page">${esc(n)}</span>` : `<a href="${esc(u.replace(SITE, '') || '/')}">${esc(n)}</a>`).join(' › ')}</nav>` : ''}
${body}
</main>
<footer class="foot"><div class="wrap"><p><b>${NAME}</b> – העיתון השבועי של הציבור הדתי והחרדי בנתניה והשרון. יוצא לאור כל יום חמישי ומחולק חינם, וכל גיליון זמין גם לקריאה דיגיטלית באתר.</p>
<p><a href="/">לעמוד הראשי</a> · <a href="/archive/">ארכיון הגיליונות והכתבות</a> · <a href="/#advertise">פרסום בעיתון</a> · <a href="tel:+972542316935">054-2316935</a></p></div></footer>
</body>
</html>
`;
}

const out = [];
const write = (rel, html) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); out.push(rel); };
// מנקים עמודים ישנים שנוצרו קודם (כתבה שהוסרה לא נשארת)
for (const d of ['katava', 'gilayon']) fs.rmSync(path.join(ROOT, d), { recursive: true, force: true });

const byIssue = num => articles.filter(a => String(a.issue) === String(num));
const issueOf = a => issues.find(i => String(i.num) === String(a.issue));
const artLink = a => `<li><a href="/katava/${encodeURIComponent(a.id)}/"><b>${esc(a.title)}</b><small>${esc(a.cat || '')}${a.issue ? ` · גיליון ${esc(a.issue)}` : ''}${a.page ? ` · עמוד ${esc(a.page)}` : ''}</small></a></li>`;
const issueCard = i => `<li><a href="/gilayon/${slugNum(i.num)}/">${exists(coverOf(i)) || /^https/.test(coverOf(i)) ? `<img src="/${esc(coverOf(i)).replace(/^\/?/, '')}" alt="שער ${esc(issueName(i))}" loading="lazy" width="440" height="587">` : ''}${esc(issueName(i))}<br><small>${esc(i.date || '')}</small></a></li>`;

// ---------- עמודי כתבות ----------
for (const a of articles) {
  const i = issueOf(a);
  const url = articleUrl(a);
  const imgRel = a.clip || a.img;
  const img = abs(imgRel);
  const date = iso(a.date || (i && i.date));
  const others = articles.filter(x => x.id !== a.id && String(x.issue) === String(a.issue)).slice(0, 8);
  const desc = cut(a.teaser || a.title, 158);
  const body = `<article>
<div class="meta">${a.cat ? `<span>${esc(a.cat)}</span>` : ''}${a.issue ? `<span>גיליון ${esc(a.issue)}${i && i.title ? ` · ${esc(i.title)}` : ''}</span>` : ''}${a.page ? `<span>עמוד ${esc(a.page)}</span>` : ''}${a.date ? `<span><time datetime="${date}">${esc(a.date)}</time></span>` : ''}</div>
<h1>${esc(a.title)}</h1>
${a.teaser ? `<p class="lead">${esc(a.teaser)}</p>` : ''}
${img ? `<figure class="fig"><a href="${esc(img)}"><img src="${esc(img)}" alt="${esc(a.title)} – הכתבה כפי שהתפרסמה בעיתון ${NAME}${a.issue ? `, גיליון ${esc(a.issue)}` : ''}"></a><figcaption class="crumbs">לחצו על התמונה כדי לקרוא את הכתבה בגודל מלא.</figcaption></figure>` : ''}
<div class="btns">${a.issue ? `<a class="btn" href="/#gilayon-${esc(a.issue)}${a.page ? '-' + esc(a.page) : ''}">לדפדוף בגיליון ${esc(a.issue)}${a.page ? ` בעמוד ${esc(a.page)}` : ''}</a>` : ''}<a class="btn btn--ink" href="/#katava-${encodeURIComponent(a.id)}">לקריאה באתר</a><a class="btn btn--line" href="/#articles">לכל הכתבות</a></div>
</article>
${others.length ? `<h2>עוד מגיליון ${esc(a.issue)}</h2><ul class="list">${others.map(artLink).join('')}</ul>` : ''}
${i ? `<p><a href="/gilayon/${slugNum(i.num)}/">לעמוד של ${esc(issueName(i))}</a></p>` : ''}`;
  write(`katava/${a.id}/index.html`, page({
    url, title: `${a.title} | ${NAME}`, desc, image: img, imageAlt: a.title, type: 'article', body,
    json: [{ '@type': 'NewsArticle', headline: cut(a.title, 110), description: desc, image: img ? [img] : undefined,
      datePublished: date || undefined, dateModified: date || undefined, articleSection: a.cat || undefined, inLanguage: 'he',
      mainEntityOfPage: url, url, author: { '@id': SITE + '/#org' }, publisher: { '@id': SITE + '/#org' },
      isPartOf: i ? { '@type': 'PublicationIssue', issueNumber: String(i.num), url: issueUrl(i) } : undefined }],
    crumb: [[NAME, SITE + '/'], ['ארכיון', SITE + '/archive/'], ...(i ? [[issueName(i), issueUrl(i)]] : []), [a.title, url]]
  }));
}

// ---------- עמודי גיליונות ----------
issues.forEach((i, k) => {
  const url = issueUrl(i);
  const cover = coverOf(i);
  const img = exists(cover) || /^https/.test(cover) ? abs(cover) : '';
  const date = iso(i.date);
  const arts = byIssue(i.num);
  const newer = issues[k - 1], older = issues[k + 1];
  const desc = cut(`${NAME} ${issueName(i)}${i.date ? `, ${i.date}` : ''}. הגיליון השבועי של העיתון הדתי והחרדי של נתניה והשרון, לדפדוף ולהורדה בחינם${arts.length ? `: ${arts.slice(0, 3).map(a => a.title).join(' · ')}` : '.'}`, 158);
  const body = `<h1>${esc(NAME)} ${esc(issueName(i))}</h1>
<div class="meta">${i.date ? `<span><time datetime="${date}">${esc(i.date)}</time></span>` : ''}${i.pages ? `<span>${esc(i.pages)} עמודים</span>` : ''}<span>מחולק חינם</span></div>
<p class="lead">${i.label ? esc(i.label) : 'הגיליון השבועי'} של ${NAME}${i.title ? `, ${esc(i.title)}` : ''}. אפשר לדפדף בו באתר, עמוד אחרי עמוד, או להוריד אותו כקובץ.</p>
${img ? `<figure class="fig" style="max-width:440px"><img src="${esc(img)}" alt="שער ${esc(NAME)} ${esc(issueName(i))}" width="440" height="587"></figure>` : ''}
<div class="btns"><a class="btn" href="/#gilayon-${esc(i.num)}">לדפדוף בגיליון</a>${i.pdf && (exists(i.pdf) || /^https/.test(i.pdf)) ? `<a class="btn btn--ink" href="${esc(abs(i.pdf))}">להורדת הגיליון (PDF)</a>` : ''}<a class="btn btn--line" href="/archive/">לכל הגיליונות</a></div>
${arts.length ? `<h2>כתבות מהגיליון</h2><ul class="list">${arts.map(artLink).join('')}</ul>` : ''}
<p>${newer ? `<a href="/gilayon/${slugNum(newer.num)}/">← ${esc(issueName(newer))}</a>` : ''}${newer && older ? ' · ' : ''}${older ? `<a href="/gilayon/${slugNum(older.num)}/">${esc(issueName(older))} →</a>` : ''}</p>`;
  write(`gilayon/${slugNum(i.num)}/index.html`, page({
    url, title: `${issueName(i)} | ${NAME}`, desc, image: img, imageAlt: `שער ${issueName(i)}`, body,
    json: [{ '@type': 'PublicationIssue', issueNumber: String(i.num), name: `${NAME} ${issueName(i)}`, datePublished: date || undefined,
      url, image: img || undefined, inLanguage: 'he', isPartOf: { '@type': 'Periodical', name: NAME, publisher: { '@id': SITE + '/#org' } } }],
    crumb: [[NAME, SITE + '/'], ['ארכיון', SITE + '/archive/'], [issueName(i), url]]
  }));
});

// ---------- ארכיון ----------
{
  const url = SITE + '/archive/';
  const vids = videos.filter(v => exists(v.src) || /^https/.test(v.src));
  const body = `<h1>ארכיון הגיליונות של ${NAME}</h1>
<p class="lead">${NAME} הוא העיתון השבועי של הציבור הדתי והחרדי בנתניה והשרון: חדשות הקהילה הדתית בנתניה, אירועי קהילה, דברי תורה, טיפטופים ושמחות, ופרסום לעסקים שרוצים להגיע למגזר הדתי והחרדי בשרון. כאן נמצאים כל הגיליונות לקריאה דיגיטלית בחינם.</p>
<div class="btns"><a class="btn" href="/#issues">לגיליון החדש</a><a class="btn btn--line" href="/#advertise">פרסום בעיתון</a></div>
${articles.length ? `<h2>כתבות מהגיליון האחרון</h2><ul class="list">${articles.map(artLink).join('')}</ul>` : ''}
<h2>כל הגיליונות</h2><ul class="grid">${issues.map(issueCard).join('')}</ul>
${vids.length ? `<h2>סרטונים</h2><div class="vids">${vids.map(v => `<figure style="margin:0"><video controls preload="none" playsinline src="/${esc(v.src)}"${v.poster ? ` poster="/${esc(v.poster)}"` : ''} aria-label="סרטון גיליון ${esc(v.num)}"></video><figcaption>גיליון ${esc(v.num)} · ${esc(v.title || '')}</figcaption></figure>`).join('')}</div>` : ''}`;
  write('archive/index.html', page({
    url, title: `ארכיון הגיליונות | ${NAME} – העיתון הדתי והחרדי של נתניה והשרון`,
    desc: 'כל הגיליונות של יהדות בשרון, העיתון השבועי של הציבור הדתי והחרדי בנתניה והשרון, לדפדוף ולקריאה דיגיטלית בחינם, יחד עם הכתבות והסרטונים.',
    body,
    json: [{ '@type': 'CollectionPage', name: `ארכיון ${NAME}`, url, inLanguage: 'he', isPartOf: { '@id': SITE + '/#website' } },
      ...vids.map(v => ({ '@type': 'VideoObject', name: `${NAME} גיליון ${v.num} – ${v.title || ''}`.trim(), description: `סרטון קצר על גיליון ${v.num} של ${NAME}${v.title ? `, ${v.title}` : ''}.`,
        thumbnailUrl: v.poster ? abs(v.poster) : SITE + '/assets/share.jpg', uploadDate: iso(v.date) || undefined, contentUrl: abs(v.src), embedUrl: url, inLanguage: 'he', publisher: { '@id': SITE + '/#org' } }))],
    crumb: [[NAME, SITE + '/'], ['ארכיון', url]]
  }));
}

// ---------- 404 ----------
write('404.html', page({ url: SITE + '/404.html', title: `העמוד לא נמצא | ${NAME}`, desc: 'העמוד לא נמצא.',
  body: '<h1>העמוד לא נמצא</h1><p class="lead">ייתכן שהכתבה הוסרה או שהקישור השתנה.</p><div class="btns"><a class="btn" href="/">לעמוד הראשי</a><a class="btn btn--line" href="/archive/">לארכיון הגיליונות</a></div>' })
  .replace('index, follow, max-image-preview:large', 'noindex'));

// ---------- robots.txt + sitemap.xml ----------
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /supabase/\nDisallow: /_build/\n\nSitemap: ${SITE}/sitemap.xml\n`);
const latest = issues.find(i => Number.isInteger(Number(i.num)));
const urls = [
  { loc: SITE + '/', lastmod: iso(latest && latest.date), img: SITE + '/assets/share.jpg' },
  { loc: SITE + '/archive/', lastmod: iso(latest && latest.date) },
  ...issues.map(i => ({ loc: issueUrl(i), lastmod: iso(i.date), img: exists(coverOf(i)) || /^https/.test(coverOf(i)) ? abs(coverOf(i)) : '' })),
  ...articles.map(a => ({ loc: articleUrl(a), lastmod: iso(a.date), img: abs(a.clip || a.img) }))
];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(u => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}${u.img ? `<image:image><image:loc>${esc(u.img)}</image:loc></image:image>` : ''}</url>`).join('\n')}
</urlset>
`);

// ---------- קישורים קבועים בעמוד הראשי (גלויים לגוגל גם בלי JavaScript) ----------
{
  const f = path.join(ROOT, 'index.html');
  let html = fs.readFileSync(f, 'utf8');
  const block = `<!--seo:links-->
  <noscript><nav class="wrap" aria-label="ארכיון"><h2>${NAME} – הגיליון השבועי</h2><ul>${issues.slice(0, 12).map(i => `<li><a href="gilayon/${slugNum(i.num)}/">${esc(issueName(i))}</a></li>`).join('')}</ul><ul>${articles.map(a => `<li><a href="katava/${encodeURIComponent(a.id)}/">${esc(a.title)}</a></li>`).join('')}</ul><p><a href="archive/">לכל הגיליונות</a></p></nav></noscript>
  <!--/seo:links-->`;
  const re = /<!--seo:links-->[\s\S]*?<!--\/seo:links-->/;
  if (re.test(html)) { const next = html.replace(re, block); if (next !== html) fs.writeFileSync(f, next); }
  else console.warn('לא נמצא סימון seo:links ב-index.html');
}

console.log(`נוצרו ${out.length} קבצים: ${articles.length} כתבות, ${issues.length} גיליונות, ${videos.length} סרטונים.`);
