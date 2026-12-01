# Keystatic CMS

Keystatic edits the site's own content files: blog posts in `src/content/blog/{en,es}/` and case studies in `src/content/projects/`. No database and no CMS server.

| Where      | Admin URL                        | Saving does                                              |
| ---------- | -------------------------------- | -------------------------------------------------------- |
| `pnpm dev` | http://127.0.0.1:4321/keystatic  | Writes files on disk. Commit them yourself.              |
| Live site  | https://juanelojga.com/keystatic | Commits to GitHub, and Netlify rebuilds (about 1–2 min). |

## One-time GitHub setup (live editing)

You do this once, in your own GitHub and Netlify accounts.

1. **Create the GitHub App locally.** Keystatic's setup flow only runs on a dev server:
   ```bash
   PUBLIC_KEYSTATIC_STORAGE=github pnpm dev
   ```
   Open http://127.0.0.1:4321/keystatic and follow the setup screen. Enter `https://juanelojga.com` as the deployed URL (the apex domain, not `www`: `www` redirects there, and GitHub refuses a login whose callback host does not match). GitHub shows the app manifest; create it under **your personal account**. Keystatic then writes the four `KEYSTATIC_*` values to your local `.env` (gitignored).
2. **Make the app private.** In GitHub → Settings → Developer settings → GitHub Apps → your app → Advanced → **Make private**. After that, only your account can install it.
3. **Install it on this repo only.** In the app's page → Install App → your account → **Only select repositories → juanelojga-webpage**.
4. **Add the env vars in Netlify** (Site configuration → Environment variables), copied from `.env`:
   - `KEYSTATIC_GITHUB_CLIENT_ID`
   - `KEYSTATIC_GITHUB_CLIENT_SECRET`
   - `KEYSTATIC_SECRET`
   - `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`
   - `KEYSTATIC_ALLOWED_USERS` = `juanelojga`
5. **Redeploy**, open https://juanelojga.com/keystatic, sign in with GitHub, and make a test edit.

## Who can edit

- Saving needs write access to `juanelojga/juanelojga-webpage`, because Keystatic commits as the signed-in user.
- Sign-in itself is limited to `KEYSTATIC_ALLOWED_USERS` (comma-separated GitHub logins, default `juanelojga`). `src/middleware.ts` checks the login GitHub returns, and refuses and clears the cookies for anyone else.
- The app is private and installed on this repo only.

## Changing content fields

Keystatic only writes the fields defined in `keystatic.config.ts`; anything else in a file is dropped on save. When you add a field to `src/content.config.ts` (blog) or `src/utils/projects.ts` (case studies), add it to `keystatic.config.ts` too.
