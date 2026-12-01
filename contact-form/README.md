# contact-form: the "Work with us" form, stored in KoboToolbox

The home page's contact form sends each message to a small DigitalOcean Function. The function stores it as an anonymous submission to the KoboToolbox form "HDA website messages". Kobo REST services then email it on. Ported from `../risa/contact-form`.

```
browser ──POST JSON──▶ contact/submit (DO Function) ──OpenRosa, anonymous──▶ Kobo form ──REST service──▶ email
```

If `formEndpoint` in `content/settings/site.yml` is empty, the form opens an email to `email` (also in `site.yml`) instead. It also does that if sending fails, and without JavaScript.

## What's set up (1 Dec 2026)

| | |
|---|---|
| Kobo project | [HDA website messages](https://eu.kobotoolbox.org/#/forms/auyuCDWPsunbNUhLw8KkVQ), `auyuCDWPsunbNUhLw8KkVQ`, owned by `joshuaberetta` on the EU server (eu.kobotoolbox.org) |
| Anonymous submissions | On: AnonymousUser has **Add submissions** only. Nobody can view the data without an account |
| Submission URL | `https://kc-eu.kobotoolbox.org/joshuaberetta/submission` |
| Email notification | REST service `hHv6u7Mo42HyLsSxwXxW9q`: every new message goes out as **one email** to the members' focal points (To), with a backup from each in copy (CC), so everyone sees who else has it. To: Cansu Celik (iMMAP), Martin Noblecourt (CartONG), Jessie Pechmann (HOT), Joshua Beretta (Kobo). CC: Guido Pizzini (iMMAP), Pauline Michavila (CartONG), Camila Garzon Ruiz (HOT), Tino Kreutzer and Eero Sario (Kobo). The subject is "HDA website: message from <name>"; the body has every answer and asks whoever picks it up to write to the sender and copy the other focal points. Reply-To is joshua@kobotoolbox.org (it can't be the sender's address), so answer by writing to the address in the body. Sent by kobo-mcp's email relay; delivery logs are under the project's REST services. No receipt email to the sender |
| Test messages | Four, all marked *Not Approved*: `842207843` (the function run locally), `842208526` (the deployed function), `842208887` (the French home page form, through `vite preview`), `842211356` (the live site, after the deploy) |
| Function | Deployed to the DigitalOcean Functions namespace `hda-website-forms` (fra1, `fn-f6fb5b77-cf68-4fe3-9add-5e8d2cb74163`). Its URL is `formEndpoint` in `content/settings/site.yml`: `https://faas-fra1-afec6ce7.doserverless.co/api/v1/web/fn-f6fb5b77-cf68-4fe3-9add-5e8d2cb74163/contact/submit` |

All of this was set up with kobo-mcp, signed in as `joshuaberetta`. To change who gets the messages (for example when a focal point changes, or to add the shared inbox once it receives mail), change the notification's recipients in kobo-mcp (`update_email_notification`) or in the project's REST services. Move the project to an Alliance organisation account when there is one.

## Files

| Path | What |
|---|---|
| `build_xlsform.py` | Writes `HDA_website_messages.xlsx` and `packages/contact/submit/form.json` |
| `HDA_website_messages.xlsx` | The Kobo form (generated; commit it) |
| `packages/contact/submit/form.json` | The form's questions and choice codes, for the function (generated; commit it) |
| `packages/contact/submit/index.js` | The function |
| `project.yml` | The DigitalOcean Functions project |
| `test.mjs` | Tests the function against a mock Kobo: `npm run test:contact` |
| `.env` | The settings (not committed; no secrets, but kept out of git anyway) |

## How it works

1. The site sends `{ name, organisation, email, message, page, language, website }` as JSON. It uses `text/plain`, so the browser sends it straight away, without a CORS preflight. **CORS is the platform's**: DigitalOcean adds `Access-Control-Allow-Origin: *` and answers preflights. The function must not add its own, because browsers reject a response with two values.
2. The function only accepts requests from `ALLOWED_ORIGINS`. That stops other sites' pages using it, but it isn't authentication.
   - If the hidden `website` field (a honeypot) has anything in it, the function answers "ok" and stores nothing.
3. It keeps only the fields in `form.json`. Name, email and message are required, the email must look like one, and `language` must be `en`, `fr` or `es`. Values are trimmed and capped at 5,000 characters.
4. It builds the submission XML as Enketo does and posts it to the owner's anonymous OpenRosa URL, with no credentials. 201 means stored; 202 means a retry of a message Kobo already has.

**What anonymous submissions mean.** Anyone who knows the form's uid can submit to it directly, without the site. That exposes no data: viewing still needs the owner's account. If spam arrives that way, turn anonymous submissions off and give the function a submit-only account's token instead.

## Set up

1. **The Kobo form** (kobo-mcp, signed in as `joshuaberetta` on the EU server, or by hand at eu.kobotoolbox.org):
   - Upload and deploy `HDA_website_messages.xlsx`.
   - Allow anonymous submissions: share with AnonymousUser, **Add submissions** only.
   - Add a REST service that emails each message to the team.
2. **`contact-form/.env`**:
   ```sh
   KOBO_SUBMISSION_URL=https://kc-eu.kobotoolbox.org/joshuaberetta/submission
   KOBO_ASSET_UID=a…            # the form's uid
   ALLOWED_ORIGINS=https://hda.kobolabs.dev,http://localhost:5173,http://localhost:4173
   ```
3. **The function**:
   ```sh
   doctl serverless namespaces create --label hda-website-forms --region fra1   # once
   doctl serverless connect hda-website-forms
   doctl serverless deploy contact-form
   doctl serverless functions get contact/submit --url
   ```
   `doctl` talks to one namespace at a time, so `connect` to `hda-website-cms` before deploying `cms-auth`.
4. Put the URL in `formEndpoint` in `content/settings/site.yml`, and push.

## Change the form

Change the fields in `build_xlsform.py` and in `src/components/sections/ContactSection.tsx`, then:

```sh
python3 contact-form/build_xlsform.py           # rebuild the xlsx and form.json
python3 contact-form/build_xlsform.py --check   # or check they're up to date
```

Replace the form in Kobo with the new xlsx and redeploy it, then redeploy the function so it gets the new `form.json`. Add fields; don't rename or delete them once messages exist.

## Test

```sh
npm run test:contact                                                     # mock Kobo, no network
doctl serverless activations logs --function contact/submit --limit 5    # recent logs, after deploying
```

End to end: with `formEndpoint` set, send the form from `npm run dev` or `npm run preview`. The message appears in the project's data table, and the email arrives. Mark test messages *Not Approved*.
