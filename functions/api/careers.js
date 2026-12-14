// POST /api/careers — a job application from the Careers page.
//
// The form sends multipart/form-data: the applicant's details and a CV
// (PDF, DOC or DOCX, at most 4 MB), with an optional cover letter.
//
// Two deliveries, so an application is not lost when one fails:
//   1. An email to the school (CAREERS_EMAIL, else info@shroyalschools.com)
//      with the CV attached, Reply-To set to the applicant.
//   2. A row in career_applications (Postgres), CV kept as base64, so the
//      office can recover it if the email never arrived.
// If neither works the applicant is told plainly to email the CV instead;
// the form never claims success it did not achieve.
//
// Guards: a per-address rate limit, a hidden honeypot field, a size cap,
// and a check of the file's first bytes (not only its name) so that only
// real PDF / Word documents are accepted.
import { json } from '../_lib/http.js';
import { getSql } from '../_lib/db.js';
import { sendEmail } from '../_lib/email.js';
import { checkRateLimit, identityFromRequest } from '../_lib/rate-limit.js';

const MAX_BYTES = 4 * 1024 * 1024;
const FALLBACK = 'info@shroyalschools.com';

const POSITIONS = {
  'teaching-royal-college': 'Teaching: Sultan Hanafi Royal College (secondary)',
  'teaching-nursery-primary': 'Teaching: Sultan Hanafi Nursery & Primary School',
  'quran-islamic-arabic': "Qur'an, Islamic & Arabic Studies",
  'boarding': 'Boarding and pastoral care',
  'administration': 'Administration, bursary and office',
  'support': 'Support staff (facilities, security, kitchen, transport)',
  'other': 'Other / open application',
};

const MSG = {
  en: {
    method: 'Please use the form on the Careers page.',
    rate: 'Several applications have come from this connection already. Please try again later, or email your CV to info@shroyalschools.com.',
    missing: 'Please complete your name, email address, telephone number and the position you are applying for.',
    email: 'Please enter a valid email address.',
    cv: 'Please attach your CV.',
    type: 'Your CV must be a PDF or a Word document (.pdf, .doc or .docx).',
    size: 'Each file must be 4 MB or smaller.',
    consent: 'Please confirm that the school may keep your application on file.',
    failed: 'Your application could not be sent just now. Please email your CV to info@shroyalschools.com, or try again later.',
    ok: 'Thank you. Your application has been received by the school office.',
  },
  ar: {
    method: 'يُرجى استخدام النموذج في صفحة الوظائف.',
    rate: 'وصلت عدة طلبات من هذا الاتصال. يُرجى المحاولة لاحقًا، أو إرسال سيرتك الذاتية إلى info@shroyalschools.com.',
    missing: 'يُرجى إكمال الاسم والبريد الإلكتروني ورقم الهاتف والوظيفة المتقدَّم لها.',
    email: 'يُرجى إدخال بريد إلكتروني صحيح.',
    cv: 'يُرجى إرفاق سيرتك الذاتية.',
    type: 'يجب أن تكون السيرة الذاتية بصيغة PDF أو Word (‎.pdf أو ‎.doc أو ‎.docx).',
    size: 'يجب ألّا يتجاوز حجم كل ملف ٤ ميغابايت.',
    consent: 'يُرجى الموافقة على احتفاظ المدرسة بطلبك.',
    failed: 'تعذّر إرسال طلبك الآن. يُرجى إرسال سيرتك الذاتية إلى info@shroyalschools.com، أو المحاولة لاحقًا.',
    ok: 'شكرًا لك. تسلّم مكتب المدرسة طلبك.',
  },
};

