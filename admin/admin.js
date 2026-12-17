// אזור הניהול: פניות, כתבות, גיליונות, טקסטים, לוגו ותמונות, פרטי קשר וצבעים.
// נטען רק כשבכתובת יש ?admin. עם Supabase: כניסה במייל ושמירה בענן. בלי Supabase: מצב הדגמה בדפדפן.
(async function () {
  const S = window.LazySite;
  if (!S || document.querySelector('.adm')) return;

  const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  const STATUSES = ['חדש', 'בטיפול', 'נסגר'];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brand = () => S.current('brand.name') || 'האתר שלי';

  const root = document.createElement('div');
  root.className = 'adm';
  root.dir = 'rtl';
  document.body.append(root);
  document.documentElement.classList.add('adm-open');

  let sb = null;

  // ---------- חיבור ----------
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.append(s);
    });
  }

  const api = S.LIVE ? {
    async listLeads() {
      const { data, error } = await sb.from('leads').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    async updateLead(id, patch) {
      const { error } = await sb.from('leads').update(patch).eq('id', id);
      if (error) throw error;
    },
    async deleteLead(id) {
      const { error } = await sb.from('leads').delete().eq('id', id);
      if (error) throw error;
    },
    async saveContent(map) {
      const now = new Date().toISOString();
      const upserts = Object.entries(map).filter(([, v]) => v !== null).map(([key, value]) => ({ key, value, updated_at: now }));
      const removals = Object.entries(map).filter(([, v]) => v === null).map(([k]) => k);
      if (upserts.length) {
        const { error } = await sb.from('site_content').upsert(upserts);
        if (error) throw error;
      }
      if (removals.length) {
        const { error } = await sb.from('site_content').delete().in('key', removals);
        if (error) throw error;
      }
    },
    async uploadFile(key, file) { return this.uploadImage(key, file); },
    async uploadImage(key, file) {
      const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
      const path = `images/${key.replace(/[^a-z0-9]+/gi, '-')}-${Date.now()}.${ext}`;
      const { error } = await sb.storage.from('site').upload(path, file, { upsert: true, contentType: file.type });
      if (error) throw error;
      return sb.storage.from('site').getPublicUrl(path).data.publicUrl;
    }
  } : {
    async listLeads() { return S.demo.getLeads(); },
    async updateLead(id, patch) {
      const leads = S.demo.getLeads();
      const lead = leads.find(l => l.id === id);
      if (lead) Object.assign(lead, patch);
      S.demo.setLeads(leads);
    },
    async deleteLead(id) { S.demo.setLeads(S.demo.getLeads().filter(l => l.id !== id)); },
    async saveContent(map) {
      const content = S.demo.getContent();
      for (const [k, v] of Object.entries(map)) { if (v === null) delete content[k]; else content[k] = v; }
      if (!S.demo.setContent(content)) throw new Error('הדפדפן לא הצליח לשמור. אולי התמונה גדולה מדי.');
    },
    async uploadImage(key, file) { return shrinkToDataUrl(file, key === 'brand.logo' ? 600 : 1400); },
    async uploadFile() { throw new Error('העלאת קובץ (PDF או סרטון) תעבוד אחרי חיבור האתר לענן. בינתיים אפשר להדביק קישור לקובץ.'); }
  };

  // במצב הדגמה מקטינים תמונות כדי שייכנסו לזיכרון של הדפדפן
  function shrinkToDataUrl(file, max) {
    return new Promise((resolve, reject) => {
      if (file.type === 'image/svg+xml') {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = reject;
        r.readAsDataURL(file);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        resolve(file.type === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  // במצב הדגמה, פניות לדוגמה כדי שאזור הניהול לא יהיה ריק
  function seedDemo() {
    if (S.LIVE || S.demo.isSeeded()) return;
    const ago = min => new Date(Date.now() - min * 60000).toISOString();
    const leads = S.demo.getLeads();
    leads.push(
      { id: 'demo-1', created_at: ago(25), name: 'פנייה לדוגמה', phone: '050-1234567', service: 'מזל טוב ושמחות', message: 'זו פנייה לדוגמה, כדי לראות איך הפניות נראות. אפשר למחוק אותה.', status: 'חדש' },
      { id: 'demo-2', created_at: ago(60 * 26), name: 'פנייה לדוגמה', phone: '052-7654321', service: 'פרסום מודעה', message: 'זו פנייה לדוגמה. אפשר למחוק אותה.', status: 'בטיפול' }
    );
    S.demo.setLeads(leads);
    S.demo.markSeeded();
  }

  // ---------- כלים ----------
  function toast(text, bad) {
    const t = root.querySelector('.adm-toast');
    if (!t) return;
    t.textContent = text;
    t.classList.toggle('adm-toast--bad', Boolean(bad));
    t.classList.add('adm-toast--on');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove('adm-toast--on'), 2600);
  }

  function timeAgo(iso) {
    const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (min < 1) return 'עכשיו';
    if (min < 60) return min === 1 ? 'לפני דקה' : `לפני ${min} דקות`;
    const h = Math.round(min / 60);
    if (h < 24) return h === 1 ? 'לפני שעה' : h === 2 ? 'לפני שעתיים' : `לפני ${h} שעות`;
    const d = Math.round(h / 24);
    if (d === 1) return 'אתמול';
    if (d < 7) return `לפני ${d} ימים`;
    return new Date(iso).toLocaleDateString('he-IL');
  }

  // כל השדות שניתנים לעריכה, לפי הסימונים בדף
  function fields() {
    const map = new Map();
    const add = (key, el, type) => {
      if (!key || el.closest('.adm')) return;
      const f = map.get(key);
      if (f) { if (!f.labelled && el.dataset.label) { f.label = el.dataset.label; f.labelled = true; } return; }
      map.set(key, {
        key, type,
        label: el.dataset.label || key,
        labelled: Boolean(el.dataset.label),
        section: el.closest('[data-section]')?.dataset.section || (el.closest('head') ? 'גוגל ושיתוף' : 'תפריט')
      });
    };
    document.querySelectorAll('[data-edit]').forEach(el => add(el.dataset.edit, el, el.dataset.type || 'text'));
    document.querySelectorAll('[data-edit-meta]').forEach(el => add(el.dataset.editMeta, el, el.dataset.type || 'text'));
    document.querySelectorAll('[data-edit-img]').forEach(el => add(el.dataset.editImg, el, 'image'));
    return [...map.values()];
  }

  // ---------- מסך כניסה ----------
  function renderLogin(note) {
    root.innerHTML = `
      <div class="adm-login">
        <form class="adm-card adm-login__card">
          <span class="adm-badge">אזור ניהול</span>
          <h1>${esc(brand())}</h1>
          <p>נשלח לך למייל קישור כניסה. אין צורך בסיסמה.</p>
          <label class="adm-field"><span>המייל שלך</span><input type="email" name="email" required autocomplete="email" dir="ltr" placeholder="name@example.com"></label>
          <button class="adm-btn adm-btn--yellow adm-btn--wide" type="submit">שלחו לי קישור כניסה</button>
          <p class="adm-login__note" role="status">${esc(note || '')}</p>
          <a class="adm-link" href="index.html">חזרה לאתר</a>
        </form>
      </div>`;
    const form = root.querySelector('form');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const email = form.email.value.trim();
      const out = root.querySelector('.adm-login__note');
      out.textContent = 'שולח...';
      const { error } = await sb.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: location.href.split('#')[0] }
      });
      const limited = error && (error.status === 429 || /rate limit/i.test(error.message || ''));
      out.textContent = limited
        ? 'כבר נשלחו כמה קישורים בשעה האחרונה. בדקו את הקישור האחרון במייל (גם בספאם), או נסו שוב בעוד שעה.'
        : error
        ? 'המייל הזה לא רשום כמנהל של האתר.'
        : 'שלחנו לך קישור. פתחו את המייל ולחצו עליו, והכניסה תתבצע כאן.';
    });
  }

  // ---------- המסך הראשי ----------
  const TABS = [
    { id: 'leads', label: 'פניות' },
    { id: 'articles', label: 'כתבות' },
    { id: 'issues', label: 'גיליונות' },
    { id: 'videos', label: 'סרטונים' },
    { id: 'clients', label: 'לקוחות' },
    { id: 'texts', label: 'טקסטים' },
    { id: 'images', label: 'לוגו ותמונות' },
    { id: 'settings', label: 'פרטי קשר וצבעים' },
    { id: 'push', label: 'התראות' }
  ];
  let tab = (p => TABS.some(t => t.id === p) ? p : 'leads')(new URLSearchParams(location.search).get('admin'));
  let dirty = {};
  let pendingIssue = null; // גיליון שנוסף ועוד לא נשמר: אחרי השמירה יוצאת עליו התראה אוטומטית

  function renderApp() {
    root.innerHTML = `
      <header class="adm-top">
        <div class="adm-top__brand"><span class="adm-top__mark"></span><span>אזור ניהול</span><b>${esc(brand())}</b></div>
        <div class="adm-top__actions">
          <button class="adm-btn adm-btn--ghost adm-btn--sm" data-act="view">צפייה באתר</button>
          ${S.LIVE ? '<button class="adm-btn adm-btn--ghost adm-btn--sm" data-act="logout">יציאה</button>' : ''}
        </div>
      </header>
      ${S.LIVE ? '' : '<p class="adm-demo"><b>מצב הדגמה.</b> הפניות והשינויים נשמרים רק בדפדפן הזה. אחרי חיבור ל-Supabase הכל נשמר בענן, ועובד מכל מכשיר.</p>'}
      <div class="adm-body">
        <nav class="adm-tabs" aria-label="לשוניות">
          ${TABS.map(t => `<button class="adm-tab" data-tab="${t.id}">${t.label}<span class="adm-tab__count" data-count="${t.id}"></span></button>`).join('')}
        </nav>
        <main class="adm-main"></main>
      </div>
      <div class="adm-save" hidden>
        <span>יש שינויים שעוד לא נשמרו</span>
        <div><button class="adm-btn adm-btn--ghost-dark adm-btn--sm" data-act="discard">ביטול</button><button class="adm-btn adm-btn--yellow" data-act="save">שמירה</button></div>
      </div>
      <div class="adm-toast" role="status" aria-live="polite"></div>`;

    root.querySelector('.adm-tabs').addEventListener('click', e => {
      const b = e.target.closest('[data-tab]');
      if (b) show(b.dataset.tab);
    });
    root.addEventListener('click', async e => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'view') closeAdmin();
      if (act === 'logout') { await sb.auth.signOut(); location.href = 'index.html'; }
      if (act === 'save') save();
      if (act === 'discard') { location.reload(); }
    });
    show(tab);
  }

  function closeAdmin() {
    if (Object.keys(dirty).length && !confirm('יש שינויים שלא נשמרו. לצאת בכל זאת?')) return;
    root.remove();
    document.documentElement.classList.remove('adm-open');
    history.replaceState(null, '', location.pathname);
  }

  function show(id) {
    tab = id;
    root.querySelectorAll('.adm-tab').forEach(b => b.classList.toggle('adm-tab--on', b.dataset.tab === id));
    const main = root.querySelector('.adm-main');
    main.onclick = main.onchange = main.oninput = null;
    ({ leads: viewLeads, articles: viewArticles, issues: viewIssues, videos: viewVideos, clients: viewClients, texts: viewTexts, images: viewImages, settings: viewSettings, push: viewPush })[id](main);
  }

  function markDirty(key, value) {
    dirty[key] = value;
    S.preview(key, value);
    root.querySelector('.adm-save').hidden = false;
  }

  async function save() {
    const btn = root.querySelector('[data-act="save"]');
    btn.disabled = true;
    try {
      await api.saveContent(dirty);
      const issue = dirty['data.issues'] && pendingIssue && readList('data.issues').some(i => i.num === pendingIssue.num) ? pendingIssue : null;
      dirty = {};
      pendingIssue = null;
      root.querySelector('.adm-save').hidden = true;
      toast('נשמר. השינויים כבר באתר.');
      if (issue) autoPush(issue);
    } catch (err) {
      toast(err.message || 'השמירה נכשלה. נסו שוב.', true);
    }
    btn.disabled = false;
  }

  // ---------- פניות ----------
  let leadFilter = 'הכל';

  async function viewLeads(main) {
    main.innerHTML = '<p class="adm-empty">טוען פניות...</p>';
    let leads;
    try { leads = await api.listLeads(); } catch { main.innerHTML = '<p class="adm-empty">לא הצלחנו לטעון את הפניות. בדקו את החיבור לאינטרנט ונסו שוב.</p>'; return; }

    const draw = () => {
      const count = s => leads.filter(l => l.status === s).length;
      root.querySelector('[data-count="leads"]').textContent = count('חדש') || '';
      const list = leadFilter === 'הכל' ? leads : leads.filter(l => l.status === leadFilter);
      main.innerHTML = `
        <div class="adm-head">
          <div><h2>פניות</h2><p>כל מי שמילא את הטופס באתר.</p></div>
          <button class="adm-btn adm-btn--ghost-dark adm-btn--sm" data-csv ${leads.length ? '' : 'disabled'}>הורדה לאקסל</button>
        </div>
        <div class="adm-stats">
          ${STATUSES.map(s => `<div class="adm-stat adm-stat--${STATUSES.indexOf(s)}"><b>${count(s)}</b><span>${s}</span></div>`).join('')}
        </div>
        <div class="adm-filters">
          ${['הכל', ...STATUSES].map(s => `<button class="adm-chip ${s === leadFilter ? 'adm-chip--on' : ''}" data-filter="${s}">${s}</button>`).join('')}
        </div>
        <div class="adm-leads">
          ${list.length ? list.map(l => `
            <article class="adm-card adm-lead adm-lead--${STATUSES.indexOf(l.status)}">
              <div class="adm-lead__head">
                <b>${esc(l.name)}</b>
                ${l.service ? `<span class="adm-pill">${esc(l.service)}</span>` : ''}
                <time>${esc(timeAgo(l.created_at))}</time>
              </div>
              ${l.message ? `<p class="adm-lead__msg">${esc(l.message)}</p>` : ''}
              <div class="adm-lead__foot">
                <a class="adm-btn adm-btn--blue adm-btn--sm" href="tel:+${S.intl(l.phone)}" dir="ltr">${esc(l.phone)}</a>
                <a class="adm-btn adm-btn--wa adm-btn--sm" href="https://wa.me/${S.intl(l.phone)}" target="_blank" rel="noopener">וואטסאפ</a>
                <select class="adm-select" data-status="${esc(l.id)}" aria-label="סטטוס">
                  ${STATUSES.map(s => `<option ${s === l.status ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
                <button class="adm-link adm-link--danger" data-del="${esc(l.id)}">מחיקה</button>
              </div>
            </article>`).join('') : `<p class="adm-empty">${leads.length ? 'אין פניות בסטטוס הזה.' : 'עוד אין פניות. כשמישהו ימלא את הטופס באתר, הפנייה תופיע כאן.'}</p>`}
        </div>`;
    };
    draw();

    main.onclick = async e => {
      const f = e.target.closest('[data-filter]');
      if (f) { leadFilter = f.dataset.filter; draw(); return; }
      const del = e.target.closest('[data-del]');
      if (del && confirm('למחוק את הפנייה?')) {
        try { await api.deleteLead(del.dataset.del); leads = leads.filter(l => l.id !== del.dataset.del); draw(); toast('הפנייה נמחקה'); }
        catch { toast('המחיקה נכשלה', true); }
        return;
      }
      if (e.target.closest('[data-csv]')) downloadCsv(leads);
    };
    main.onchange = async e => {
      const s = e.target.closest('[data-status]');
      if (!s) return;
      try {
        await api.updateLead(s.dataset.status, { status: s.value });
        const lead = leads.find(l => l.id === s.dataset.status);
        if (lead) lead.status = s.value;
        draw();
        toast('הסטטוס עודכן');
      } catch { toast('העדכון נכשל', true); }
    };
  }

  function downloadCsv(leads) {
    const cols = [['created_at', 'תאריך'], ['name', 'שם'], ['phone', 'טלפון'], ['service', 'שירות'], ['message', 'הודעה'], ['status', 'סטטוס']];
    const cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [cols.map(c => cell(c[1])).join(','), ...leads.map(l => cols.map(([k]) => cell(k === 'created_at' ? new Date(l[k]).toLocaleString('he-IL') : l[k])).join(','))];
    const blob = new Blob(['﻿' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `פניות-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // ---------- כתבות וגיליונות ----------
  const P = window.PAPER || { categories: [], articles: [], issues: [] };
  function readList(key) {
    const raw = key in dirty ? (dirty[key] ?? S.defaults[key]) : S.current(key);
    let v = [];
    try { v = JSON.parse(raw); if (!Array.isArray(v)) v = []; } catch { v = []; }
    if (key === 'data.issues' && P.mergeIssues) return P.mergeIssues(v, readList('data.issues_deleted'));
    if (key === 'data.articles' && P.mergeArticles) return P.mergeArticles(v, readList('data.articles_deleted'));
    if (key === 'data.videos' && P.mergeVideos) return P.mergeVideos(v, readList('data.videos_deleted'));
    return v;
  }
  const writeList = (key, list) => markDirty(key, JSON.stringify(list));
  const field = (label, html, hint) => `<label class="adm-field"><span>${label}</span>${html}${hint ? `<small class="adm-hint">${hint}</small>` : ''}</label>`;
  const today = () => new Date().toLocaleDateString('he-IL').replace(/\//g, '.');
  const okImg = u => /^(https:\/\/|data:image\/|issues\/|assets\/|articles\/|videos\/)/.test(String(u || ''));

  async function pickImage(input) {
    const file = input.files && input.files[0];
    if (!file) return null;
    if (!file.type.startsWith('image/')) { toast('זה לא קובץ תמונה', true); return null; }
    if (file.size > 8 * 1024 * 1024) { toast('התמונה גדולה מ-8MB. נסו תמונה קטנה יותר.', true); return null; }
    toast('מעלה תמונה...');
    try { const url = await api.uploadImage('img', file); toast('התמונה עלתה'); return url; }
    catch (err) { toast(err.message || 'ההעלאה נכשלה', true); return null; }
  }

  let editing = null;
  function viewArticles(main) {
    const list = readList('data.articles');
    const cats = P.categories;
    const issueNums = readList('data.issues').map(i => i.num).sort((a, b) => b - a);
    const a = editing === 'new'
      ? { id: 'a' + Date.now(), cat: cats[0], title: '', teaser: '', body: '', issue: issueNums[0] || '', page: '', date: today(), img: '' }
      : list.find(x => x.id === editing);

    if (a) {
      main.innerHTML = `
        <div class="adm-head"><div><h2>${editing === 'new' ? 'כתבה חדשה' : 'עריכת כתבה'}</h2><p>ממלאים, לוחצים "עדכון הכתבה", ואז "שמירה" בפס שלמטה.</p></div>
          <button class="adm-btn adm-btn--ghost-dark adm-btn--sm" data-back>חזרה לרשימה</button></div>
        <form class="adm-card adm-group adm-group--flat" data-art-form>
          ${field('כותרת', `<input name="title" required maxlength="140" value="${esc(a.title)}">`)}
          ${field('מדור', `<select class="adm-select" name="cat">${cats.map(c => `<option ${c === a.cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`)}
          ${field('תקציר', `<textarea name="teaser" rows="3" maxlength="400">${esc(a.teaser)}</textarea>`, 'שניים או שלושה משפטים. זה מה שמופיע בכרטיס.')}
          ${field('הכתבה המלאה (לא חובה)', `<textarea name="body" rows="8">${esc(a.body || '')}</textarea>`, 'אם ממלאים, הכתבה נפתחת באתר. אם משאירים ריק, הלחיצה פותחת את העמוד בגיליון. שורה חדשה = פסקה חדשה.')}
          <div class="adm-row">
            ${field('גיליון', `<input name="issue" inputmode="numeric" value="${esc(a.issue)}" list="adm-issues"><datalist id="adm-issues">${issueNums.map(n => `<option value="${n}">`).join('')}</datalist>`)}
            ${field('עמוד', `<input name="page" inputmode="numeric" value="${esc(a.page)}">`)}
            ${field('תאריך', `<input name="date" value="${esc(a.date)}">`)}
          </div>
          <div class="adm-field"><span>תמונה</span>
            <div class="adm-art-img">${okImg(a.img) ? `<img src="${esc(a.img)}" alt="">` : '<span>אין תמונה עדיין</span>'}</div>
            <div class="adm-image__actions">
              <label class="adm-btn adm-btn--yellow adm-btn--sm">העלאת תמונה<input type="file" accept="image/*" data-art-img hidden></label>
              <button type="button" class="adm-link" data-art-pageimg>להשתמש בעמוד מהגיליון</button>
            </div>
          </div>
          <label class="adm-check"><input type="checkbox" name="featured" ${a.featured ? 'checked' : ''}> כתבה ראשית (מופיעה גדולה בראש הרשימה)</label>
          <div class="adm-image__actions"><button class="adm-btn adm-btn--yellow" type="submit">עדכון הכתבה</button>
            ${editing === 'new' ? '' : '<button type="button" class="adm-link adm-link--danger" data-art-del>מחיקת הכתבה</button>'}</div>
        </form>`;
      const form = main.querySelector('[data-art-form]');
      let img = a.img;
      const setImg = url => { img = url; main.querySelector('.adm-art-img').innerHTML = url ? `<img src="${esc(url)}" alt="">` : '<span>אין תמונה</span>'; };
      main.onchange = async e => { if (e.target.matches('[data-art-img]')) { const url = await pickImage(e.target); if (url) setImg(url); } };
      main.onclick = e => {
        if (e.target.closest('[data-back]')) { editing = null; viewArticles(main); return; }
        if (e.target.closest('[data-art-pageimg]')) {
          const iss = readList('data.issues').find(i => String(i.num) === String(form.elements.issue.value));
          const pg = Number(form.elements.page.value);
          if (!iss || !iss.folder || !pg || pg > iss.pages) { toast('כתבו קודם מספר גיליון מהארכיון ומספר עמוד', true); return; }
          setImg(`${iss.folder}/${String(pg).padStart(2, '0')}.jpg`);
          return;
        }
        if (e.target.closest('[data-art-del]') && confirm('למחוק את הכתבה מהאתר?')) {
          writeList('data.articles', list.filter(x => x.id !== a.id));
          writeList('data.articles_deleted', [...new Set([...readList('data.articles_deleted'), a.id])]);
          editing = null; viewArticles(main); toast('נמחקה. לחצו "שמירה" כדי לאשר.');
        }
      };
      form.onsubmit = e => {
        e.preventDefault();
        const f = form.elements;
        if (!f.title.value.trim()) { toast('חסרה כותרת', true); f.title.focus(); return; }
        const item = {
          ...a, title: f.title.value.trim(), cat: f.cat.value, teaser: f.teaser.value.trim(), body: f.body.value.trim(),
          issue: Number(f.issue.value) || '', page: Number(f.page.value) || '', date: f.date.value.trim(), img, featured: f.featured.checked
        };
        if (!item.body) delete item.body;
        // תמונה שהועלתה (ולא עמוד מהגיליון) נפתחת בגדול כשלוחצים על הכתבה
        if (img && !String(img).startsWith('issues/')) item.clip = img; else delete item.clip;
        let next = editing === 'new' ? [item, ...list] : list.map(x => (x.id === a.id ? item : x));
        if (item.featured) next = next.map(x => (x.id === item.id ? x : { ...x, featured: false }));
        writeList('data.articles', next);
        editing = null; viewArticles(main); toast('עודכן. לחצו "שמירה" כדי לפרסם באתר.');
      };
      return;
    }

    editing = null;
    main.innerHTML = `
      <div class="adm-head"><div><h2>כתבות</h2><p>${list.length} כתבות באתר. הסדר כאן הוא הסדר באתר.</p></div>
        <button class="adm-btn adm-btn--yellow adm-btn--sm" data-new>כתבה חדשה</button></div>
      <div class="adm-leads">${list.map((x, i) => `
        <article class="adm-card adm-item">
          ${okImg(x.img) ? `<img src="${esc(x.img)}" alt="">` : '<span class="adm-item__noimg"></span>'}
          <div class="adm-item__text"><b>${esc(x.title)}</b>
            <span><span class="adm-pill">${esc(x.cat)}</span>${x.featured ? ' <span class="adm-pill">ראשית</span>' : ''}</span>
            <small>${esc([x.date, x.issue && 'גיליון ' + x.issue, x.page && 'עמוד ' + x.page].filter(Boolean).join(' · '))}</small></div>
          <div class="adm-item__act">
            <button class="adm-link" data-up="${i}" ${i ? '' : 'disabled'} aria-label="להזיז למעלה">↑</button>
            <button class="adm-link" data-down="${i}" ${i < list.length - 1 ? '' : 'disabled'} aria-label="להזיז למטה">↓</button>
            <button class="adm-btn adm-btn--ghost-dark adm-btn--sm" data-edit-art="${esc(x.id)}">עריכה</button>
          </div>
        </article>`).join('') || '<p class="adm-empty">עוד אין כתבות.</p>'}</div>`;
    main.onclick = e => {
      if (e.target.closest('[data-new]')) { editing = 'new'; viewArticles(main); return; }
      const ed = e.target.closest('[data-edit-art]');
      if (ed) { editing = ed.dataset.editArt; viewArticles(main); return; }
      const up = e.target.closest('[data-up]'), down = e.target.closest('[data-down]');
      if (up || down) {
        const i = Number(up ? up.dataset.up : down.dataset.down), j = up ? i - 1 : i + 1;
        const next = list.slice();
        [next[i], next[j]] = [next[j], next[i]];
        writeList('data.articles', next); viewArticles(main);
      }
    };
  }

  function viewIssues(main) {
    const list = readList('data.issues').sort((a, b) => b.num - a.num);
    const nextNum = (list[0] ? list[0].num : 0) + 1;
    main.innerHTML = `
      <div class="adm-head"><div><h2>גיליונות</h2><p>${list.length} גיליונות בארכיון. החדש ביותר מופיע ראשון באתר.</p></div></div>
      <form class="adm-card adm-group adm-group--flat" data-iss-form>
        <h3>הוספת גיליון חדש</h3>
        <div class="adm-row">
          ${field('מספר גיליון', `<input name="num" inputmode="numeric" required value="${nextNum}">`)}
          ${field('פרשה או שם', `<input name="title" required placeholder="למשל: פרשת וישב">`)}
          ${field('תאריך', `<input name="date" value="${today()}">`)}
        </div>
        ${field('קישור לקובץ הגיליון (PDF)', `<input name="pdf" dir="ltr" placeholder="https://...">`, 'מדביקים קישור, או מעלים את הקובץ בכפתור. בלחיצה על הגיליון באתר, הקובץ ייפתח.')}
        <div class="adm-image__actions">
          <label class="adm-btn adm-btn--ghost-dark adm-btn--sm">העלאת PDF<input type="file" accept="application/pdf" data-iss-pdf hidden></label>
          <label class="adm-btn adm-btn--ghost-dark adm-btn--sm">תמונת שער<input type="file" accept="image/*" data-iss-cover hidden></label>
          <span class="adm-hint" data-iss-status></span>
        </div>
        <p class="adm-hint">כדי שגם גיליון חדש יהיה לדפדוף עמוד אחרי עמוד כמו הקודמים, שימו את ה-PDF בתיקיית "חומרים" ובקשו מ-Claude להוסיף אותו.</p>
        <button class="adm-btn adm-btn--yellow" type="submit">הוספת הגיליון</button>
      </form>
      <div class="adm-leads">${list.map(i => `
        <article class="adm-card adm-item">
          ${okImg(i.cover) || i.folder ? `<img src="${esc(okImg(i.cover) ? i.cover : i.folder + '/cover.jpg')}" alt="">` : '<span class="adm-item__noimg"></span>'}
          <div class="adm-item__text"><b>גיליון ${esc(i.num)} · ${esc(i.title)}</b><small>${esc(i.date)}${i.folder ? ` · ${esc(i.pages)} עמודים לדפדוף` : ' · נפתח כקובץ'}</small></div>
          <div class="adm-item__act"><button class="adm-link adm-link--danger" data-iss-del="${esc(i.num)}">הסרה</button></div>
        </article>`).join('')}</div>`;
    const form = main.querySelector('[data-iss-form]');
    let cover = '';
    const status = t => { main.querySelector('[data-iss-status]').textContent = t; };
    main.onchange = async e => {
      if (e.target.matches('[data-iss-cover]')) { const url = await pickImage(e.target); if (url) { cover = url; status('תמונת השער מוכנה'); } }
      if (e.target.matches('[data-iss-pdf]') && e.target.files[0]) {
        const file = e.target.files[0];
        if (file.size > 45 * 1024 * 1024) { toast('הקובץ גדול מ-45MB', true); return; }
        status('מעלה את הקובץ...');
        try { form.elements.pdf.value = await api.uploadFile('gilayon-' + form.elements.num.value, file); status('הקובץ עלה'); }
        catch (err) { status(''); toast(err.message || 'ההעלאה נכשלה', true); }
      }
    };
    main.onclick = e => {
      const del = e.target.closest('[data-iss-del]');
      if (del && confirm(`להסיר את גיליון ${del.dataset.issDel} מהאתר? הקבצים עצמם נשארים בתיקייה.`)) {
        writeList('data.issues', list.filter(i => String(i.num) !== del.dataset.issDel));
        writeList('data.issues_deleted', [...new Set([...readList('data.issues_deleted').map(String), del.dataset.issDel])]);
        viewIssues(main); toast('הוסר. לחצו "שמירה" כדי לאשר.');
      }
    };
    form.onsubmit = e => {
      e.preventDefault();
      const f = form.elements;
      const num = Number(f.num.value);
      if (!num) { toast('חסר מספר גיליון', true); return; }
      if (list.some(i => i.num === num)) { toast('גיליון עם המספר הזה כבר קיים', true); return; }
      const pdf = f.pdf.value.trim();
      if (pdf && !/^https:\/\//.test(pdf)) { toast('הקישור לקובץ צריך להתחיל ב-https://', true); return; }
      writeList('data.issues', [{ num, title: f.title.value.trim(), date: f.date.value.trim(), pdf, cover }, ...list]);
      if (!list.length || num > list[0].num) pendingIssue = { num, title: f.title.value.trim() };
      viewIssues(main); toast('הגיליון נוסף. לחצו "שמירה" כדי לפרסם.');
    };
  }

  // ---------- התראות לטלפון ----------
  const pushText = i => ({ title: `גיליון ${i.num} כבר כאן!`, body: i.title ? `${i.title} · לחצו לדפדוף בגיליון החדש` : 'לחצו לדפדוף בגיליון החדש' });

  // גיליון חדש נשמר: שולחים התראה לכל הרשומים (פעם אחת בלבד לכל גיליון)
  async function autoPush(i) {
    if (!S.LIVE) return;
    try {
      const { data } = await sb.functions.invoke('push', { body: { action: 'auto', issue: i.num, ...pushText(i), url: '/?source=push#gilayon-new' } });
      if (data && data.sent) setTimeout(() => toast(`וגם נשלחה התראה על הגיליון ל-${data.sent} טלפונים.`), 2500);
    } catch (err) { /* ההתראה לא חיונית לשמירה */ }
  }

  async function viewPush(main) {
    if (!S.LIVE) { main.innerHTML = '<p class="adm-empty">התראות עובדות רק כשהאתר מחובר לענן.</p>'; return; }
    main.innerHTML = '<p class="adm-empty">טוען...</p>';
    const latest = readList('data.issues').filter(i => !i.label).sort((a, b) => b.num - a.num)[0] || {};
    let st = null, setup = '';
    try {
      const { data, error } = await sb.rpc('push_stats');
      if (error) throw error;
      st = data;
      if (!st.ready) {
        const r = await sb.functions.invoke('push', { body: { action: 'init' } });
        if (r.error) setup = 'function';
        else { const again = await sb.rpc('push_stats'); st = again.data || st; }
      }
    } catch (err) { setup = 'sql'; }

    if (setup) {
      main.innerHTML = `
        <div class="adm-head"><div><h2>התראות לטלפון</h2><p>עוד צעד אחד של הגדרה בענן.</p></div></div>
        <div class="adm-card adm-group adm-group--flat"><p>${setup === 'sql' ? 'צריך להריץ פעם אחת את קובץ ההגדרה של ההתראות ב-Supabase.' : 'צריך להתקין פעם אחת את שירות השליחה (push) ב-Supabase.'} בקשו מ-Claude, והוא ידריך אתכם.</p></div>`;
      return;
    }

    const when = d => new Date(d).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
    main.innerHTML = `
      <div class="adm-head"><div><h2>התראות לטלפון</h2><p>הודעה קצרה שמגיעה לכל מי שהפעיל התראות באתר או באפליקציה.</p></div></div>
      <div class="adm-stats">
        <div class="adm-stat adm-stat--2"><b>${esc(st.total)}</b><span>רשומים להתראות</span></div>
        <div class="adm-stat adm-stat--1"><b>${esc(st.week)}</b><span>הצטרפו השבוע</span></div>
        <div class="adm-stat adm-stat--0"><b>${esc((st.log || []).length)}</b><span>התראות אחרונות</span></div>
      </div>
      <p class="adm-hint adm-push-auto">${st.last_issue ? `ההתראה על גיליון ${esc(st.last_issue)} כבר יצאה. ` : ''}על כל גיליון חדש יוצאת התראה אוטומטית, ברגע שהוא עולה לאתר. כאן אפשר לשלוח גם הודעה מיוחדת.</p>
      <form class="adm-card adm-group adm-group--flat" data-push-form>
        <h3>שליחת התראה</h3>
        ${field('כותרת', `<input name="title" maxlength="60" required value="${esc(latest.num ? pushText(latest).title : 'הגיליון החדש כבר כאן!')}">`, 'עד 60 תווים. זה מה שרואים בגדול.')}
        ${field('טקסט', `<input name="body" maxlength="150" value="${esc(latest.num ? pushText(latest).body : 'לחצו לדפדוף בגיליון החדש')}">`)}
        ${field('לאן מגיעים בלחיצה', `<select name="url" class="adm-select"><option value="/?source=push#gilayon-new">הגיליון החדש (נפתח לדפדוף)</option><option value="/?source=push#articles">הכתבות</option><option value="/?source=push">דף הבית</option></select>`)}
        <button class="adm-btn adm-btn--yellow" type="submit" ${st.total ? '' : 'disabled'}>שליחה ל-${esc(st.total)} רשומים</button>
        ${st.total ? '' : '<p class="adm-hint">עוד אין רשומים. ברגע שמישהו יפעיל התראות, הוא יופיע כאן.</p>'}
      </form>
      ${(st.log || []).length ? `<div class="adm-leads">${st.log.map(l => `
        <article class="adm-card adm-item"><div class="adm-item__text"><b>${esc(l.title)}</b><small>${esc(when(l.sent_at))} · הגיע ל-${esc(l.ok)} מתוך ${esc(l.total)}</small></div></article>`).join('')}</div>` : ''}`;

    const form = main.querySelector('[data-push-form]');
    form.onsubmit = async e => {
      e.preventDefault();
      const f = form.elements;
      if (!confirm(`לשלוח את ההתראה "${f.title.value}" ל-${st.total} רשומים?`)) return;
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'שולח...';
      try {
        const { data, error } = await sb.functions.invoke('push', { body: { action: 'send', title: f.title.value, body: f.body.value, url: f.url.value, issue: latest.num || null } });
        if (error || !data || data.error) throw new Error((data && data.error) || 'השליחה נכשלה');
        toast(`נשלח! ההתראה הגיעה ל-${data.sent} טלפונים.`);
        viewPush(main);
      } catch (err) {
        toast(err.message || 'השליחה נכשלה. נסו שוב.', true);
        btn.disabled = false; btn.textContent = `שליחה ל-${st.total} רשומים`;
      }
    };
  }

  // ---------- לקוחות ----------
  function viewClients(main) {
    const list = readList('data.clients');
    main.innerHTML = `
      <div class="adm-head"><div><h2>הלקוחות שלנו</h2><p>${list.length} לוגואים באתר. אפשר לשנות את הסדר בחצים, להוסיף ולהסיר. ליד כל לוגו עם קישור רואים כמה פעמים לחצו עליו, כדי להראות ללקוח.</p></div></div>
      <form class="adm-card adm-group adm-group--flat" data-cl-form>
        <h3>הוספת לוגו</h3>
        <div class="adm-row">
          ${field('שם העסק', `<input name="name" required placeholder="למשל: מאפיית השכונה">`)}
          ${field('קישור (לא חובה)', `<input name="link" dir="ltr" placeholder="www.example.co.il או 050-1234567">`, 'כתובת אתר, או מספר טלפון שייפתח בוואטסאפ.')}
        </div>
        <div class="adm-image__actions">
          <label class="adm-btn adm-btn--ghost-dark adm-btn--sm">בחירת לוגו<input type="file" accept="image/*" data-cl-file hidden></label>
          <span class="adm-hint" data-cl-status>עדיף לוגו על רקע שקוף או לבן.</span>
        </div>
        <button class="adm-btn adm-btn--yellow" type="submit">הוספת הלוגו</button>
      </form>
      <div class="adm-leads">${list.map((c, n) => `
        <article class="adm-card adm-item">
          ${okImg(c.logo) ? `<img src="${esc(c.logo)}" alt="" style="object-fit:contain;background:#fff">` : '<span class="adm-item__noimg"></span>'}
          <div class="adm-item__text"><b>${esc(c.name || 'ללא שם')}</b><small dir="ltr" style="display:block;opacity:.7">${esc(c.link || 'אין קישור')}</small><small data-cl-stat="${n}" style="display:block;font-weight:700"></small></div>
          <div class="adm-item__act">
            <button class="adm-link" data-cl-up="${n}" ${n === 0 ? 'disabled' : ''} aria-label="להזיז למעלה">↑</button>
            <button class="adm-link" data-cl-down="${n}" ${n === list.length - 1 ? 'disabled' : ''} aria-label="להזיז למטה">↓</button>
            <button class="adm-link" data-cl-link="${n}">קישור</button>
            <button class="adm-link adm-link--danger" data-cl-del="${n}">הסרה</button>
          </div>
        </article>`).join('')}</div>`;
    // כמה פעמים לחצו על כל לוגו באתר
    if (S.LIVE && sb) sb.rpc('client_clicks_stats').then(({ data, error }) => {
      if (error) return;
      list.forEach((c, n) => {
        const el = main.querySelector(`[data-cl-stat="${n}"]`);
        if (!el || !c.link) return;
        const s = (data || {})[(c.name || '').trim()] || {};
        el.textContent = `לחיצות: ${s.d30 || 0} ב-30 הימים האחרונים · ${s.month || 0} החודש · ${s.total || 0} בסך הכול`;
      });
    });
    const form = main.querySelector('[data-cl-form]');
    let logo = '';
    main.onchange = async e => {
      if (e.target.matches('[data-cl-file]')) { const url = await pickImage(e.target); if (url) { logo = url; main.querySelector('[data-cl-status]').textContent = 'הלוגו מוכן'; } }
    };
    main.onclick = e => {
      const ln = e.target.closest('[data-cl-link]');
      if (ln) {
        const i = Number(ln.dataset.clLink);
        const v = prompt(`קישור ל"${list[i].name || 'הלקוח'}": כתובת אתר, או מספר טלפון לוואטסאפ. להסרת הקישור משאירים ריק.`, list[i].link || '');
        if (v === null) return;
        const next = list.slice(); next[i] = { ...next[i], link: v.trim() };
        if (!next[i].link) delete next[i].link;
        writeList('data.clients', next); viewClients(main); toast('הקישור עודכן. לחצו "שמירה" כדי לפרסם.');
        return;
      }
      const up = e.target.closest('[data-cl-up]'), down = e.target.closest('[data-cl-down]'), del = e.target.closest('[data-cl-del]');
      const move = (i, j) => { const next = list.slice(); [next[i], next[j]] = [next[j], next[i]]; writeList('data.clients', next); viewClients(main); };
      if (up) move(Number(up.dataset.clUp), Number(up.dataset.clUp) - 1);
      if (down) move(Number(down.dataset.clDown), Number(down.dataset.clDown) + 1);
      if (del && confirm('להסיר את הלוגו מהאתר?')) {
        writeList('data.clients', list.filter((_, i) => i !== Number(del.dataset.clDel)));
        viewClients(main); toast('הוסר. לחצו "שמירה" כדי לאשר.');
      }
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (!logo) { toast('צריך לבחור קובץ לוגו', true); return; }
      const link = form.elements.link.value.trim();
      writeList('data.clients', [...list, { name: form.elements.name.value.trim(), logo, ...(link ? { link } : {}) }]);
      viewClients(main); toast('הלוגו נוסף. לחצו "שמירה" כדי לפרסם.');
    };
  }

  // ---------- סרטונים ----------
  function viewVideos(main) {
    const list = readList('data.videos').sort((a, b) => b.num - a.num);
    const nextNum = (list[0] ? Number(list[0].num) : 0) + 1;
    main.innerHTML = `
      <div class="adm-head"><div><h2>סרטונים</h2><p>${list.length} סרטונים באתר. החדש ביותר מופיע ראשון, והכפתור "לסרטון של השבוע" פותח אותו.</p></div></div>
      <form class="adm-card adm-group adm-group--flat" data-vid-form>
        <h3>הוספת סרטון חדש</h3>
        <div class="adm-row">
          ${field('מספר גיליון', `<input name="num" inputmode="numeric" required value="${nextNum}">`)}
          ${field('פרשה או שם', `<input name="title" required placeholder="למשל: פרשת וישב">`)}
          ${field('תאריך', `<input name="date" value="${today()}">`)}
        </div>
        ${field('קישור לקובץ הסרטון (MP4)', `<input name="src" dir="ltr" placeholder="https://...">`, 'מדביקים קישור, או מעלים את הסרטון בכפתור.')}
        <div class="adm-image__actions">
          <label class="adm-btn adm-btn--ghost-dark adm-btn--sm">העלאת סרטון<input type="file" accept="video/mp4,video/*" data-vid-file hidden></label>
          <label class="adm-btn adm-btn--ghost-dark adm-btn--sm">תמונת שער<input type="file" accept="image/*" data-vid-cover hidden></label>
          <span class="adm-hint" data-vid-status></span>
        </div>
        <p class="adm-hint">אפשר גם לשים את הסרטון בתיקיית "חומרים" ולבקש מ-Claude להוסיף אותו. ככה הוא גם מוכן לנגינה מהירה בכל טלפון.</p>
        <button class="adm-btn adm-btn--yellow" type="submit">הוספת הסרטון</button>
      </form>
      <div class="adm-leads">${list.map(v => `
        <article class="adm-card adm-item">
          ${okImg(v.poster) ? `<img src="${esc(v.poster)}" alt="">` : '<span class="adm-item__noimg"></span>'}
          <div class="adm-item__text"><b>גיליון ${esc(v.num)} · ${esc(v.title)}</b><small>${esc(v.date || '')}</small></div>
          <div class="adm-item__act"><button class="adm-link adm-link--danger" data-vid-del="${esc(v.num)}">הסרה</button></div>
        </article>`).join('')}</div>`;
    const form = main.querySelector('[data-vid-form]');
    let poster = '';
    const status = t => { main.querySelector('[data-vid-status]').textContent = t; };
    main.onchange = async e => {
      if (e.target.matches('[data-vid-cover]')) { const url = await pickImage(e.target); if (url) { poster = url; status('תמונת השער מוכנה'); } }
      if (e.target.matches('[data-vid-file]') && e.target.files[0]) {
        const file = e.target.files[0];
        if (file.size > 45 * 1024 * 1024) { toast('הסרטון גדול מ-45MB', true); return; }
        status('מעלה את הסרטון...');
        try { form.elements.src.value = await api.uploadFile('video-' + form.elements.num.value, file); status('הסרטון עלה'); }
        catch (err) { status(''); toast(err.message || 'ההעלאה נכשלה', true); }
      }
    };
    main.onclick = e => {
      const del = e.target.closest('[data-vid-del]');
      if (del && confirm(`להסיר את הסרטון של גיליון ${del.dataset.vidDel} מהאתר? הקובץ עצמו נשאר בתיקייה.`)) {
        writeList('data.videos', list.filter(v => String(v.num) !== del.dataset.vidDel));
        writeList('data.videos_deleted', [...new Set([...readList('data.videos_deleted').map(String), del.dataset.vidDel])]);
        viewVideos(main); toast('הוסר. לחצו "שמירה" כדי לאשר.');
      }
    };
    form.onsubmit = e => {
      e.preventDefault();
      const f = form.elements;
      const num = Number(f.num.value);
      if (!num) { toast('חסר מספר גיליון', true); return; }
      if (list.some(v => Number(v.num) === num)) { toast('כבר יש סרטון לגיליון הזה', true); return; }
      const src = f.src.value.trim();
      if (!/^https:\/\//.test(src)) { toast('צריך קישור לסרטון שמתחיל ב-https://, או להעלות את הסרטון', true); return; }
      writeList('data.videos', [{ num, title: f.title.value.trim(), date: f.date.value.trim(), src, poster }, ...list]);
      viewVideos(main); toast('הסרטון נוסף. לחצו "שמירה" כדי לפרסם.');
    };
  }

  // ---------- טקסטים ----------
  const isSetting = k => k.startsWith('contact.') || k.startsWith('seo.') || k.startsWith('theme.') || k.startsWith('brand.');

  function fieldHtml(f) {
    const value = f.key in dirty ? (dirty[f.key] ?? S.defaults[f.key]) : S.current(f.key);
    const long = f.type === 'long' || f.type === 'list' || String(value).length > 70;
    const input = long
      ? `<textarea data-key="${esc(f.key)}" rows="${f.type === 'list' ? 3 : 2}">${esc(value)}</textarea>`
      : `<input data-key="${esc(f.key)}" value="${esc(value)}">`;
    const changed = S.current(f.key) !== S.defaults[f.key];
    return `<label class="adm-field"><span>${esc(f.label)}${changed ? ' <i class="adm-dot" title="שונה מהמקור"></i>' : ''}</span>
      <div class="adm-field__row">${input}<button type="button" class="adm-reset" data-reset="${esc(f.key)}" title="חזרה לטקסט המקורי" aria-label="חזרה לטקסט המקורי">↺</button></div></label>`;
  }

  function bindFields(main) {
    main.oninput = e => {
      const el = e.target.closest('[data-key]');
      if (el) markDirty(el.dataset.key, el.value);
    };
    main.onclick = e => {
      const r = e.target.closest('[data-reset]');
      if (!r) return;
      const key = r.dataset.reset;
      const el = main.querySelector(`[data-key="${CSS.escape(key)}"]`);
      if (el) el.value = S.defaults[key] ?? '';
      markDirty(key, null);
    };
  }

  function viewTexts(main) {
    const groups = new Map();
    fields().filter(f => f.type !== 'image' && !isSetting(f.key)).forEach(f => {
      if (!groups.has(f.section)) groups.set(f.section, []);
      groups.get(f.section).push(f);
    });
    main.innerHTML = `
      <div class="adm-head"><div><h2>טקסטים</h2><p>כל טקסט באתר. משנים, רואים את השינוי באתר מאחור, ושומרים.</p></div></div>
      ${[...groups].map(([section, list], i) => `
        <details class="adm-card adm-group" ${i === 0 ? 'open' : ''}>
          <summary><b>${esc(section)}</b><span>${list.length} שדות</span></summary>
          <div class="adm-group__body">${list.map(fieldHtml).join('')}</div>
        </details>`).join('')}`;
    bindFields(main);
  }

  // ---------- לוגו ותמונות ----------
  function viewImages(main) {
    const list = fields().filter(f => f.type === 'image');
    const tips = { 'brand.logo': 'עדיף קובץ PNG עם רקע שקוף, ברוחב של 400 פיקסלים לפחות.', 'hero.image': 'תמונה ריבועית, ברוחב של 1200 פיקסלים לפחות.' };
    main.innerHTML = `
      <div class="adm-head"><div><h2>לוגו ותמונות</h2><p>מחליפים בלחיצה, והאתר מתעדכן מיד.</p></div></div>
      <div class="adm-images">
        ${list.map(f => {
          const src = S.current(f.key);
          return `<div class="adm-card adm-image">
            <div class="adm-image__preview ${f.key === 'brand.logo' ? 'adm-image__preview--logo' : ''}">${src ? `<img src="${esc(src)}" alt="">` : '<span>עוד אין תמונה</span>'}</div>
            <b>${esc(f.label)}</b>
            <p>${esc(tips[f.key] || '')}</p>
            <div class="adm-image__actions">
              <label class="adm-btn adm-btn--yellow adm-btn--sm">העלאת תמונה<input type="file" accept="image/*" data-upload="${esc(f.key)}" hidden></label>
              <button class="adm-link" data-img-reset="${esc(f.key)}">חזרה למקור</button>
            </div>
          </div>`;
        }).join('')}
      </div>`;

    main.onchange = async e => {
      const input = e.target.closest('[data-upload]');
      if (!input || !input.files[0]) return;
      const file = input.files[0];
      if (!file.type.startsWith('image/')) { toast('זה לא קובץ תמונה', true); return; }
      if (file.size > 8 * 1024 * 1024) { toast('התמונה גדולה מ-8MB. נסו תמונה קטנה יותר.', true); return; }
      toast('מעלה...');
      try {
        const url = await api.uploadImage(input.dataset.upload, file);
        await api.saveContent({ [input.dataset.upload]: url });
        S.preview(input.dataset.upload, url);
        viewImages(main);
        toast('התמונה הוחלפה');
      } catch (err) { toast(err.message || 'ההעלאה נכשלה', true); }
    };
    main.onclick = async e => {
      const r = e.target.closest('[data-img-reset]');
      if (!r) return;
      try {
        await api.saveContent({ [r.dataset.imgReset]: null });
        S.preview(r.dataset.imgReset, null);
        viewImages(main);
        toast('חזרנו לתמונה המקורית');
      } catch { toast('לא הצלחנו לשמור', true); }
    };
  }

  // ---------- פרטי קשר וצבעים ----------
  function viewSettings(main) {
    const all = fields();
    const pick = keys => keys.map(k => all.find(f => f.key === k)).filter(Boolean);
    const contact = pick(['brand.name', 'brand.tagline', 'contact.phone', 'contact.whatsapp', 'contact.wa_message', 'contact.wa_group']);
    const seo = pick(['seo.title', 'seo.description']);
    const colors = [['theme.ink', 'צבע כהה (רקעים וכותרות)'], ['theme.blue', 'צבע משני'], ['theme.yellow', 'צבע הדגשה (כפתורים)'], ['theme.teal', 'צבע הדגשה משני']];
    main.innerHTML = `
      <div class="adm-head"><div><h2>פרטי קשר וצבעים</h2><p>הטלפון והוואטסאפ מתעדכנים בכל הכפתורים באתר.</p></div></div>
      <section class="adm-card adm-group adm-group--flat"><h3>פרטי העסק</h3>${contact.map(fieldHtml).join('')}</section>
      <section class="adm-card adm-group adm-group--flat"><h3>גוגל ושיתוף</h3>${seo.map(fieldHtml).join('')}</section>
      <section class="adm-card adm-group adm-group--flat"><h3>צבעים</h3>
        <div class="adm-colors">
          ${colors.map(([k, label]) => `<label class="adm-color"><input type="color" data-key="${k}" value="${esc(S.current(k) || '#000000')}"><span>${label}</span><button type="button" class="adm-reset" data-reset="${k}" title="חזרה לצבע המקורי" aria-label="חזרה לצבע המקורי">↺</button></label>`).join('')}
        </div>
      </section>`;
    bindFields(main);
  }

  // ---------- הפעלה ----------
  if (!S.LIVE) {
    seedDemo();
    renderApp();
    return;
  }
  root.innerHTML = '<div class="adm-login"><p class="adm-empty">טוען...</p></div>';
  try {
    await loadScript(SUPABASE_JS);
    sb = window.supabase.createClient(S.CFG.supabaseUrl, S.CFG.supabaseKey);
  } catch {
    root.innerHTML = '<div class="adm-login"><p class="adm-empty">לא הצלחנו להתחבר. בדקו את החיבור לאינטרנט ונסו שוב.</p></div>';
    return;
  }
  const linkError = /error_description=/.test(location.hash);
  const { data } = await sb.auth.getSession();
  if (data.session) renderApp();
  else renderLogin(linkError ? 'הקישור מהמייל כבר לא בתוקף. בקשו כאן קישור חדש, והשתמשו רק בקישור האחרון שהגיע.' : '');
  if (/(access_token|error_description)=/.test(location.hash)) history.replaceState(null, '', location.pathname + '?admin');
  sb.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session && !root.querySelector('.adm-top')) renderApp();
  });
})();
