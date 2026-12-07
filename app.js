// האפליקציה: התקנה למסך הבית, ושמירת הגיליון האחרון לקריאה בלי אינטרנט
(() => {
  const isAdmin = /[?&]admin/.test(location.search);
  const ua = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isAndroid = /android/i.test(ua);
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|; wv\)/i.test(ua);
  const isMobile = isIOS || isAndroid;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const track = (name) => { try { window.gtag && gtag('event', name); } catch (e) {} };
  const $ = id => document.getElementById(id);

  // ---------- שמירה בטלפון ----------
  if ('serviceWorker' in navigator && !isAdmin && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').then(() => {
        if (standalone()) setTimeout(saveLatest, 4000);
      }).catch(() => {});
    });
  }

  function saveLatest() {
    const P = window.PAPER || {};
    const issues = (P.issues || []).filter(i => i && i.folder && i.pages && !i.label);
    if (!issues.length) return;
    const latest = issues.reduce((a, b) => (Number(b.num) > Number(a.num) ? b : a));
    const urls = [];
    for (let n = 1; n <= Math.min(latest.pages, 80); n++) urls.push(`${latest.folder}/${String(n).padStart(2, '0')}.jpg`);
    (P.articles || []).forEach(a => { if (a && a.img && String(a.issue) === String(latest.num)) urls.push(a.img); });
    performance.getEntriesByType('resource').forEach(r => {
      if (r.name.startsWith(location.origin) && /\.(css|js|png|svg)(\?|$)/.test(r.name)) urls.unshift(r.name);
    });
    navigator.serviceWorker.ready.then(reg => reg.active && reg.active.postMessage({ type: 'save-latest', urls }));
  }

  if (standalone()) { document.documentElement.classList.add('is-app'); track('app_open'); }

  // ---------- התקנה ----------
  let deferred = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
  addEventListener('appinstalled', () => {
    deferred = null;
    track('app_installed');
    hideAll();
    closeHelp();
    toast('האפליקציה הותקנה! תמצאו אותה במסך הבית.');
  });

  function hideAll() {
    document.querySelectorAll('[data-app-install]').forEach(el => { el.hidden = true; });
    const sec = $('app'); if (sec) sec.hidden = true;
    hideBar();
  }

  async function install() {
    track('app_install_click');
    hideBar();
    if (deferred) {
      deferred.prompt();
      try { await deferred.userChoice; } catch (e) {}
      deferred = null;
      return;
    }
    openHelp();
  }

  // ---------- חלון ההסבר ----------
  const SHARE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  const PLUS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  const DOTS_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';

  function steps() {
    if (inApp) {
      return {
        title: 'קודם פותחים בדפדפן',
        list: isIOS
          ? [[DOTS_ICON, 'לחצו על <b>שלוש הנקודות</b> או על כפתור השיתוף, בפינת המסך.'], [SHARE_ICON, 'בחרו <b>פתיחה ב-Safari</b>.'], [PLUS_ICON, 'שם לחצו שוב על <b>התקנת האפליקציה</b>.']]
          : [[DOTS_ICON, 'לחצו על <b>שלוש הנקודות</b> בפינה העליונה.'], [SHARE_ICON, 'בחרו <b>פתיחה ב-Chrome</b> (או "פתיחה בדפדפן").'], [PLUS_ICON, 'שם לחצו שוב על <b>התקנת האפליקציה</b>.']]
      };
    }
    if (isIOS) {
      return {
        title: 'התקנה באייפון, ב-3 לחיצות',
        list: [
          [SHARE_ICON, 'לחצו על <b>כפתור השיתוף</b>. ב-Safari הוא בשורה שבתחתית המסך.'],
          [PLUS_ICON, 'גללו מעט למטה, ובחרו <b>הוספה למסך הבית</b>.'],
          ['<b class="app-help__num">✓</b>', 'לחצו <b>הוספה</b> בפינה העליונה. זהו, האייקון כבר במסך הבית.']
        ],
        note: 'לא רואים את האפשרות? פתחו את הדף ב-Safari ונסו שוב.'
      };
    }
    if (isAndroid) {
      return {
        title: 'התקנה באנדרואיד',
        list: [
          [DOTS_ICON, 'לחצו על <b>שלוש הנקודות</b> בפינה העליונה של הדפדפן.'],
          [PLUS_ICON, 'בחרו <b>התקנת אפליקציה</b> או <b>הוספה למסך הבית</b>.'],
          ['<b class="app-help__num">✓</b>', 'אשרו. האייקון יופיע במסך הבית.']
        ]
      };
    }
    return {
      title: 'התקנה במחשב',
      list: [
        [PLUS_ICON, 'בשורת הכתובת למעלה, לחצו על <b>סמל ההתקנה</b> (מסך עם חץ או פלוס).'],
        ['<b class="app-help__num">✓</b>', 'אשרו <b>התקנה</b>. האפליקציה תיפתח בחלון משלה.']
      ],
      note: 'הכי נוח להתקין בטלפון: פתחו שם את yahadut-basharon.co.il'
    };
  }

  let lastFocus = null;
  function openHelp() {
    const box = $('app-help');
    if (!box) return;
    const s = steps();
    $('app-help-title').textContent = s.title;
    $('app-help-list').innerHTML = s.list.map(([icon, text]) => `<li><span class="app-help__ico">${icon}</span><span>${text}</span></li>`).join('');
    const note = $('app-help-note');
    note.textContent = s.note || '';
    note.hidden = !s.note;
    lastFocus = document.activeElement;
    box.hidden = false;
    document.body.classList.add('no-scroll');
    $('app-help-close').focus();
  }
  function closeHelp() {
    const box = $('app-help');
    if (!box || box.hidden) return;
    box.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  // ---------- פס צף בטלפון ----------
  const DISMISS_KEY = 'yb-appbar-closed';
  function barAllowed() {
    if (!isMobile || standalone() || isAdmin) return false;
    const t = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return !t || Date.now() - t > 21 * 864e5;
  }
  function showBar() {
    const bar = $('app-bar');
    if (!bar || !barAllowed()) return;
    if (document.querySelector('.viewer:not([hidden]), .reader:not([hidden]), .reel-modal:not([hidden])')) { setTimeout(showBar, 8000); return; }
    bar.hidden = false;
    requestAnimationFrame(() => bar.classList.add('is-in'));
    document.body.classList.add('has-appbar');
  }
  function hideBar(remember) {
    const bar = $('app-bar');
    if (!bar) return;
    if (remember) localStorage.setItem(DISMISS_KEY, String(Date.now()));
    bar.classList.remove('is-in');
    bar.hidden = true;
    document.body.classList.remove('has-appbar');
  }

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'app-toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('is-in'), 20);
    setTimeout(() => { t.classList.remove('is-in'); setTimeout(() => t.remove(), 400); }, 4200);
  }

  // ---------- התראות על גיליון חדש ----------
  const CFG = window.SITE_CONFIG || {};
  const pushOK = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!CFG.supabaseUrl && !isAdmin;
  const NOTIFY_KEY = 'yb-notify-closed';
  const rpc = (name, args) => fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: CFG.supabaseKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(args || {})
  });
  const toKey = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
  let pushKey = null;

  async function pushState() {
    if (!pushOK || Notification.permission === 'denied') return 'off';
    if (isIOS && !standalone()) return 'off';
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub && Notification.permission === 'granted') return 'on';
      if (!pushKey) { const r = await rpc('push_public_key'); pushKey = r.ok ? await r.json() : null; }
      return pushKey ? 'ask' : 'off';
    } catch (e) { return 'off'; }
  }

  async function subscribe() {
    track('push_click');
    hideNotifyBar();
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { toast('אפשר להפעיל התראות בכל רגע מההגדרות של הטלפון'); return; }
      const reg = await navigator.serviceWorker.ready;
      if (!pushKey) { const r = await rpc('push_public_key'); pushKey = r.ok ? await r.json() : null; }
      if (!pushKey) throw new Error('no key');
      const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(pushKey) });
      const j = sub.toJSON();
      const res = await rpc('push_subscribe', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
      if (!res.ok) throw new Error('save ' + res.status);
      track('push_subscribed');
      drawNotify('on');
      toast('מעולה! נודיע לך כשיוצא גיליון חדש.');
    } catch (e) {
      toast('משהו השתבש. נסו שוב בעוד רגע.');
    }
  }

  function drawNotify(state) {
    const sec = $('notify');
    if (sec) sec.hidden = state !== 'ask';
    if (state !== 'ask') hideNotifyBar();
  }

  function showNotifyBar() {
    const bar = $('notify-bar');
    if (!bar || !standalone()) return;
    const t = Number(localStorage.getItem(NOTIFY_KEY) || 0);
    if (t && Date.now() - t < 14 * 864e5) return;
    if (document.querySelector('.viewer:not([hidden]), .reader:not([hidden]), .reel-modal:not([hidden])')) { setTimeout(showNotifyBar, 8000); return; }
    bar.hidden = false;
    requestAnimationFrame(() => bar.classList.add('is-in'));
    document.body.classList.add('has-appbar');
  }
  function hideNotifyBar(remember) {
    const bar = $('notify-bar');
    if (!bar) return;
    if (remember) localStorage.setItem(NOTIFY_KEY, String(Date.now()));
    bar.classList.remove('is-in');
    bar.hidden = true;
    document.body.classList.remove('has-appbar');
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-push-on]')) { e.preventDefault(); subscribe(); return; }
    if (e.target.closest('#notify-bar-close')) hideNotifyBar(true);
  });
  document.addEventListener('DOMContentLoaded', () => {
    if (!pushOK) return;
    addEventListener('load', async () => {
      const st = await pushState();
      drawNotify(st);
      if (st === 'ask') setTimeout(showNotifyBar, 5000);
    });
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (standalone()) { hideAll(); return; }
    document.addEventListener('click', e => {
      if (e.target.closest('[data-app-install]')) { e.preventDefault(); install(); return; }
      if (e.target.closest('#app-bar-close')) { hideBar(true); return; }
      if (e.target.closest('#app-help-close') || e.target.id === 'app-help') closeHelp();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeHelp(); });
    if (/[?&]install/.test(location.search)) setTimeout(install, 600);
    else setTimeout(showBar, 7000);
  });
})();
