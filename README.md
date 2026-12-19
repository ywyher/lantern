# Lantern · فانوس

A bilingual university project for peer support. Use fictional data only. The interface is available in English and Arabic. Member writing stays in its original language.

## Start a fresh copy

Install Node 22+, Bun and Docker Compose. Run the following in the project folder.

```sh
bun i
docker compose up -d --wait
bun run dev
```

Open http://localhost:3000. The dev command migrates the database, seeds the eight spaces and starts Next.js. If you use a different port, set APP_URL to the exact browser origin too. The committed .env contains loopback development defaults. To override them, copy .env.example to .env.local and set a random BETTER_AUTH_SECRET of at least 32 characters. Development otherwise generates a temporary secret, so restarting can sign you out. Set a persistent secret before building for deployment.

## Try the demo

With local PostgreSQL running, use `bun run seed:demo` (alias `bun run demo`). This applies migrations and adds eight spaces, ten fictional members, 17 posts, 32 threaded comments, 32 reactions and 32 chat messages on a fresh database. There are also direct messages, a connection request, private and shared writing, notifications and a moderation example. You can rerun it without duplicating the fixtures. Standard startup seeds only the spaces.

Demo emails range from `demo0@example.test` to `demo9@example.test`. All ten members share the password `demo`. Sign in with `demo0@example.test` for the admin view or `demo1@example.test` for a regular member. Never load these accounts on a shared deployment.

1. Switch language in the header. On a phone, open More for the journal, letters, settings and notifications.
2. Post in Music and preview an image. Open Comments to see the whole thread at `/posts/[id]`. Open a comment notification to jump to the reply.
3. Add a private win. Share it, check the feed from another browser profile, then make it private again.
4. Open Someone like me. Demo accounts share Art. For a new account, show interests and enable matching in Settings. The recipient accepts the invitation under Messages.
5. On Profile or Settings, select the camera to change your picture or banner. You can crop, rotate, zoom or remove either image. All unblocked members can see the result.
6. Enable profile message requests in Settings. Another member can now request a chat from your profile. Accept under Messages to start chatting.
7. Report a post as a regular member and review it at `/admin/moderation` as the demo admin. Search usernames at `/admin/users`.

## Optional integrations

- R2 uses the starter S3 variables. Configure all four S3 settings and keep the bucket private. Without a bucket, files go to .lantern outside the public folder. Do not switch storage while retaining old uploads without copying them.
- KLIPY_API_KEY enables GIF search for posts and comments. The picker is hidden without a key. The app forwards only the search, pagination and fixed app parameters. GIF media loads directly from Klipy after user interaction.
- RESEND_API_KEY and RESEND_FROM_EMAIL enable mandatory verification and emailed reset links. Without them, development allows immediate sign-in and prints reset links to the local server terminal.
- NEXT_PUBLIC_PRESENTATION_URL supplies the project link. It falls back to Learn.
- Edit src/lib/support.ts when verified contact information is available. Placeholder countries are not a working helpline directory.

## Checks

```sh
bun run lint
bun run check
bun run test
bun run build
```

For browser tests, start the dev server against a disposable database with email delivery disabled. Run `bunx playwright install chromium` then `bun run e2e`, or use `CHROME_CHANNEL=chrome bun run e2e` with Chrome installed. Tests create and delete fictional accounts. The Husky pre-commit hook runs Biome in a Git checkout.

Use `bun run generate` and `bun run migrate` for schema changes. Preserve the SQL functions and triggers in migrations 0001 and 0002. Schema push alone does not install them.

## Where to make changes

| Change | Start here |
| --- | --- |
| A page or URL | `src/app/(public)` or `src/app/(member)`. Parenthesized folders group layouts without changing URLs. |
| Member or admin access | `src/lib/session.ts`, member layouts and `src/app/(member)/(dashboard)/admin/layout.tsx`. API access is checked separately. |
| Copy or translations | `src/lib/locales/en.ts` and `ar.ts` share typed message keys. `labels.ts` maps existing database values to keys. |
| Navigation and motion | Use `next/link` for destinations. `src/components/dashboard` keeps navigation mounted and keys the content by pathname. `animate-page-rise` in `src/app/globals.css` defines the entry motion and respects reduced motion. |
| Discussion pages | `posts/[id]` and `wins/[id]` under `src/app/(member)/(dashboard)`. Both use the thread in `src/components/comments`. |
| A form or editor | The feature's folder in `src/components`, such as `posts`, `wins`, `letters` or `profile`. Components used by one route stay in its `components` folder. |
| A read request | `src/lib/hooks` → `src/lib/queries` → `src/lib/actions` → `src/lib/db/queries`. |
| A write request | `src/lib/schemas.ts` validates the input of a server action in `src/lib/actions`. Components call it through `src/lib/hooks/use-action.ts`. |
| Live updates | `src/lib/live.ts`, `src/app/api/live` and `src/lib/hooks/use-live-updates.ts`. |
| Client state | `src/lib/stores`. Server data belongs in the query cache. |
| Image storage | `src/lib/hooks/use-profile-files.ts`, `src/app/api/s3/presigned-url`, `setProfileMedia` in `src/lib/actions/account.ts` and migration 0002. |
| Styles | Tailwind classes in each component. `src/app/globals.css` holds the light and dark palette and base styles. |
| Demo content | `src/lib/db/demo/fixtures.ts` and `src/lib/db/demo.ts`. |

For example, the wins screen lives in `src/app/(member)/(dashboard)/wins/page.tsx`. Its intro uses `winsIntro`. The `wins` filter in `src/lib/db/queries/entries.ts` restricts the journal to its owner. The feed separately includes only shared wins.

The old internal `/api/community`, `/api/directory`, `/api/conversations`, `/api/entries`, `/api/gifs` and `/api/reports` endpoints are now server actions. `/api/account/export` remains. Run `bun run migrate` before serving an existing installation.
