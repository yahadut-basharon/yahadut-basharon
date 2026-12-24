// יהדות בשרון: כתבות, ארכיון גיליונות, מדפדף עמודים, והופעה עדינה בגלילה.
(function () {
  const P = window.PAPER || { categories: [], articles: [], issues: [] };
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => (/^(https:\/\/|issues\/|assets\/|articles\/|videos\/|data:image\/)/.test(String(u || '')) ? u : '');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // התוכן הערוך מאזור הניהול גובר על התוכן ההתחלתי שב-data.js
  function data(key) {
    const S = window.LazySite;
    const raw = S && S.current('data.' + key);
    let list = P[key] || [];
    if (raw) { try { const v = JSON.parse(raw); if (Array.isArray(v)) list = v; } catch { /* נשארים עם ההתחלתי */ } }
    if (key === 'issues' && raw && P.mergeIssues) {
      let gone = [];
      try { gone = JSON.parse(S.current('data.issues_deleted') || '[]'); } catch { gone = []; }
      return P.mergeIssues(list, gone);
    }
    if (key === 'articles' && raw && P.mergeArticles) {
      let gone = [];
      try { gone = JSON.parse(S.current('data.articles_deleted') || '[]'); } catch { gone = []; }
      return P.mergeArticles(list, gone);
    }
    if (key === 'videos' && raw && P.mergeVideos) {
      let gone = [];
      try { gone = JSON.parse(S.current('data.videos_deleted') || '[]'); } catch { gone = []; }
      return P.mergeVideos(list, gone);
    }
    return list;
  }
  const issues = () => data('issues').slice().sort((a, b) => b.num - a.num);
  const mainIssues = () => issues().filter(i => Number.isInteger(Number(i.num)));
  const articles = () => data('articles');
  const coverOf = i => safeUrl(i.cover) || (i.folder ? `${i.folder}/cover.jpg` : '');

  // ---------- פתיחה: ערימת השערים ----------
  function renderHero() {
    const list = mainIssues().slice(0, 3);
    const box = $('hero-covers');
    if (!box || !list.length) return;
    box.innerHTML = list.map((i, n) => `
      <button class="cover cover--${n + 1}" type="button" data-issue="${i.num}" ${n ? 'tabindex="-1" aria-hidden="true"' : `aria-label="לדפדוף בגיליון ${i.num}"`}>
        <img src="${esc(coverOf(i))}" alt="${n ? '' : `שער גיליון ${i.num}, ${esc(i.title)}`}" width="440" height="570" ${n ? 'loading="lazy"' : 'fetchpriority="high"'}>
      </button>`).join('');
    $('hero-issue-num').textContent = list[0].num;
  }

  // ---------- כתבות ----------
  let cat = 'הכל';
  function renderFilters() {
    const cats = ['הכל', ...(data('categories').length ? data('categories') : P.categories)];
    $('article-filters').innerHTML = cats.map(c =>
      `<button class="chip-btn" type="button" role="tab" aria-selected="${c === cat}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  }
  // ---------- שיתוף כתבה בוואטסאפ ----------
  const WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>';
  const articleUrl = a => location.origin + location.pathname.replace(/index\.html$/, '') + '#katava-' + encodeURIComponent(a.id);
  function shareHref(a) {
    const t = String(a.teaser || '');
    const short = t.length > 150 ? t.slice(0, t.lastIndexOf(' ', 150)) + '…' : t;
    const text = `*${a.title}*\n${short ? short + '\n' : ''}\nלקריאה באתר "יהדות בשרון":\n${articleUrl(a)}`;
    return 'https://wa.me/?text=' + encodeURIComponent(text);
  }

  function renderArticles() {
    const all = articles();
    const list = cat === 'הכל' ? all : all.filter(a => a.cat === cat);
    const featured = cat === 'הכל' ? (list.find(a => a.featured) || list[0]) : null;
    const ordered = featured ? [featured, ...list.filter(a => a !== featured)] : list;
    $('article-empty').hidden = ordered.length > 0;
    $('article-list').innerHTML = ordered.map(a => {
      const img = safeUrl(a.img);
      const where = a.issue ? `גיליון ${esc(a.issue)}${a.page ? ` · עמוד ${esc(a.page)}` : ''}` : esc(a.date || '');
      return `<div class="card ${a === featured ? 'card--featured' : ''}" role="button" tabindex="0" data-article="${esc(a.id)}" aria-label="${esc(a.title)}">
        <span class="card__img">${img ? `<img src="${esc(img)}" alt="" loading="lazy" width="1000" height="1290">` : ''}<a class="card__share" href="${esc(shareHref(a))}" target="_blank" rel="noopener" aria-label="שיתוף הכתבה בוואטסאפ" title="שיתוף בוואטסאפ">${WA_ICON}<span>שיתוף</span></a></span>
        <span class="card__body">
          <span class="cat-pill">${esc(a.cat)}</span>
          <h3>${esc(a.title)}</h3>
          <p>${esc(a.teaser)}</p>
          <span class="card__foot"><span>${where}</span><span class="card__more">${a.body ? 'לכתבה המלאה ←' : 'לקריאת הכתבה ←'}</span></span>
        </span>
      </div>`;
    }).join('');
  }

  // ---------- גיליונות ----------
  let showAll = false;
  // ארכיון: חיפוש לפי מספר או פרשה, וסינון לפי שנה
  let issYear = '';
  let issQuery = '';
  const yearOf = i => (String(i.date || '').match(/(\d{4})\s*$/) || [])[1] || '';
  function renderYears() {
    const box = $('issue-years');
    if (!box) return;
    const years = [...new Set(issues().map(yearOf).filter(Boolean))].sort((a, b) => b - a);
    box.hidden = years.length < 2;
    box.innerHTML = ['', ...years].map(y =>
      `<button class="chip-btn chip-btn--dark" type="button" data-year="${y}" aria-pressed="${y === issYear}">${y || 'כל השנים'}</button>`).join('');
  }
  function renderIssues() {
    renderYears();
    const q = issQuery.trim().replace(/["׳'״]/g, '');
    const all = issues().filter(i => (!issYear || yearOf(i) === issYear)
      && (!q || String(i.num).includes(q) || String(i.title || '').replace(/["׳'״]/g, '').includes(q)));
    const filtered = Boolean(issYear || q);
    const list = showAll || filtered ? all : all.slice(0, 8);
    const empty = $('issue-empty');
    if (empty) empty.hidden = all.length > 0;
    $('issue-list').innerHTML = list.map((i, n) => `
      <button class="issue ${n === 0 && !filtered ? 'issue--new' : ''}" type="button" data-issue="${i.num}" aria-label="${i.label ? esc(i.label) : `גיליון ${i.num}`}, ${esc(i.title)}, ${esc(i.date)}">
        ${n === 0 && !filtered ? '<span class="issue__tag">הגיליון החדש</span>' : ''}
        <span class="issue__cover">${coverOf(i) ? `<img src="${esc(coverOf(i))}" alt="" loading="lazy" width="440" height="570">` : ''}
          <span class="issue__open" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5c3-1.3 6.3-1.3 10 .8 3.7-2.1 7-2.1 10-.8V19c-3-1.3-6.3-1.3-10 .8-3.7-2.1-7-2.1-10-.8z"/><path d="M12 6.3v13.5"/></svg></span>
        </span>
        <span class="issue__num">${esc(i.label || i.num)}</span>
        <span class="issue__title">${esc(i.title)}</span>
        <span class="issue__date">${esc(i.date)}</span>
      </button>`).join('');
    const more = $('issues-more');
    more.hidden = filtered || all.length <= 8;
    more.textContent = showAll ? 'פחות גיליונות' : `לכל ${all.length} הגיליונות`;
  }

  function renderAll() { renderHero(); renderFilters(); renderArticles(); renderIssues(); renderReels(); renderClients(); }

  // ---------- מדפדף ----------
  const V = { issue: null, page: 1, spread: false, zoom: false, ar: 612 / 792, busy: false };
  const viewer = $('viewer'), stage = $('viewer-stage'), book = $('book');
  let lastFocus = null;

  const src = n => `${V.issue.folder}/${String(n).padStart(2, '0')}.jpg`;
  const total = () => V.issue.pages || 1;
  // במצב כפול: עמוד 1 לבד (שער), ואז 2-3, 4-5... העמוד הזוגי מימין, כמו בעיתון עברי
  const spreadOf = p => (p <= 1 ? [1] : (p % 2 === 0 ? [p, p + 1] : [p - 1, p]).filter(n => n <= total()));
  const visible = () => (V.spread ? spreadOf(V.page) : [V.page]);

  function size() {
    const sw = stage.clientWidth - 24, sh = stage.clientHeight - 12;
    if (V.zoom) {
      const w = Math.min(Math.max(sw, 320) * (innerWidth < 720 ? 2 : 1), 1400);
      return { w, h: w / V.ar };
    }
    const cols = V.spread ? 2 : 1;
    let h = sh, w = h * V.ar;
    if (w * cols > sw) { w = sw / cols; h = w / V.ar; }
    return { w: Math.floor(w), h: Math.floor(h) };
  }

  function pageEl(n, side, s) {
    const d = document.createElement('div');
    d.className = 'page' + (side ? ' page--' + side : '');
    d.style.width = s.w + 'px';
    d.style.height = s.h + 'px';
    const img = new Image();
    img.src = src(n);
    img.alt = `עמוד ${n}`;
    img.decoding = 'async';
    d.append(img);
    return d;
  }

  function draw() {
    V.spread = !V.zoom && stage.clientWidth >= 900;
    const s = size();
    const pages = visible();
    book.replaceChildren(...pages.map((n, i) => pageEl(n, pages.length === 2 ? (i === 0 ? 'r' : 'l') : '', s)));
    const label = pages.length === 2 ? `${pages[0]}-${pages[1]}` : `${pages[0]}`;
    $('viewer-count').textContent = `${label} / ${total()}`;
    $('viewer-range').max = total();
    $('viewer-range').value = V.page;
    const last = V.spread ? spreadOf(total())[0] : total();
    $('viewer-prev').disabled = V.page <= 1;
    $('viewer-next').disabled = visible()[0] >= last;
    // טוענים מראש את העמודים הבאים
    [1, 2, 3].forEach(k => { const n = pages[pages.length - 1] + k; if (n <= total()) new Image().src = src(n); });
    history.replaceState(null, '', `#gilayon-${V.issue.num}-${V.page}`);
  }

  function go(dir) {
    if (V.busy) return;
    const cur = visible();
    const target = dir > 0 ? cur[cur.length - 1] + 1 : cur[0] - 1;
    if (target < 1 || target > total()) return;
    const next = V.spread ? spreadOf(target) : [target];
    if (reduce || V.zoom) { V.page = next[0]; draw(); return; }
    V.busy = true;

    if (V.spread && cur.length === 2 && next.length === 2) {
      // דף שמתהפך סביב השדרה: קדימה, העמוד השמאלי עובר ימינה. אחורה, הימני עובר שמאלה.
      const s = size();
      const forward = dir > 0;
      const leaf = document.createElement('div');
      leaf.className = 'leaf';
      leaf.style.width = s.w + 'px';
      leaf.style.height = s.h + 'px';
      leaf.style.left = forward ? '0px' : `calc(100% - ${s.w}px)`;
      leaf.style.transformOrigin = forward ? 'right center' : 'left center';
      const face = (n, back) => `<div class="leaf__face${back ? ' leaf__back' : ''}"><img src="${src(n)}" alt=""></div>`;
      leaf.innerHTML = forward ? face(cur[1]) + face(next[0], true) : face(cur[0]) + face(next[1], true);
      // מה שנחשף מתחת לדף המתהפך
      const under = book.querySelector(forward ? '.page--l img' : '.page--r img');
      if (under) under.src = src(forward ? next[1] : next[0]);
      book.append(leaf);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        leaf.style.transform = `rotateY(${forward ? 180 : -180}deg)`;
      }));
      setTimeout(() => { V.page = next[0]; draw(); V.busy = false; }, 680);
    } else {
      // טלפון (ומעבר מהשער לכפולה): העמוד הבא נכנס משמאל, כמו בהחלקה של ספר עברי
      book.classList.add(dir > 0 ? 'slide-out-r' : 'slide-out-l');
      setTimeout(() => {
        V.page = next[0];
        book.classList.remove('slide-out-r', 'slide-out-l');
        draw();
        book.classList.add(dir > 0 ? 'slide-in-l' : 'slide-in-r');
        setTimeout(() => book.classList.remove('slide-in-l', 'slide-in-r'), 340);
        V.busy = false;
      }, 300);
    }
  }

  function openIssue(num, page) {
    const issue = issues().find(i => String(i.num) === String(num));
    if (!issue) return;
    if (!issue.folder) {
      // גיליון שנוסף מאזור הניהול בלי תמונות עמודים: פותחים את הקובץ
      const pdf = safeUrl(issue.pdf);
      if (pdf) window.open(pdf, '_blank', 'noopener');
      return;
    }
    lastFocus = document.activeElement;
    V.issue = issue;
    V.page = Math.min(Math.max(1, Number(page) || 1), total());
    V.zoom = false;
    viewer.classList.remove('viewer--zoom');
    $('viewer-zoom').setAttribute('aria-pressed', 'false');
    $('viewer-title').textContent = `${issue.label || `גיליון ${issue.num}`} · ${issue.title}`;
    $('viewer-sub').textContent = `${issue.date} · ${total()} עמודים`;
    const pdf = safeUrl(issue.pdf);
    $('viewer-pdf').hidden = !pdf;
    if (pdf) { $('viewer-pdf').href = pdf; $('viewer-pdf').setAttribute('download', `יהדות-בשרון-${issue.num}.pdf`); }
    viewer.hidden = false;
    document.body.classList.add('no-scroll');
    // גודל העמוד לפי השער של הגיליון
    const probe = new Image();
    probe.onload = () => { V.ar = probe.naturalWidth / probe.naturalHeight; draw(); };
    probe.src = src(1);
    draw();
    $('viewer-close').focus();
  }

  function closeViewer() {
    viewer.hidden = true;
    document.body.classList.remove('no-scroll');
    history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus) lastFocus.focus();
  }

  $('viewer-prev').addEventListener('click', () => go(-1));
  $('viewer-next').addEventListener('click', () => go(1));
  $('viewer-close').addEventListener('click', closeViewer);
  $('viewer-range').addEventListener('input', e => { V.page = Number(e.target.value); draw(); });
  $('viewer-zoom').addEventListener('click', () => {
    V.zoom = !V.zoom;
    viewer.classList.toggle('viewer--zoom', V.zoom);
    $('viewer-zoom').setAttribute('aria-pressed', String(V.zoom));
    draw();
    stage.scrollTo(0, 0);
  });
  book.addEventListener('click', e => {
    if (V.zoom || V.busy) return;
    // לחיצה על הצד השמאלי מקדמת, על הימני מחזירה
    const r = book.getBoundingClientRect();
    go(e.clientX < r.left + r.width / 2 ? 1 : -1);
  });
  addEventListener('keydown', e => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') closeViewer();
    if (e.key === 'ArrowLeft') go(1);
    if (e.key === 'ArrowRight') go(-1);
    if (e.key === 'Tab') {
      // שומרים את המיקוד בתוך המדפדף
      const f = [...viewer.querySelectorAll('button:not([disabled]), a[href]:not([hidden]), input')].filter(el => el.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  // החלקה בטלפון: ימינה = העמוד הבא (כמו בספר עברי)
  let sx = null, sy = null;
  stage.addEventListener('touchstart', e => { if (V.zoom) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx > 0 ? 1 : -1);
  });
  let rt;
  addEventListener('resize', () => { if (viewer.hidden) return; clearTimeout(rt); rt = setTimeout(draw, 120); });

  // ---------- כתבה מלאה ----------
  const reader = $('reader');
  let readerArticle = null;
  function openArticle(id) {
    const a = articles().find(x => String(x.id) === String(id));
    if (!a) return;
    // תמונת הכתבה. אם אין, העמוד שלה מהגיליון (עמוד אחד בלבד, בלי המדפדף)
    const iss = a.issue && issues().find(i => String(i.num) === String(a.issue));
    const pageImg = iss && iss.folder && a.page ? `${iss.folder}/${String(a.page).padStart(2, '0')}.jpg` : '';
    // כל תמונה שאינה עמוד מהגיליון (כולל תמונה שהועלתה באזור הניהול) נחשבת לתמונת הכתבה
    const own = safeUrl(a.img) && !String(a.img).startsWith('issues/') ? a.img : '';
    const clip = safeUrl(a.clip) || own || pageImg;
    if (!a.body && !clip) { if (a.issue) openIssue(a.issue, a.page); return; }
    lastFocus = document.activeElement;
    readerArticle = a;
    const img = clip || safeUrl(a.img);
    reader.classList.toggle('reader--clip', Boolean(clip));
    $('reader-img').hidden = !img;
    if (img) { $('reader-img').src = img; $('reader-img').alt = clip ? a.title : ''; }
    $('reader-cat').textContent = a.cat;
    $('reader-title').textContent = a.title;
    $('reader-meta').textContent = [a.date, a.issue && `גיליון ${a.issue}`, a.page && `עמוד ${a.page}`].filter(Boolean).join(' · ');
    $('reader-text').replaceChildren(...String(a.body || '').split(/\n+/).filter(Boolean).map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
    $('reader-page').hidden = !iss; // הגיליון עוד לא באתר: אין לאן לדפדף
    $('reader-share').href = shareHref(a);
    history.replaceState(null, '', '#katava-' + encodeURIComponent(a.id));
    reader.hidden = false;
    document.body.classList.add('no-scroll');
    $('reader-close').focus();
  }
  function closeReader() { if (location.hash.startsWith('#katava-')) history.replaceState(null, '', location.pathname + location.search); reader.hidden = true; document.body.classList.remove('no-scroll'); if (lastFocus) lastFocus.focus(); }
  $('reader-close').addEventListener('click', closeReader);
  // תמונת כתבה: לחיצה פותחת אותה בגודל מלא, כדי להגדיל בנוחות
  $('reader-img').addEventListener('click', () => { if (reader.classList.contains('reader--clip')) window.open($('reader-img').src, '_blank', 'noopener'); });
  reader.addEventListener('click', e => { if (e.target === reader) closeReader(); });
  addEventListener('keydown', e => { if (!reader.hidden && e.key === 'Escape') closeReader(); });
  $('reader-page').addEventListener('click', () => { const a = readerArticle; closeReader(); if (a) openIssue(a.issue, a.page); });

  // ---------- הלקוחות שלנו ----------
  // קישור של לקוח: כתובת אתר, או מספר טלפון שהופך לוואטסאפ
  const clientHref = v => {
    v = String(v || '').trim();
    if (!v) return '';
    const d = v.replace(/[\s\-().+]/g, '');
    if (/^\d{9,13}$/.test(d)) return 'https://wa.me/' + (d.startsWith('0') ? '972' + d.slice(1) : d);
    if (/^https?:\/\//i.test(v)) return v;
    if (/^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(v)) return 'https://' + v;
    return '';
  };
  const clientLink = (c, inner, cls, extra = '') => {
    const href = clientHref(c.link);
    if (!href) return cls ? `<span class="${cls}">${inner}</span>` : inner;
    const wa = /wa\.me/.test(href);
    const label = wa ? `לוואטסאפ של ${c.name || 'הלקוח'}` : `לאתר של ${c.name || 'הלקוח'}`;
    // סימן קטן בפינה: יש כאן קישור (בועת הודעה לוואטסאפ, חץ החוצה לאתר)
    inner += `<span class="clink${wa ? ' clink--wa' : ''}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${
      wa ? '<path d="M4 12a8 8 0 1 1 3.3 6.5L4 20l1.3-3.5A7.9 7.9 0 0 1 4 12z"/>' : '<path d="M19 12H5M11 6l-6 6 6 6" transform="rotate(45 12 12)"/>'}</svg></span>`;
    return `<a${cls ? ` class="${cls}"` : ' class="client__link"'} href="${esc(href)}" target="_blank" rel="noopener" title="${esc(label)}" aria-label="${esc(label)}" data-client="${esc(c.name || '')}"${extra}>${inner}</a>`;
  };
  // משבצת למפרסמים חדשים: "הלוגו שלך כאן". הקישור מועתק מכפתור הוואטסאפ שמתחת ללוגואים
  const youTile = (cls, extra) => `<a class="${cls}" href="https://wa.me/972542316935" target="_blank" rel="noopener" data-ad-tile${extra}><b>הלוגו שלך כאן</b><span>רוצים להופיע? דברו איתנו</span></a>`;
  // ספירת לחיצות על לוגו (פעם אחת לכל לקוח בכל ביקור)
  const countClick = name => {
    if (!name) return;
    try { if (sessionStorage.getItem('cc:' + name)) return; sessionStorage.setItem('cc:' + name, '1'); } catch {}
    if (typeof gtag === 'function') gtag('event', 'client_click', { client_name: name });
    const C = window.SITE_CONFIG || {};
    if (C.supabaseUrl && C.supabaseKey) fetch(`${C.supabaseUrl}/rest/v1/rpc/client_click`, {
      method: 'POST', keepalive: true,
      headers: { apikey: C.supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_name: name })
    }).catch(() => {});
  };
  document.addEventListener('click', e => {
    const tile = e.target.closest('[data-ad-tile]');
    if (tile) { const cta = document.querySelector('.clients__cta [data-edit-wa]'); if (cta) tile.href = cta.href; return; }
    const a = e.target.closest('a[data-client]');
    if (a) countClick(a.dataset.client);
  });
  document.addEventListener('auxclick', e => { const a = e.target.closest('a[data-client]'); if (a && e.button === 1) countClick(a.dataset.client); });
  function renderClients() {
    const list = data('clients').filter(c => safeUrl(c.logo));
    const sec = $('clients');
    if (sec) sec.hidden = !list.length;
    if (!$('client-list')) return;
    $('client-list').innerHTML = list.map(c => `<li class="client">${clientLink(c, `<img src="${esc(c.logo)}" alt="${esc(c.name || '')}" loading="lazy">`)}</li>`).join('')
      + `<li class="client client--you">${youTile('client__link client__you', '')}</li>`;
    const row = items => `<div class="cmq__row"><div class="cmq__track" style="--dur:${Math.max(20, items.length * 4)}s">${
      [...items, ...items].map(c => c.you ? youTile('cmq__item cmq__you', ' tabindex="-1"') : clientLink(c, `<img src="${esc(c.logo)}" alt="" loading="lazy">`, 'cmq__item', ' tabindex="-1"')).join('')}</div></div>`;
    const mq = $('client-marquee');
    if (mq) mq.innerHTML = list.length ? row([...list.filter((_, i) => i % 2 === 0), { you: true }]) + (list.length > 1 ? row(list.filter((_, i) => i % 2 === 1)) : '') : '';
    const more = $('clients-more');
    if (!more) return;
    const set = open => {
      $('client-list').hidden = !open;
      if (mq) mq.hidden = open;
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'להציג פחות' : `לכל הלקוחות (${list.length})`;
    };
    more.hidden = !list.length;
    set(false);
    more.onclick = () => {
      const open = more.getAttribute('aria-expanded') !== 'true';
      set(open);
      $('clients').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  }

  // ---------- סרטונים ----------
  const videos = () => data('videos').filter(v => safeUrl(v.src)).slice().sort((a, b) => b.num - a.num);
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  function renderReels() {
    const list = videos();
    const sec = $('videos');
    if (sec) sec.hidden = !list.length;
    document.querySelectorAll('[data-open-reel]').forEach(b => { b.hidden = !list.length; });
    if (!$('reel-list')) return;
    $('reel-list').innerHTML = list.map((v, n) => `
      <button class="reel ${n === 0 ? 'reel--new' : ''}" type="button" data-reel="${esc(v.num)}" aria-label="לצפייה בסרטון של גיליון ${esc(v.num)}, ${esc(v.title)}">
        <span class="reel__poster">
          ${safeUrl(v.poster) ? `<img src="${esc(v.poster)}" alt="" loading="lazy" width="432" height="768">` : ''}
          ${n === 0 ? '<span class="reel__tag">הסרטון החדש</span>' : ''}
          <span class="reel__play">${PLAY}</span>
        </span>
        <span class="reel__num">גיליון <span>${esc(v.num)}</span></span>
        <span class="reel__title">${esc(v.title)}</span>
      </button>`).join('');
  }
  const reel = $('reel');
  const rv = $('reel-video');
  let reelIdx = 0;
  let reelFocus = null;
  function showReel(i) {
    const list = videos();
    if (!list[i]) return;
    reelIdx = i;
    const v = list[i];
    rv.src = v.src;
    if (safeUrl(v.poster)) rv.poster = v.poster; else rv.removeAttribute('poster');
    $('reel-title').textContent = `גיליון ${v.num} · ${v.title}`;
    $('reel-meta').textContent = v.date || '';
    $('reel-prev').disabled = i === 0;
    $('reel-next').disabled = i === list.length - 1;
    $('reel-issue').hidden = !issues().some(x => String(x.num) === String(v.num));
    $('reel-share').href = 'https://wa.me/?text=' + encodeURIComponent(`הסרטון של גיליון ${v.num} של יהדות בשרון\n${location.href.split('#')[0]}#videos`);
    const p = rv.play(); if (p && p.catch) p.catch(() => {});
  }
  function openReel(num) {
    const list = videos();
    if (!list.length) return;
    const i = num == null ? 0 : Math.max(0, list.findIndex(v => String(v.num) === String(num)));
    reelFocus = document.activeElement;
    reel.hidden = false;
    document.body.classList.add('no-scroll');
    showReel(i);
    $('reel-close').focus();
  }
  function closeReel() {
    rv.pause(); rv.removeAttribute('src'); rv.load();
    reel.hidden = true; document.body.classList.remove('no-scroll');
    if (reelFocus) reelFocus.focus();
  }
  $('reel-close').addEventListener('click', closeReel);
  $('reel-prev').addEventListener('click', () => showReel(reelIdx - 1));
  $('reel-next').addEventListener('click', () => showReel(reelIdx + 1));
  $('reel-issue').addEventListener('click', () => { const v = videos()[reelIdx]; closeReel(); if (v) openIssue(v.num, 1); });
  reel.addEventListener('click', e => { if (e.target === reel) closeReel(); });
  addEventListener('keydown', e => {
    if (reel.hidden) return;
    if (e.key === 'Escape') closeReel();
    if (e.key === 'Tab') {
      const f = [...reel.querySelectorAll('button:not([disabled]):not([hidden]), a[href], video')];
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  // ---------- לחיצות ----------
  document.addEventListener('click', e => {
    const latest = e.target.closest('[data-open-latest]');
    if (latest) { e.preventDefault(); const i = mainIssues()[0]; if (i) openIssue(i.num, 1); return; }
    const rl = e.target.closest('[data-reel]');
    if (rl) { openReel(rl.dataset.reel); return; }
    if (e.target.closest('[data-open-reel]')) { openReel(null); return; }
    const iss = e.target.closest('[data-issue]');
    if (iss) { openIssue(iss.dataset.issue, 1); return; }
    if (e.target.closest('.card__share')) return;
    const art = e.target.closest('[data-article]');
    if (art) { openArticle(art.dataset.article); return; }
    const c = e.target.closest('[data-cat]');
    if (c) { cat = c.dataset.cat; renderFilters(); renderArticles(); }
  });
  $('article-list').addEventListener('keydown', e => {
    const card = e.target.closest && e.target.closest('.card[data-article]');
    if (card && e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openArticle(card.dataset.article); }
  });
  $('issues-more').addEventListener('click', () => { showAll = !showAll; renderIssues(); });
  $('issue-years').addEventListener('click', e => { const b = e.target.closest('[data-year]'); if (b) { issYear = b.dataset.year; renderIssues(); } });
  $('issue-search').addEventListener('input', e => { issQuery = e.target.value; renderIssues(); });

  // מייל: הקישור מתעדכן לפי המייל שנערך באזור הניהול
  function syncMail() {
    const m = document.querySelector('[data-edit="contact.email"]');
    document.querySelectorAll('[data-mail]').forEach(a => { a.href = 'mailto:' + (m ? m.textContent.trim() : ''); });
  }

  // ---------- הופעה בגלילה ----------
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  document.querySelectorAll('.rv').forEach(el => (io ? io.observe(el) : el.classList.add('in')));

  // ---------- הפעלה ----------
  renderAll();
  syncMail();
  addEventListener('paper:data', () => { renderAll(); syncMail(); });
  addEventListener('lazy:applied', syncMail);
  // קישור ישיר לגיליון: #gilayon-729, או #gilayon-new לגיליון האחרון (מההתראות)
  function issueHash() {
    if (location.hash === '#gilayon-new') { const i = mainIssues()[0]; if (i) openIssue(i.num, 1); return; }
    const m = location.hash.match(/^#gilayon-(\d+(?:\.\d+)?)(?:-(\d+))?$/);
    if (m) openIssue(m[1], m[2]);
  }
  issueHash();
  addEventListener('hashchange', issueHash);
  // קישור ישיר לכתבה (מהשיתוף בוואטסאפ)
  function fromHash() {
    const k = location.hash.match(/^#katava-(.+)$/);
    if (!k) return;
    const id = decodeURIComponent(k[1]);
    const tryOpen = () => { if (reader.hidden && articles().some(x => String(x.id) === id)) { openArticle(id); return true; } return false; };
    if (!tryOpen()) addEventListener('paper:data', function once() { if (tryOpen()) removeEventListener('paper:data', once); });
  }
  fromHash();
  addEventListener('hashchange', fromHash);
})();
