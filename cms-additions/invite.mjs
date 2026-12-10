#!/usr/bin/env node
// Create website-editor accounts and email each person their sign-in details.
//
//   node --env-file=.env invite.mjs            dry run: who would be invited, and the email
//   node --env-file=.env invite.mjs --send     create the accounts and send the emails
//   … --csv other.csv                          use another list than editors.csv
//
// Run it from cms-additions/. It reads:
//   editors.csv  name,email,organisation[,role][,username][,language]   (gitignored: it holds emails)
//                language (fr, es or ar) makes it a translation reviewer's invitation
//   .env         ADMIN_USERNAME, ADMIN_PASSWORD   an admin account on the service
//                RESEND_API_KEY, MAIL_FROM        e.g. "HDA website <website@example.org>",
//                                                 on a domain verified in Resend
//                REPLY_TO (optional)              where replies go
//
// Each account gets a random temporary password, which the person must change
// at their first sign-in. The password only exists in memory and in that
// person's email: it's never printed or written to disk. Someone who already
// has an account is skipped. If an email can't be sent, reset that person's
// password in the editor (Administration → Users) and send it yourself.
import crypto from 'node:crypto';
import fs from 'node:fs';

const SERVICE = 'https://hda-cms-additions.joshuaberetta.workers.dev';
const SITE = 'https://humanitarian-data-alliance.org';
const args = process.argv.slice(2);
const send = args.includes('--send');
const csv = args.includes('--csv') ? args[args.indexOf('--csv') + 1] : 'editors.csv';

const env = (name, optional = false) => {
  const value = process.env[name]?.trim();
  if (!value && !optional) throw new Error(`${name} is missing from .env`);
  return value;
};

const LANGUAGES = { fr: 'French', es: 'Spanish', ar: 'Arabic' };

// ------------------------------------------------------------------ people
function readPeople(file) {
  const [header, ...lines] = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
  const cols = header.split(',').map((c) => c.trim().toLowerCase());
  return lines.map((line) => {
    const values = line.split(',').map((v) => v.trim());
    const row = Object.fromEntries(cols.map((c, i) => [c, values[i] ?? '']));
    if (!row.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email)) throw new Error(`editors.csv: bad row "${line}"`);
    row.role ||= 'editor';
    if (row.language && !LANGUAGES[row.language]) throw new Error(`editors.csv: bad language "${row.language}" (fr, es or ar)`);
    if (!['admin', 'editor', 'viewer'].includes(row.role)) throw new Error(`editors.csv: bad role "${row.role}"`);
    // firstname.lastname, without accents: 3 to 30 of a-z, 0-9, . _ -
    row.username ||= row.name
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.|\.$/g, '')
      .slice(0, 30);
    if (!/^[a-z0-9._-]{3,30}$/.test(row.username)) throw new Error(`editors.csv: bad username "${row.username}"`);
    return row;
  });
}

// ------------------------------------------------------------------ passwords
/** Easy to type from an email: four groups of four, no look-alike characters. */
function temporaryPassword() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(16);
  const chars = [...bytes].map((b) => alphabet[b % alphabet.length]).join('');
  return chars.match(/.{4}/g).join('-');
}

/** The service never sees passwords, only this (lib/client/kdf.js in sveltia-cms-additions, v1). */
function prehash(siteId, username, password) {
  const salt = crypto.createHash('sha256').update(`sveltia-cms-additions:${siteId}:${username.toLowerCase()}`).digest();
  return crypto.pbkdf2Sync(password.normalize('NFC'), salt, 600_000, 32, 'sha256').toString('base64url');
}

