// שליחת התראות לטלפון (Web Push) לכל מי שנרשם באפליקציה של יהדות בשרון.
// מותקן ב-Supabase > Edge Functions בשם push. רק מנהל האתר, או מי שמחזיק במפתח השליחה האוטומטית, יכול להפעיל אותו.
// המפתחות נוצרים כאן בפעם הראשונה ונשמרים במסד הנתונים. אין צורך להגדיר שום סוד.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const SUBJECT = 'https://yahadut-basharon.co.il';
const ALLOWED = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;

const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const concat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };

export async function genKeys() {
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', k.privateKey);
  const pub = await crypto.subtle.exportKey('raw', k.publicKey);
  return { pub: b64u(pub), jwk: JSON.stringify({ kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y, d: jwk.d }) };
}

async function vapidHeader(endpoint, keys) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT })));
  const key = await crypto.subtle.importKey('jwk', JSON.parse(keys.jwk), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head + '.' + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${keys.pub}`;
}

async function hkdf(salt, ikm, info, bytes) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, bytes * 8));
}

// הצפנה לפי התקן (RFC 8291, aes128gcm)
export async function encrypt(sub, payload) {
  const uaPublic = unb64u(sub.p256dh);
  const authSecret = unb64u(sub.auth);
  const local = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', local.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, local.privateKey, 256));
  const ikm = await hkdf(authSecret, shared, concat(enc.encode('WebPush: info\0'), uaPublic, asPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const plain = concat(enc.encode(payload), new Uint8Array([2]));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, plain));
  const rs = new Uint8Array([0, 0, 16, 0]);
  return concat(salt, rs, new Uint8Array([asPublic.length]), asPublic, cipher);
}

export async function sendOne(sub, payload, keys) {
  if (!ALLOWED.test(sub.endpoint)) return { status: 0, gone: true };
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: await vapidHeader(sub.endpoint, keys),
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: '86400',
      Urgency: 'normal'
    },
    body: await encrypt(sub, payload)
  });
  const text = res.ok ? '' : (await res.text()).slice(0, 200);
  return { status: res.status, gone: res.status === 404 || res.status === 410, text };
}

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function handle(req) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const base = Deno.env.get('SUPABASE_URL');
  const auth = req.headers.get('Authorization') || '';
  const apikey = req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY') || '';
  const rpc = async (name, args = {}) => {
    const r = await fetch(`${base}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey, ...(auth ? { Authorization: auth } : {}), 'Content-Type': 'application/json' },
      body: JSON.stringify(args)
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`${name}: ${r.status} ${t.slice(0, 200)}`);
    return t ? JSON.parse(t) : null;
  };
  try {
    const body = await req.json().catch(() => ({}));
    // שליחה אוטומטית (כשגיליון חדש עולה לאתר) מגיעה עם מפתח שליחה במקום כניסת מנהל
    const token = typeof body.token === 'string' && body.token.length >= 30 ? body.token : null;
    const tk = token ? { p_token: token } : {};
    if (!token && !(await rpc('is_admin'))) return json({ error: 'רק מנהל האתר יכול לשלוח התראות' }, 403);
    let data = await rpc('push_admin_data', tk);
    if (!data || !data.config) {
      if (token) return json({ error: 'צריך לפתוח פעם אחת את לשונית ההתראות באזור הניהול' }, 400);
      const k = await genKeys();
      await rpc('push_set_keys', { p_public: k.pub, p_private: k.jwk });
      data = await rpc('push_admin_data');
    }
    const keys = { pub: data.config.public_key, jwk: data.config.private_jwk };
    const subs = data.subs || [];
    if (body.action !== 'send' && body.action !== 'auto') return json({ ok: true, total: subs.length });

    const issue = Number(body.issue) > 0 ? Number(body.issue) : null;
    // אוטומטי: שולחים רק פעם אחת על כל גיליון
    if (body.action === 'auto') {
      if (!issue) return json({ error: 'חסר מספר גיליון' }, 400);
      if (Number(data.config.last_issue || 0) >= issue) return json({ ok: true, skipped: true, total: subs.length, sent: 0 });
    }

    const title = String(body.title || '').trim().slice(0, 80);
    const text = String(body.body || '').trim().slice(0, 200);
    const url = /^\/[^\s]*$/.test(body.url || '') ? body.url : '/?source=push';
    if (!title) return json({ error: 'חסרה כותרת להתראה' }, 400);
    const payload = JSON.stringify({ title, body: text, url, tag: 'yb-' + Date.now() });

    let ok = 0; const gone = []; const errors = [];
    for (let i = 0; i < subs.length; i += 25) {
      const part = subs.slice(i, i + 25);
      const results = await Promise.all(part.map(s => sendOne(s, payload, keys).catch(e => ({ status: -1, text: String(e) }))));
      results.forEach((r, j) => {
        if (r.status >= 200 && r.status < 300) ok++;
        else if (r.gone) gone.push(part[j].endpoint);
        else if (errors.length < 5) errors.push(`${r.status} ${r.text || ''}`);
      });
    }
    if (gone.length) await rpc('push_remove', { p_endpoints: gone, ...tk });
    await rpc('push_log_add', { p_title: title, p_body: text, p_total: subs.length, p_ok: ok, p_removed: gone.length, p_issue: issue, ...tk });
    return json({ ok: true, total: subs.length, sent: ok, removed: gone.length, errors });
  } catch (e) {
    return json({ error: String(e && e.message || e) }, 500);
  }
}

if (typeof Deno !== 'undefined') Deno.serve(handle);
