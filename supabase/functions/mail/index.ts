// העיתון במייל, דרך Kit: הרשמה מהאתר, העברת נמענים ושליחת הגיליון.
// מותקן ב-Supabase > Edge Functions בשם mail (בלי Verify JWT, כי גם מבקרים באתר נרשמים דרכו).
// ההרשמה פתוחה לכולם. כל פעולה אחרת מותרת רק למנהל האתר.
// מפתח Kit נשמר בטבלה נעולה, ולעולם לא חוזר לדפדפן.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const env = (k) => Deno.env.get(k) || '';
const KIT = () => env('KIT_API_BASE') || 'https://api.kit.com';
const SYNC_BATCH = 25;

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
class Fail extends Error { constructor(message, status = 400) { super(message); this.status = status; } }

const cleanEmail = (v) => {
  const e = String(v ?? '').trim().toLowerCase();
  return e.length <= 200 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(e) && !e.includes('..') ? e : '';
};
const cleanName = (v) => String(v ?? '').replace(/[\u0000-\u001f<>{}]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
async function sha(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// ---------- מסד הנתונים ----------
function serviceKey() {
  const legacy = env('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  try { return Object.values(JSON.parse(env('SUPABASE_SECRET_KEYS')))[0] || ''; } catch { return ''; }
}
async function db(path, { method = 'GET', body = undefined, prefer = '' } = {}) {
  const key = serviceKey();
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}),
      'Content-Type': 'application/json',
      ...(prefer ? { Prefer: prefer } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const t = await r.text();
  if (r.status === 409) return { conflict: true };
  if (!r.ok) throw new Error(`db ${path.split('?')[0]}: ${r.status} ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}
const config = async () => (await db('mail_config?id=eq.1&select=*'))[0] || null;

// מי שקורא: בודקים מול מסד הנתונים שזה מנהל האתר, ורק אז סומכים על המייל שבכניסה
async function adminEmail(req) {
  const auth = req.headers.get('Authorization') || '';
  if (!auth) return '';
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/rpc/is_admin`, {
    method: 'POST',
    headers: { apikey: req.headers.get('apikey') || env('SUPABASE_ANON_KEY'), Authorization: auth, 'Content-Type': 'application/json' },
    body: '{}'
  });
  if (!r.ok || (await r.json().catch(() => false)) !== true) return '';
  try {
    const part = auth.replace(/^Bearer\s+/i, '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return cleanEmail(JSON.parse(atob(part + '==='.slice((part.length + 3) % 4))).email);
  } catch { return ''; }
}

// ---------- Kit ----------
async function kit(key, path, { method = 'GET', body = undefined } = {}) {
  let r;
  try {
    r = await fetch(KIT() + path, {
      method,
      headers: { 'X-Kit-Api-Key': key, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(20000)
    });
  } catch { return { ok: false, status: 0, data: {}, error: 'אין תשובה מ-Kit' }; }
  const t = await r.text();
  let data = {};
  try { data = t ? JSON.parse(t) : {}; } catch { /* תשובה שאינה JSON, למשל "Retry later" */ }
  const error = r.ok ? '' : (Array.isArray(data.errors) ? data.errors.join(', ') : t).slice(0, 200) || `שגיאה ${r.status}`;
  return { ok: r.ok, status: r.status, data, error };
}
function kitFail(r, what) {
  if (r.status === 401) return new Fail('Kit לא מזהה את המפתח. צריך להדביק מפתח חדש בהגדרות הדיוור.');
  if (r.status === 429) return new Fail('Kit מבקש להאט. חכו דקה ונסו שוב.', 429);
  return new Fail(`${what}: ${r.error}`, 502);
}

// ---------- הרשמה מהאתר ----------
async function signup(req, body) {
  if (body.company) return json({ ok: true }); // מלכודת לרובוטים
  const email = cleanEmail(body.email);
  if (!email) throw new Fail('כתובת המייל לא תקינה');
  if (body.consent !== true) throw new Fail('צריך לאשר קבלת העיתון במייל');
  const cfg = await config();
  if (!cfg || !cfg.form_id) throw new Fail('ההרשמה עוד לא פתוחה', 503);
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const salt = cfg.kit_key.slice(-12);
  const allowed = await db('rpc/mail_hit', { method: 'POST', body: { p_ip: await sha(salt + ip), p_email: await sha(salt + email) } });
  if (!allowed) throw new Fail('יותר מדי ניסיונות. נסו שוב מאוחר יותר.', 429);

  const name = cleanName(body.name);
  // נרשם חדש נכנס כ"ממתין", ו-Kit שולח לו מייל אישור. מי שכבר רשום נשאר כמו שהוא.
  const made = await kit(cfg.kit_key, '/v4/subscribers', { method: 'POST', body: { email_address: email, state: 'inactive', ...(name ? { first_name: name } : {}) } });
  if (!made.ok) throw kitFail(made, 'ההרשמה נכשלה');
  const added = await kit(cfg.kit_key, `/v4/forms/${cfg.form_id}/subscribers`, { method: 'POST', body: { email_address: email, referrer: 'https://yahadut-basharon.co.il/' } });
  if (!added.ok) throw kitFail(added, 'ההרשמה נכשלה');
  await db('mail_contacts?on_conflict=email', {
    method: 'POST', prefer: 'resolution=ignore-duplicates,return=minimal',
    body: [{ email, name: name || null, source: 'site', status: 'synced', synced_at: new Date().toISOString(), consent: 'סימון תיבת אישור בטופס ההרשמה באתר, ואישור במייל דרך Kit' }]
  });
  return json({ ok: true }); // אותה תשובה לכולם, כדי שאי אפשר יהיה לבדוק מי רשום
}

// ---------- מנהל ----------
async function status(me) {
  const cfg = await config();
  if (!cfg) return { ok: true, connected: false, me };
  const [counts, log, acc, active, forms] = await Promise.all([
    db('rpc/mail_counts', { method: 'POST', body: {} }),
    db('mail_log?select=issue,kind,status,subject,content_hash,broadcast_id,created_at&order=created_at.desc&limit=12'),
    kit(cfg.kit_key, '/v4/account'),
    kit(cfg.kit_key, '/v4/subscribers?status=active&per_page=1&include_total_count=true'),
    kit(cfg.kit_key, '/v4/forms?type=embed&per_page=100')
  ]);
  const account = acc.data.account || {};
  return {
    ok: true, connected: acc.ok, me, problem: acc.ok ? '' : kitFail(acc, 'החיבור ל-Kit נכשל').message,
    form_id: cfg.form_id, from_email: cfg.from_email,
    forms: (forms.data.forms || []).map(f => ({ id: f.id, name: f.name })),
    senders: (account.sending_addresses || []).map(a => ({ email: a.email_address, name: a.from_name, status: a.status, verified: a.is_verified })),
    limit: account.plan?.subscriber_limit ?? null,
    active: active.data.pagination?.total_count ?? null,
    counts, log
  };
}

async function setup(body) {
  const old = await config();
  const key = typeof body.key === 'string' && body.key.trim() ? body.key.trim() : old?.kit_key;
  if (!key) throw new Fail('חסר מפתח של Kit');
  const acc = await kit(key, '/v4/account');
  if (!acc.ok) throw kitFail(acc, 'החיבור ל-Kit נכשל');
  const row = { id: 1, kit_key: key, form_id: old?.form_id ?? null, from_email: old?.from_email ?? null, updated_at: new Date().toISOString() };
  if ('form_id' in body) row.form_id = Number(body.form_id) > 0 ? Number(body.form_id) : null;
  if ('from_email' in body) {
    const from = cleanEmail(body.from_email);
    const known = (acc.data.account?.sending_addresses || []).some(a => String(a.email_address).toLowerCase() === from);
    if (from && !known) throw new Fail('הכתובת הזו עוד לא קיימת ב-Kit');
    row.from_email = from || null;
  }
  await db('mail_config?on_conflict=id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: row });
  return { ok: true };
}

async function importContacts(body) {
  const consent = String(body.consent ?? '').trim().slice(0, 500);
  if (consent.length < 3) throw new Fail('צריך לכתוב איך האנשים אישרו לקבל את העיתון');
  const list = Array.isArray(body.contacts) ? body.contacts.slice(0, 500) : [];
  const rows = new Map();
  for (const c of list) {
    const email = cleanEmail(c && c.email);
    if (email) rows.set(email, { email, name: cleanName(c.name) || null, source: 'import', status: 'pending', consent });
  }
  if (!rows.size) return { ok: true, added: 0, existing: 0 };
  const added = await db('mail_contacts?on_conflict=email&select=email', { method: 'POST', prefer: 'resolution=ignore-duplicates,return=representation', body: [...rows.values()] });
  return { ok: true, added: added.length, existing: rows.size - added.length };
}

// מעבירים קבוצה קטנה בכל פעם. הדפדפן קורא שוב עד שנגמר, ואפשר לעצור ולהמשיך בכל רגע.
async function sync(cfg, body) {
  const size = Math.min(SYNC_BATCH, Math.max(1, Math.floor(Number(body.max)) || SYNC_BATCH));
  const batch = await db(`mail_contacts?status=eq.pending&select=email,name&order=created_at,email&limit=${size}`);
  let done = 0, failed = 0, slow = false;
  for (let i = 0; i < batch.length && !slow; i += 5) {
    await Promise.all(batch.slice(i, i + 5).map(async c => {
      const r = await kit(cfg.kit_key, '/v4/subscribers', { method: 'POST', body: { email_address: c.email, state: 'active', ...(c.name ? { first_name: c.name } : {}) } });
      const where = `mail_contacts?email=eq.${encodeURIComponent(c.email)}`;
      const state = r.data.subscriber?.state;
      if (r.ok && state && state !== 'active') {
        // Kit לא מפעיל מחדש מי שהסיר את עצמו, וטוב שכך
        const why = state === 'inactive' ? 'עוד לא אישר את ההרשמה במייל' : state === 'bounced' ? 'המיילים אליו חוזרים' : 'הסיר את עצמו מהרשימה';
        failed++; await db(where, { method: 'PATCH', prefer: 'return=minimal', body: { status: 'error', error: why } });
      }
      else if (r.ok) { done++; await db(where, { method: 'PATCH', prefer: 'return=minimal', body: { status: 'synced', error: null, synced_at: new Date().toISOString() } }); }
      else if (r.status === 422 || r.status === 400) { failed++; await db(where, { method: 'PATCH', prefer: 'return=minimal', body: { status: 'error', error: r.error } }); }
      else if (r.status === 429 || r.status === 0 || r.status >= 500) slow = true; // נשאר בתור לפעם הבאה
      else throw kitFail(r, 'ההעברה ל-Kit נעצרה');
    }));
  }
  const counts = await db('rpc/mail_counts', { method: 'POST', body: {} });
  return { ok: true, done, failed, slow, counts };
}

// ---------- ניהול הרשימה ----------
async function listContacts(body) {
  const PAGE = 30;
  const q = String(body.q ?? '').replace(/[,()"*%\\\u0000-\u001f]/g, ' ').trim().slice(0, 100);
  const from = Math.max(0, Math.floor(Number(body.from)) || 0);
  const find = q ? `&or=${encodeURIComponent(`(email.ilike."*${q}*",name.ilike."*${q}*")`)}` : '';
  const rows = await db(`mail_contacts?select=email,name,source,status,error${find}&order=created_at.desc,email&offset=${from}&limit=${PAGE + 1}`);
  return { ok: true, rows: rows.slice(0, PAGE), more: rows.length > PAGE };
}

// מסירים קודם ב-Kit ורק אז מהרשימה, כדי שמי שנמחק לא ימשיך לקבל מיילים
async function removeContact(body) {
  const email = cleanEmail(body.email);
  if (!email) throw new Fail('כתובת המייל לא תקינה');
  const cfg = await config();
  if (cfg) {
    const r = await kit(cfg.kit_key, `/v4/subscribers?status=all&email_address=${encodeURIComponent(email)}`);
    if (!r.ok) throw kitFail(r, 'ההסרה נכשלה');
    const sub = (r.data.subscribers || []).find(s => String(s.email_address).toLowerCase() === email);
    if (sub && (sub.state === 'active' || sub.state === 'inactive')) {
      const off = await kit(cfg.kit_key, `/v4/subscribers/${Number(sub.id)}/unsubscribe`, { method: 'POST', body: {} });
      if (!off.ok) throw kitFail(off, 'ההסרה נכשלה');
    }
  }
  await db(`mail_contacts?email=eq.${encodeURIComponent(email)}`, { method: 'DELETE', prefer: 'return=minimal' });
  return { ok: true };
}

// מוחקים רק את מה שהגיע מקובץ ועוד לא עבר ל-Kit. מי שנרשם באתר נשאר.
async function clearWaiting() {
  const count = async () => { const c = await db('rpc/mail_counts', { method: 'POST', body: {} }); return c.pending + c.error; };
  const before = await count();
  await db('mail_contacts?source=eq.import&status=in.(pending,error)', { method: 'DELETE', prefer: 'return=minimal' });
  return { ok: true, removed: before - await count() };
}

function letter(body) {
  const issue = Number(body.issue);
  const subject = String(body.subject ?? '').replace(/\s+/g, ' ').trim().slice(0, 150);
  const preview = String(body.preview ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);
  const html = String(body.html ?? '');
  if (!(issue > 0)) throw new Fail('חסר מספר גיליון');
  if (!subject) throw new Fail('חסרה כותרת למייל');
  if (html.length < 200 || html.length > 100000) throw new Fail('תוכן המייל לא תקין');
  if (!html.includes('{{ unsubscribe_url }}')) throw new Fail('חסר קישור להסרה מהרשימה');
  return { issue, subject, preview, html };
}
const payload = (cfg, m, filter, sendAt) => ({
  subject: m.subject, preview_text: m.preview, content: m.html, description: `גיליון ${m.issue}`,
  public: false, published_at: new Date().toISOString(), email_address: cfg.from_email, send_at: sendAt, subscriber_filter: filter
});

// קודם טיוטה, ורק אחר כך תזמון. כך תקלה באמצע משאירה טיוטה, ולא שולחת פעמיים.
async function deliver(cfg, m, filter, row) {
  const log = (patch) => db(`mail_log?id=eq.${row.id}`, { method: 'PATCH', prefer: 'return=minimal', body: patch });
  let id = row.broadcast_id;
  if (id) {
    const now = await kit(cfg.kit_key, `/v4/broadcasts/${id}`);
    if (now.status === 404) id = null;
    else if (!now.ok) throw kitFail(now, 'לא הצלחנו לבדוק מה מצב השליחה');
    else if (now.data.broadcast?.send_at) { await log({ status: 'sent' }); return { ok: true, already: true }; }
  }
  if (!id) {
    const made = await kit(cfg.kit_key, '/v4/broadcasts', { method: 'POST', body: payload(cfg, m, filter, null) });
    id = made.data.broadcast?.id;
    if (!made.ok || !id) { await db(`mail_log?id=eq.${row.id}`, { method: 'DELETE', prefer: 'return=minimal' }); throw kitFail(made, 'המייל לא נשלח'); }
    await log({ broadcast_id: id });
  }
  const sent = await kit(cfg.kit_key, `/v4/broadcasts/${id}`, { method: 'PUT', body: payload(cfg, m, filter, new Date().toISOString()) });
  if (sent.ok && sent.data.broadcast?.send_at) { await log({ status: 'sent' }); return { ok: true }; }
  if (sent.status === 0 || sent.status >= 500) throw new Fail('Kit לא ענה, ולא ברור אם המייל יצא. חכו 3 דקות ולחצו שוב: המערכת תבדוק קודם, ולא תשלח פעמיים.', 502);
  await log({ claimed_at: '2000-01-01T00:00:00Z' });
  throw kitFail(sent, 'המייל לא נשלח');
}

const needSender = (cfg) => { if (!cfg.from_email) throw new Fail('צריך לבחור בהגדרות הדיוור מאיזו כתובת שולחים'); };

async function sendTest(cfg, body, me) {
  const m = letter(body);
  needSender(cfg);
  if (!me) throw new Fail('לא מצאנו את המייל שלך. צאו והיכנסו שוב.');
  // תגית משלו לכל מנהל, כדי שמייל הניסיון יגיע רק אליו
  const tag = await kit(cfg.kit_key, '/v4/tags', { method: 'POST', body: { name: `ניסיון מהאתר ${(await sha(me)).slice(0, 8)}` } });
  const tagId = tag.data.tag?.id;
  if (!tag.ok || !tagId) throw kitFail(tag, 'מייל הניסיון לא נשלח');
  const sub = await kit(cfg.kit_key, '/v4/subscribers', { method: 'POST', body: { email_address: me, state: 'active' } });
  if (!sub.ok) throw kitFail(sub, 'מייל הניסיון לא נשלח');
  if (sub.data.subscriber?.state !== 'active') throw new Fail(`הכתובת ${me} לא פעילה ב-Kit, ולכן לא תקבל מיילים. צריך להפעיל אותה שם.`);
  const tagged = await kit(cfg.kit_key, `/v4/tags/${tagId}/subscribers`, { method: 'POST', body: { email_address: me } });
  if (!tagged.ok) throw kitFail(tagged, 'מייל הניסיון לא נשלח');
  const [row] = await db('mail_log?select=*', { method: 'POST', prefer: 'return=representation', body: { issue: m.issue, kind: 'test', subject: m.subject, content_hash: await sha(m.subject + '\n' + m.preview + '\n' + m.html) } });
  await deliver(cfg, m, [{ all: [{ type: 'tag', ids: [tagId] }] }], row);
  return { ok: true, to: me };
}

async function sendAll(cfg, body) {
  const m = letter(body);
  needSender(cfg);
  const hash = await sha(m.subject + '\n' + m.preview + '\n' + m.html);
  const tested = await db(`mail_log?kind=eq.test&status=eq.sent&issue=eq.${m.issue}&content_hash=eq.${hash}&select=id&limit=1`);
  if (!tested.length) throw new Fail('קודם שולחים מייל ניסיון עם בדיוק אותו תוכן');
  let row;
  const made = await db('mail_log?select=*', { method: 'POST', prefer: 'return=representation', body: { issue: m.issue, kind: 'all', subject: m.subject, content_hash: hash } });
  if (!made.conflict) row = made[0];
  else {
    const [old] = await db(`mail_log?kind=eq.all&issue=eq.${m.issue}&select=*`);
    if (old?.status === 'sent') throw new Fail(`גיליון ${m.issue} כבר נשלח לכולם`, 409);
    // ניסיון קודם נתקע באמצע: ממשיכים אותו, אבל רק אחרי שתי דקות, ורק אחד בכל פעם
    const before = new Date(Date.now() - 120000).toISOString();
    const claimed = await db(`mail_log?kind=eq.all&status=eq.draft&issue=eq.${m.issue}&claimed_at=lt.${before}&select=*`, {
      method: 'PATCH', prefer: 'return=representation', body: { claimed_at: new Date().toISOString(), subject: m.subject, content_hash: hash }
    });
    if (!claimed.length) throw new Fail('השליחה כבר בעבודה. חכו 3 דקות ובדקו שוב.', 409);
    row = claimed[0];
  }
  return await deliver(cfg, m, [], row);
}

export async function handle(req) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    if (req.method !== 'POST') throw new Fail('לא נתמך', 405);
    const body = await req.json().catch(() => ({}));
    if (body.action === 'signup') return await signup(req, body);

    const me = await adminEmail(req);
    if (!me) throw new Fail('רק מנהל האתר יכול לעשות את זה', 403);
    if (body.action === 'status') return json(await status(me));
    if (body.action === 'setup') return json(await setup(body));
    if (body.action === 'import') return json(await importContacts(body));
    if (body.action === 'list') return json(await listContacts(body));
    if (body.action === 'remove') return json(await removeContact(body));
    if (body.action === 'clear') return json(await clearWaiting());
    if (body.action === 'retry') {
      await db('mail_contacts?status=eq.error', { method: 'PATCH', prefer: 'return=minimal', body: { status: 'pending', error: null } });
      return json({ ok: true });
    }
    const cfg = await config();
    if (!cfg) throw new Fail('עוד לא חיברתם את Kit');
    if (body.action === 'sync') return json(await sync(cfg, body));
    if (body.action === 'test') return json(await sendTest(cfg, body, me));
    if (body.action === 'send') return json(await sendAll(cfg, body));
    if (body.action === 'stats') {
      const r = await kit(cfg.kit_key, `/v4/broadcasts/${Number(body.id) || 0}/stats`);
      if (!r.ok) throw kitFail(r, 'אין עדיין נתונים');
      return json({ ok: true, stats: r.data.broadcast?.stats || null });
    }
    throw new Fail('פעולה לא מוכרת');
  } catch (e) {
    if (e instanceof Fail) return json({ error: e.message }, e.status);
    console.error(String(e && e.message || e));
    return json({ error: 'משהו השתבש. נסו שוב בעוד רגע.' }, 500);
  }
}

if (typeof Deno !== 'undefined' && Deno.serve) Deno.serve(handle);
