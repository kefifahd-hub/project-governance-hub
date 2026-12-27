import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Records one sign-in for the calling user: timestamp, IP, approximate location
// and a rough browser/OS label. The client calls this once per browser session
// (see LoginTracker). Entries appear under User Access -> Audit Log.

function clientIp(req) {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  const candidate =
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-real-ip') ||
    forwarded.split(',')[0];
  return (candidate || '').trim();
}

function isPrivateIp(ip) {
  return (
    !ip ||
    ip === '::1' ||
    ip.startsWith('127.') ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    ip.startsWith('fd')
  );
}

function countryName(code) {
  if (!code || code === 'XX') return '';
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || '';
  } catch {
    return '';
  }
}

// Two free lookup providers, then Cloudflare's country header as a fallback.
async function lookupLocation(ip, countryHint) {
  const providers = [
    async () => {
      const r = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
        signal: AbortSignal.timeout(5000),
      });
      if (!r.ok) return '';
      const g = await r.json();
      if (!g || g.success === false) return '';
      return [g.city, g.region, g.country].filter(Boolean).join(', ');
    },
    async () => {
      const r = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
        signal: AbortSignal.timeout(5000),
      });
      if (!r.ok) return '';
      const g = await r.json();
      if (!g || g.error) return '';
      return [g.city, g.region, g.country_name].filter(Boolean).join(', ');
    },
  ];
  for (const provider of providers) {
    try {
      const place = await provider();
      if (place) return place;
    } catch {
      // try the next source
    }
  }
  return countryName(countryHint);
}

function browserLabel(ua) {
  const browser = /Edg\//.test(ua) ? 'Edge'
    : /OPR\//.test(ua) ? 'Opera'
    : /Chrome\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari'
    : /Firefox\//.test(ua) ? 'Firefox'
    : 'Browser';
  const os = /iPhone|iPad/.test(ua) ? 'iOS'
    : /Android/.test(ua) ? 'Android'
    : /Mac OS X/.test(ua) ? 'macOS'
    : /Windows/.test(ua) ? 'Windows'
    : /Linux/.test(ua) ? 'Linux'
    : '';
  return os ? `${browser} on ${os}` : browser;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const timezone = typeof body?.timezone === 'string' ? body.timezone : '';

    const ip = clientIp(req);
    const ipPlace = isPrivateIp(ip)
      ? ''
      : await lookupLocation(ip, req.headers.get('cf-ipcountry'));

    // The call can reach us through the platform's edge, so the IP may resolve
    // to a data centre rather than the person. The browser's own timezone is a
    // better "from where", so both are recorded.
    const tzPlace = timezone ? timezone.split('/').pop().replace(/_/g, ' ') : '';

    // Org scope comes from the caller's own PlatformUser row (readable under RLS).
    const membership = await base44.entities.PlatformUser
      .filter({ email: user.email })
      .then((rows) => rows?.[0] || null)
      .catch(() => null);

    // The IP's own country is only shown when there is no device timezone to
    // go by, so a proxied address can't claim the wrong place.
    const ipPart = !ip
      ? 'IP unavailable'
      : ipPlace && !tzPlace ? `IP ${ip} (${ipPlace})` : `IP ${ip}`;

    const details = [
      tzPlace ? `${tzPlace} (device timezone)` : ipPlace,
      ipPart,
      browserLabel(req.headers.get('user-agent') || ''),
    ]
      .filter(Boolean)
      .join(' · ');

    // AuditLog writes are admin-only under RLS; the entry describes the caller
    // themselves, so the elevation is scoped to this single record.
    await base44.asServiceRole.entities.AuditLog.create({
      user_id: user.id,
      user_name: user.full_name || user.email,
      org_id: membership?.org_id || user.org_id || '',
      org_name: membership?.org_name || '',
      timestamp: new Date().toISOString(),
      action: 'Login',
      module: 'Sign-in',
      details,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}