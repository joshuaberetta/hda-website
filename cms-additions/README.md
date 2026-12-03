# cms-additions: sign-in and user accounts for the website editor

The website editor (`/admin/`, Sveltia CMS) signs people in through [Sveltia CMS Additions](https://github.com/sveltia/sveltia-cms-additions), so editors don't need a GitHub account. They get a username and password from an admin, with a role (admin, editor or viewer). Edits are committed to GitHub by the service's GitHub App, with the editor's name as the author. Additions also gives the editor entry locks (two people can't edit the same entry at once), a live view of who has an entry open, and comments on entries.

It's the only part of the site that isn't on DigitalOcean: Additions only runs on Cloudflare Workers. It runs on the Workers Free plan. The site, its content and its deploys stay on DigitalOcean and GitHub.

| | |
|---|---|
| Cloudflare account | Joshua Beretta's personal account, `2df0e885cb91c0069abffc310ed37a50` |
| Worker | `hda-cms-additions` |
| URL (`base_url` in `public/admin/config.yml`) | https://hda-cms-additions.joshuaberetta.workers.dev (`/version` shows its state) |
| GitHub App | created by the setup wizard, installed on `joshuaberetta/hda-website` only |
| Admin secret | in the team password manager, nowhere else |

This folder holds only configuration (copied from `templates/cloudflare` in the Additions repository). The code comes from the `@sveltia/cms-additions` npm package.

## Deploying

```sh
cd cms-additions
npm install
npx wrangler login                     # once, in a terminal
npx wrangler secret put ADMIN_SECRET   # first deploy only: paste a value from `openssl rand -base64 32`
npm run deploy
```

Then, in the Cloudflare dashboard, check that the Worker's `workers.dev` URL is turned on (Workers & Pages → `hda-cms-additions` → Domains).

## First-run setup

1. Set `base_url` in `public/admin/config.yml` to the Worker's URL, with `auth_type: additions`, and deploy the site.
2. Open https://hda.kobolabs.dev/admin/, choose **Use Admin Secret** and enter the admin secret. The wizard creates the first admin account and a GitHub App for the site. Install the app on **Only select repositories**, with just `hda-website`.
3. Sign in as the admin. **Administration** (in the toolbar) is where you add people (**Users**), choose who may also sign in with GitHub (**Sign-In**) and check the allowed domains (**Domains**: only `hda.kobolabs.dev`, and `localhost` if you edit locally).

Security checklist (from the [setup guide](https://github.com/sveltia/sveltia-cms-additions/blob/main/docs/setup.md#4-check-your-setup)):

- two-factor authentication on the Cloudflare and GitHub accounts;
- the admin secret in a password manager only;
- the GitHub App installed on this repository only;
- a repository ruleset that blocks force pushes and deletion of `main`, without the app on its bypass list;
- the Sveltia CMS version pinned in `public/admin/index.html`.

## Adding an editor

**Several at once, by email:** list them in `editors.csv` (copy the header from the comment at its top; the file is gitignored), put an admin's sign-in and a [Resend](https://resend.com) key in `.env` (see `.env.example`), then:

```sh
node --env-file=.env invite.mjs          # dry run: the list, and the email they'll get
node --env-file=.env invite.mjs --send   # create the accounts and send the emails
```

Each person gets an Editor account with a random temporary password, which only exists in their email, and must choose their own at first sign-in. People who already have an account are skipped, so it's safe to run again after adding names.

**One at a time, in the editor:**

Administration → Users → add the person with their name and email, and the **Editor** role. They get a temporary password to change at first sign-in. Send them `EDITING.md`. Use **Viewer** for people who should only look.

If someone forgets their password, an admin resets it under Users. If the admin password is lost, the setup wizard resets it with the admin secret.

## Updating

Change the version of `@sveltia/cms-additions` in `package.json`, run `npm install` and `npm run deploy`. Each update migrates its database on the first request; within a major version, going back to the previous release still works. Don't change `wrangler.jsonc` unless the release notes ask you to, and never change its `name` (that would be a new, empty service).

Keep Sveltia CMS itself (pinned in `public/admin/index.html`) on a version the Additions release notes support.