// ------------------------------------------------------------------ service
async function api(path, { token, method = 'GET', body } = {}) {
  const res = await fetch(`${SERVICE}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(`${method} ${path}: ${res.status} ${data.error?.message ?? data.message ?? ''}`), { status: res.status, data });
  return data;
}

// ------------------------------------------------------------------ email
function email(person, password) {
  const first = person.name.split(' ')[0];
  const org = person.organisation ? ` for ${person.organisation}` : '';
  const language = LANGUAGES[person.language];
  // What the account is for: a member's own content, or reviewing one language's translations.
  const purpose = language
    ? `so you can review and edit the ${language} version of the site. The ${language} text started as a machine translation from the English`
    : `so you can update ${person.organisation || 'your organisation'}'s content on the site yourself: your profile, your example of work, your figures and news`;
  const howTo = language
    ? `To review a page: open it in the editor, switch to ${language} at the top right, correct the text, and set Translation → Status to "reviewed" before saving. Reviewed text is never overwritten by the machine translation; if the English changes later, it's marked "outdated" for you to check. Section 7 of the manual, "French, Spanish and Arabic", explains this.`
    : '';
  const closing = language
    ? `The site is still a draft and not public yet, so there's time to get the ${language} right before launch.`
    : `The site is still a draft and not public yet, so this is a good time to look around and check your organisation's content.`;
  const text = `Hello ${first},

You now have an account on the Humanitarian Data Alliance website editor, ${purpose}.

Sign in at: ${SITE}/admin/
Username: ${person.username}
Temporary password: ${password}

You'll be asked to choose your own password when you first sign in. You don't need a GitHub account.

Once you're signed in, the manual is at ${SITE}/admin/manual/ (about ten minutes of reading). It shows how to change text and photos, what happens when you save, and how the French, Spanish and Arabic versions work.
${howTo ? `\n${howTo}\n` : ''}
${closing}

If anything doesn't work, just reply to this email.
`;
  const html = `<p>Hello ${first},</p>
<p>You now have an account on the <strong>Humanitarian Data Alliance website editor</strong>, ${escape(purpose)}.</p>
<table style="border-collapse:collapse;margin:16px 0">
<tr><td style="padding:4px 16px 4px 0;color:#5b6676">Sign in at</td><td><a href="${SITE}/admin/">${SITE.replace('https://', '')}/admin</a></td></tr>
<tr><td style="padding:4px 16px 4px 0;color:#5b6676">Username</td><td><code style="font-size:15px">${person.username}</code></td></tr>
<tr><td style="padding:4px 16px 4px 0;color:#5b6676">Temporary password</td><td><code style="font-size:15px">${password}</code></td></tr>
</table>
<p>You'll be asked to choose your own password when you first sign in. You don't need a GitHub account.</p>
<p>Once you're signed in, <a href="${SITE}/admin/manual/">the manual</a> (about ten minutes of reading) shows how to change text and photos, what happens when you save, and how the French, Spanish and Arabic versions work.</p>
${howTo ? `<p>${escape(howTo)}</p>` : ''}
<p>${escape(closing)}</p>
<p>If anything doesn't work, just reply to this email.</p>`;
  return { subject: `Your account${org} on the HDA website editor`, text, html };
}

function escape(s) {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

async function sendEmail(to, { subject, text, html }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env('RESEND_API_KEY')}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env('MAIL_FROM'), to: [to], reply_to: env('REPLY_TO', true), subject, text, html }),
  });
  if (!res.ok) throw new Error(`Resend: ${res.status} ${await res.text()}`);
  return (await res.json()).id;
}

// ------------------------------------------------------------------ run
const people = readPeople(csv);
console.log(`${people.length} people in ${csv}:`);
for (const p of people) console.log(`  ${p.username.padEnd(22)} ${p.role.padEnd(7)} ${p.name} (${p.organisation || '?'}) <${p.email}>`);

const { site_id: siteId } = await api('/version');
const admin = env('ADMIN_USERNAME');
const { session_token: token } = await api('/v1/auth/sign-in', {
  method: 'POST',
  body: { username: admin, prehash: prehash(siteId, admin, env('ADMIN_PASSWORD')) },
});
const users = (await api('/v1/users', { token })).users;
const existing = new Set(users.map((u) => u.username));
const knownEmails = new Map(users.filter((u) => u.email).map((u) => [u.email.toLowerCase(), u.username]));

if (!send) {
  // Check everything a real run needs, without creating or sending anything.
  console.log(`\nSigned in to the service as ${admin}: OK (${users.length} accounts so far)`);
  for (const p of people) {
    const other = knownEmails.get(p.email.toLowerCase());
    if (existing.has(p.username)) console.log(`  ${p.username}: already has an account, would be skipped`);
    else if (other) console.log(`  ${p.username}: would be created, but ${p.email} is already on account "${other}"`);
    else console.log(`  ${p.username}: would be created`);
  }
  const from = env('MAIL_FROM');
  if (!/^(.+<)?[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+>?$/.test(from)) console.log(`MAIL_FROM PROBLEM: "${from}" needs an address, e.g. "HDA website <website@your-domain>"`);
  const domain = /@([^>\s]+)/.exec(from)?.[1]?.toLowerCase();
  const res = await fetch('https://api.resend.com/domains', { headers: { authorization: `Bearer ${env('RESEND_API_KEY')}` } });
  if (res.ok) {
    const found = (await res.json()).data?.find((d) => d.name.toLowerCase() === domain);
    console.log(`Resend: key OK; ${domain} is ${found ? found.status : 'NOT one of your Resend domains'}`);
  } else {
    // A send-only key can't list domains; that's fine for sending.
    console.log(`Resend: couldn't list domains (${res.status}${res.status === 401 ? ", normal for a sending-only key" : ''}); the From domain is checked when sending`);
  }
  const sample = email(people[0], 'xxxx-xxxx-xxxx-xxxx');
  console.log(`\nFrom: ${from}${env('REPLY_TO', true) ? `\nReply-To: ${env('REPLY_TO', true)}` : ''}\nTo: ${people[0].email}\nSubject: ${sample.subject}\n\n${sample.text}`);
  console.log('Dry run: nothing was created or sent. Add --send to do it.');
  await api('/v1/auth/sign-out', { token, method: 'POST' }).catch(() => {});
  process.exit(0);
}

for (const person of people) {
  if (existing.has(person.username)) {
    console.log(`skipped  ${person.username}: already has an account`);
    continue;
  }
  const password = temporaryPassword();
  await api('/v1/users', {
    token,
    method: 'POST',
    body: { username: person.username, name: person.name, email: person.email, role: person.role, prehash: prehash(siteId, person.username, password) },
  });
  try {
    const id = await sendEmail(person.email, email(person, password));
    console.log(`invited  ${person.username} <${person.email}> (Resend ${id})`);
  } catch (error) {
    console.log(`CREATED BUT NOT EMAILED  ${person.username}: ${error.message}. Reset their password in Administration → Users and send it yourself.`);
  }
}
await api('/v1/auth/sign-out', { token, method: 'POST' }).catch(() => {});
