const buckets = new Map();

const PATH_LABELS = {
  urgent: 'Urgent Sydney C-Bus or Dynalite fault',
  remote: 'National remote programming or commissioning',
  commercial: 'Commercial DALI, RAPIX or emergency lighting',
  facilities: 'Car-park, strata or facilities lighting',
  smart_home: 'Premium Smart Home Package',
  booking: 'Website service booking',
  // Customer-facing name is "C-Bus Doctor" / "CBus/Dynalite Doctor" — never "Muse".
  'cbus-doctor': 'C-Bus / Dynalite Doctor diagnostic',
  // Kept so older cached Doctor chat JS (path 'muse-diagnostic') still works.
  'muse-diagnostic': 'C-Bus / Dynalite Doctor diagnostic',
  'homepage-inline': 'Homepage inline quote request',
  'pay-online': 'Online payment started',
  contact: 'Contact page enquiry',
  quote: 'Website quote request',
};

function clean(value, max = 2000) {
  return String(value || '').replace(/[<>]/g, '').trim().slice(0, max);
}

function json(res, status, payload) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8').end(JSON.stringify(payload));
}

function allowedOrigin(req) {
  const origin = req.headers.origin;
  const host = req.headers.host || '';
  if (!origin) return true;
  try {
    const url = new URL(origin);
    return url.hostname === host.split(':')[0] || url.hostname.endsWith('.vercel.app') || url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  } catch (error) {
    return false;
  }
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'method_not_allowed' });
  if (!allowedOrigin(req)) return json(res, 403, { ok: false, error: 'origin_not_allowed' });

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (buckets.get(ip) || []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 5) return json(res, 429, { ok: false, error: 'rate_limited' });
  recent.push(now);
  buckets.set(ip, recent);

  const body = req.body || {};
  if (clean(body.website, 200)) return json(res, 200, { ok: true, id: 'accepted' });

  const path = clean(body.path, 40);
  const name = clean(body.name, 120);
  const phone = clean(body.phone, 80);
  const email = clean(body.email, 160);
  const address = clean(body.address, 200);
  const addressType = clean(body.addressType, 40);
  const location = clean(body.location, 160);
  const message = clean(body.message, 3000);
  const sourcePage = clean(body.sourcePage, 500);
  const contactPreference = clean(body.contactPreference, 40);
  const system = clean(body.system, 80);
  const urgency = clean(body.urgency, 40);
  const service = clean(body.service, 120);

  if (!PATH_LABELS[path] || !name || (!phone && !email)) {
    return json(res, 400, { ok: false, error: 'missing_required_details' });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(res, 400, { ok: false, error: 'invalid_email' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.LEAD_FROM_EMAIL;
  const to = process.env.LEAD_TO_EMAIL || 'service@sydneyautomationco.com.au';
  const submissionId = clean(body.submissionId, 120);
  const subject = `SAC lead — ${PATH_LABELS[path]} — ${name}`;
  const text = [
    'New Sydney Automation Co. website enquiry',
    '',
    `Lead path: ${PATH_LABELS[path]}`,
    `Name: ${name}`,
    `Phone: ${phone || 'Not supplied'}`,
    `Email: ${email || 'Not supplied'}`,
    `Visit address: ${address || 'Not supplied'}`,
    `Address type: ${addressType || 'Not supplied'}`,
    `Location: ${location || 'Not supplied'}`,
    `Preferred contact: ${contactPreference || 'Not supplied'}`,
    `System: ${system || 'Not supplied'}`,
    `Urgency: ${urgency || 'Not supplied'}`,
    `Requested service: ${service || 'Not supplied'}`,
    `Details: ${message || 'Not supplied'}`,
    `Source page: ${sourcePage || 'Not supplied'}`,
    `Submission ID: ${submissionId || 'Not supplied'}`,
    `Received: ${new Date().toISOString()}`,
  ].join('\n');

  // FIX (Nov 2026, live 502 lead_delivery_failed): the old 8s per-attempt
  // timeout was too short — a live /api/leads test took 10.4s and both
  // delivery attempts died. FormSubmit answers in ~4-5s from a browser
  // but slower from Vercel, and Resend was tried first and burned the
  // budget. 15s per attempt, FormSubmit first (no API key needed).
  const timeout = () => {
    try {
      return AbortSignal.timeout(15000);
    } catch (error) {
      return undefined;
    }
  };

  let jobDelivered = false;
  const jobSystemUrl = process.env.JOB_SYSTEM_URL;
  const jobSystemToken = process.env.JOB_SYSTEM_INGEST_TOKEN;
  if (jobSystemUrl && jobSystemToken) {
    try {
      const jobResponse = await fetch(`${jobSystemUrl.replace(/\/$/, '')}/api/leads`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${jobSystemToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ path, name, phone, email, address, addressType, location, contactPreference, system, urgency, service, message, sourcePage, submissionId }),
        signal: timeout(),
      });
      const jobResult = await jobResponse.json().catch(() => ({}));
      if (jobResponse.ok && jobResult.ok) {
        jobDelivered = true;
      } else {
        console.error('Job-system lead delivery failed', jobResponse.status);
      }
    } catch (err) {
      console.error('Job-system lead delivery exception', err.message || err);
    }
  }

  // FormSubmit first: it is the channel that is proven to work for this
  // mailbox (the cbus site posts to it directly from the browser).
  try {
    const origin = req.headers.origin || 'https://sydneyautomationco.com.au';
    const referer = req.headers.referer || `${origin.replace(/\/$/, '')}/`;
    const formSubmit = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Origin: origin, Referer: referer, 'User-Agent': 'Sydney-Automation-Co-Leads/1.0' },
      body: JSON.stringify({
        name,
        phone,
        email,
        address,
        addressType,
        location,
        path: PATH_LABELS[path],
        contactPreference,
        system,
        urgency,
        service,
        message,
        sourcePage,
        submissionId,
        _subject: subject,
        _template: 'table',
        _replyto: email || undefined,
        _captcha: 'false',
        _honey: clean(body.website, 200),
      }),
      signal: timeout(),
    });
    const formResult = await formSubmit.json().catch(() => ({}));
    if (formSubmit.ok && String(formResult.success) === 'true') {
      return json(res, 200, { ok: true, id: 'accepted', provider: jobDelivered ? 'job-system+formsubmit' : 'formsubmit' });
    }
    console.error('FormSubmit lead delivery failed', formSubmit.status, formResult.message || '');
    // Retry once as an ordinary form-encoded post — FormSubmit's classic
    // endpoint accepts that even when its ajax/JSON endpoint fails from
    // a serverless IP.
    try {
      const formBody = new URLSearchParams({
        name, phone, email, address, addressType, location,
        path: PATH_LABELS[path], contactPreference, system, urgency,
        service, message, sourcePage, submissionId,
        _subject: subject, _template: 'table', _captcha: 'false',
        _honey: clean(body.website, 200),
      });
      const formRetry = await fetch(`https://formsubmit.co/${encodeURIComponent(to)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: origin, Referer: referer, 'User-Agent': 'Sydney-Automation-Co-Leads/1.0' },
        body: formBody.toString(),
        signal: timeout(),
      });
      if (formRetry.ok) {
        return json(res, 200, { ok: true, id: 'accepted', provider: jobDelivered ? 'job-system+formsubmit-form' : 'formsubmit-form' });
      }
      console.error('FormSubmit form-encoded retry failed', formRetry.status);
    } catch (err) {
      console.error('FormSubmit form-encoded retry exception', err.message || err);
    }
  } catch (err) {
    console.error('FormSubmit lead delivery exception', err.message || err);
  }

  if (apiKey && from) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [to], reply_to: email || undefined, subject, text }),
        signal: timeout(),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok) {
        return json(res, 200, { ok: true, id: result.id || 'accepted', provider: jobDelivered ? 'job-system+resend' : 'resend' });
      }
      console.error('Resend lead delivery failed', response.status);
    } catch (err) {
      console.error('Resend lead delivery exception', err.message || err);
    }
  }

  if (jobDelivered) {
    return json(res, 200, { ok: true, id: 'accepted', provider: 'job-system' });
  }

  console.error('LEAD_DELIVERY_FAILED', JSON.stringify({
    path,
    name,
    phone,
    email,
    address,
    addressType,
    location,
    contactPreference,
    system,
    urgency,
    service,
    message,
    sourcePage,
    submissionId,
    received: new Date().toISOString(),
  }));
  return json(res, 502, { ok: false, error: 'lead_delivery_failed' });
};