function clean(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// What the file really is, from its first bytes.
function sniff(bytes) {
  if (bytes.length >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return { ext: 'pdf', mime: 'application/pdf' };
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) return { ext: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  if (bytes.length >= 8 && bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) return { ext: 'doc', mime: 'application/msword' };
  return null;
}

function toBase64(bytes) {
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  return btoa(bin);
}

function safeName(name, ext) {
  const base = clean(name, 60).replace(/[^A-Za-z0-9 _-]+/g, '').replace(/\s+/g, '-').replace(/^-+|-+$/g, '') || 'applicant';
  return base + '.' + ext;
}

async function readFile(form, field, t, required) {
  const f = form.get(field);
  if (!f || typeof f === 'string' || !f.size) {
    if (required) return { error: t.cv };
    return { file: null };
  }
  if (f.size > MAX_BYTES) return { error: t.size };
  const bytes = new Uint8Array(await f.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) return { error: t.type };
  return { file: { bytes, kind, size: f.size, original: clean(f.name, 120) } };
}

export async function onRequestPost({ request, env }) {
  let lang = 'en';
  let form;
  try {
    form = await request.formData();
    lang = form.get('lang') === 'ar' ? 'ar' : 'en';
  } catch {
    return json({ ok: false, error: MSG.en.method }, 400);
  }
  const t = MSG[lang];

  // A field people never see; anything in it came from a bot. Answer as
  // if all went well so the bot learns nothing.
  if (clean(form.get('website'), 200)) return json({ ok: true, emailed: true, message: t.ok });

  const rl = await checkRateLimit(env, 'careers', identityFromRequest(request));
  if (!rl.allowed) return json({ ok: false, error: t.rate }, 429);

  const a = {
    name: clean(form.get('name'), 120),
    email: clean(form.get('email'), 160),
    phone: clean(form.get('phone'), 40),
    position: clean(form.get('position'), 40),
    subjects: clean(form.get('subjects'), 200),
    qualification: clean(form.get('qualification'), 200),
    experience: clean(form.get('experience'), 40),
    message: clean(form.get('message'), 3000),
  };
  if (!a.name || !a.email || !a.phone || !POSITIONS[a.position]) return json({ ok: false, error: t.missing }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a.email)) return json({ ok: false, error: t.email }, 400);
  if (form.get('consent') !== 'yes') return json({ ok: false, error: t.consent }, 400);

  const cv = await readFile(form, 'cv', t, true);
  if (cv.error) return json({ ok: false, error: cv.error }, 400);
  const letter = await readFile(form, 'letter', t, false);
  if (letter.error) return json({ ok: false, error: letter.error }, 400);

  const positionLabel = POSITIONS[a.position];
  const cvB64 = toBase64(cv.file.bytes);
  const letterB64 = letter.file ? toBase64(letter.file.bytes) : null;
  let stored = false;
  let emailed = false;

  const sql = getSql(env);
  if (sql) {
    try {
      await sql`CREATE TABLE IF NOT EXISTS career_applications (
        id            SERIAL PRIMARY KEY,
        full_name     TEXT NOT NULL,
        email         TEXT NOT NULL,
        phone         TEXT NOT NULL,
        position      TEXT NOT NULL,
        subjects      TEXT,
        qualification TEXT,
        experience    TEXT,
        message       TEXT,
        lang          TEXT,
        cv_filename   TEXT NOT NULL,
        cv_mime       TEXT NOT NULL,
        cv_base64     TEXT NOT NULL,
        letter_filename TEXT,
        letter_mime   TEXT,
        letter_base64 TEXT,
        status        TEXT NOT NULL DEFAULT 'received',
        emailed       BOOLEAN NOT NULL DEFAULT false,
        created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      const r = await sql`INSERT INTO career_applications
        (full_name, email, phone, position, subjects, qualification, experience, message, lang,
         cv_filename, cv_mime, cv_base64, letter_filename, letter_mime, letter_base64)
        VALUES (${a.name}, ${a.email}, ${a.phone}, ${positionLabel}, ${a.subjects || null}, ${a.qualification || null},
         ${a.experience || null}, ${a.message || null}, ${lang},
         ${safeName(a.name + ' CV', cv.file.kind.ext)}, ${cv.file.kind.mime}, ${cvB64},
         ${letter.file ? safeName(a.name + ' cover letter', letter.file.kind.ext) : null},
         ${letter.file ? letter.file.kind.mime : null}, ${letterB64})
        RETURNING id`;
      stored = r.rows[0].id;
    } catch (err) {
      console.error('careers: could not store application', err);
    }
  }

  try {
    const rows = [
      ['Name', a.name], ['Email', a.email], ['Telephone', a.phone], ['Position', positionLabel],
      ['Subjects / area', a.subjects], ['Highest qualification', a.qualification], ['Years of experience', a.experience],
    ].filter((r) => r[1]);
    const html =
      '<div style="font-family:Georgia,serif;color:#2A2016;max-width:640px">' +
      '<p style="letter-spacing:.2em;font-size:11px;color:#9C7A2A;text-transform:uppercase">Sultan Hanafi Royal Schools · Careers</p>' +
      '<h2 style="font-weight:normal;margin:0 0 16px">New application: ' + esc(positionLabel) + '</h2>' +
      '<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">' +
      rows.map((r) => '<tr><td style="padding:6px 16px 6px 0;color:#6b5b3e;vertical-align:top">' + esc(r[0]) + '</td><td style="padding:6px 0">' + esc(r[1]) + '</td></tr>').join('') +
      '</table>' +
      (a.message ? '<p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;white-space:pre-wrap;margin-top:18px">' + esc(a.message) + '</p>' : '') +
      '<p style="font-family:Arial,sans-serif;font-size:12px;color:#6b5b3e;margin-top:24px">The CV is attached' + (letter.file ? ', with the cover letter' : '') + '. Reply to this email to answer the applicant.' + (stored ? ' Reference: CA-' + stored + '.' : '') + '</p></div>';
    const text = rows.map((r) => r[0] + ': ' + r[1]).join('\n') + (a.message ? '\n\n' + a.message : '');
    const attachments = [{ filename: safeName(a.name + ' CV', cv.file.kind.ext), content: cvB64 }];
    if (letter.file) attachments.push({ filename: safeName(a.name + ' cover letter', letter.file.kind.ext), content: letterB64 });
    const res = await sendEmail(env, {
      to: env.CAREERS_EMAIL || FALLBACK,
      subject: '[Careers] ' + positionLabel + ': ' + a.name,
      html, text, attachments, replyTo: a.email,
    });
    emailed = Boolean(res && res.sent);
    if (emailed && stored && sql) {
      try { await sql`UPDATE career_applications SET emailed = true WHERE id = ${stored}`; } catch (e) { /* the row stands */ }
    }
  } catch (err) {
    console.error('careers: email failed', err);
  }

  if (!stored && !emailed) {
    console.error('careers: application NOT DELIVERED', JSON.stringify({ name: a.name, position: positionLabel }));
    return json({ ok: false, emailed: false, stored: false, error: t.failed }, 503);
  }
  // emailed:false tells the page to send its own copy through the site's
  // form mailer as well, so the office always receives the CV by email.
  return json({ ok: true, emailed, stored: Boolean(stored), message: t.ok, reference: stored ? 'CA-' + stored : null });
}

export async function onRequest({ request }) {
  return json({ ok: false, error: MSG.en.method }, 405, { allow: 'POST' });
}
