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

Run `bun run demo` once against a fresh local development database after migrations. Five fictional members share the password `Lantern-demo-42`. Sign in with `demo0@example.test` for the admin view or `demo1@example.test` for a regular member. Never load these accounts on a shared deployment.

1. Switch language in the header. On a phone, open More for the journal, letters, settings and notifications.
2. Post in Music, attach an image and reply to a comment. Switch between posts and chat.
3. Add a private win. Share it, check the feed from another browser profile, then make it private again.
4. Open Someone like me. Demo accounts share Art. For a new account, show interests and enable matching in Settings. The recipient accepts the invitation under Messages.
5. Report a post as a regular member and review it under Moderation as the demo admin.

## Optional integrations

- R2 uses the starter S3 variables. Configure all four S3 settings and keep the bucket private. Without a bucket, files go to .lantern outside the public folder. Do not switch storage while retaining old uploads without copying them.
- KLIPY_API_KEY enables GIF search. The app forwards only the search, pagination and fixed app parameters. GIF media loads directly from Klipy after user interaction.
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

Use `bun run generate` and `bun run migrate` for schema changes. Preserve the SQL functions and triggers in migration 0001. Schema push alone does not install them.
