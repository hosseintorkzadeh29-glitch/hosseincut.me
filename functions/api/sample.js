// Cloudflare Pages Function: POST /api/sample
// 1) honeypot  2) Turnstile server-side check  3) deliver to HosseinTK@hosseincut.me
// Secrets (Pages > Settings > Variables and secrets): TURNSTILE_SECRET, WEB3FORMS_KEY

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const clean = (v, max = 1000) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const isUrl = (v) => { try { const u = new URL(v); return u.protocol === 'http:' || u.protocol === 'https:'; } catch { return false; } };

export async function onRequestPost({ request, env }) {
  let fd;
  try { fd = await request.formData(); } catch { return json({ ok: false, error: 'Bad request.' }, 400); }

  // honeypot: pretend success so bots learn nothing
  if (clean(fd.get('company_site'))) return json({ ok: true });

  const name = clean(fd.get('name'), 120);
  const email = clean(fd.get('email'), 200);
  const page = clean(fd.get('page'), 500);
  const video = clean(fd.get('video'), 500);
  const perMonth = clean(fd.get('per_month'), 60);
  const budget = clean(fd.get('budget'), 60);
  const notes = clean(fd.get('notes'), 3000);

  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !isUrl(page) || !isUrl(video))
    return json({ ok: false, error: 'Please check your name, email and the two links.' }, 400);

  // Turnstile
  const token = clean(fd.get('cf-turnstile-response'), 4096);
  if (!token) return json({ ok: false, error: 'Security check missing. Please try again.' }, 400);
  const ts = new FormData();
  ts.append('secret', env.TURNSTILE_SECRET || '');
  ts.append('response', token);
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) ts.append('remoteip', ip);
  const tsRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: ts });
  const tsJson = await tsRes.json().catch(() => ({}));
  if (!tsJson.success) return json({ ok: false, error: 'Security check failed. Please try again.' }, 400);

  // deliver
  const message = [
    `Name: ${name}`, `Email: ${email}`, `Instagram/website: ${page}`, `Posted reel: ${video}`,
    `Videos per month: ${perMonth || '-'}`, `Monthly budget: ${budget || '-'}`, '', 'Notes:', notes || '-',
  ].join('\n');

  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      access_key: env.WEB3FORMS_KEY,
      subject: `Free sample request from ${name}`,
      from_name: 'hosseincut.me',
      name, email, replyto: email, message,
    }),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.success)
    return json({ ok: false, error: 'Could not send right now. Please email HosseinTK@hosseincut.me or message me on WhatsApp.' }, 502);
  return json({ ok: true });
}

export const onRequest = () => json({ ok: false, error: 'Method not allowed.' }, 405);
