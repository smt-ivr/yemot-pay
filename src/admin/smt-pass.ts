// כניסה ישירה מהאזור האישי של SMT (smti.uk/my). האזור האישי חותם על אישור לדקה אחת עבור מערכת אחת,
// וכאן בודקים את החתימה עם המפתח הציבורי. מחזיר תשובה באותו מבנה של Google, או null אם זה לא אישור תקף.
const KEY = { kty: 'EC', crv: 'P-256', x: 'cS8LCPNtIqGvd9TpKCvfmXg3ez-x-iOaVzT5OICSp7s', y: 'ksaXK2gLxWAKei11jy9vH6ach5VFfkKWcp8sYiZEcE0' };
const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export async function smtPass(credential: unknown, project: string, clientId?: string) {
  const m = /^smt\.([\w-]+)\.([\w-]+)$/.exec(String(credential || ''));
  if (!m) return null;
  try {
    const key = await crypto.subtle.importKey('jwk', KEY, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, bytes(m[2]!), new TextEncoder().encode(m[1]))) return null;
    const p = JSON.parse(new TextDecoder().decode(bytes(m[1]!)));
    if (p.to !== project || !p.email || !(p.exp * 1000 > Date.now())) return null;
    return { smt: true, email: p.email, email_verified: 'true', name: p.name || '', owner: p.owner === true, aud: clientId, iss: 'accounts.google.com', exp: p.exp };
  } catch (e) { return null; }
}
