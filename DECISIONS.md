1. App Router pages and route handlers live in src/app.
2. Lowercase hyphenated modules use @/ imports from src.
3. Shared UI uses Tailwind 4 and shadcn New York with Lucide.
4. React Hook Form and Zod handle structured input.
5. TanStack Query uses key factories in lib/queries and Ky for HTTP.
6. Drizzle uses pg, schema barrel exports and generated SQL in drizzle.
7. Better Auth uses the Drizzle adapter and Next cookies.
8. Environment schemas separate public and server settings.
9. useFileUpload delegates to S3Provider and an authenticated R2 endpoint.
10. Bun, Just, two-space Biome and Husky run the development workflow.

## Scope and safety

- The university demo has no age gate. Shared content is members-only. Profiles hide followed spaces and health fields unless explicitly enabled. Anonymous letters have no author identifier in other members’ results. Members can still recognize details someone puts in their own writing.
- PostgreSQL functions allowed and visible_content enforce block, ownership, publication and conversation boundaries. Profile reads project visible data and private controls stay server-side except for the owner. Reports allow admin review of the reported item, including reported private messages. Removing publication hides the win or letter from review. Use fictional data. This is not a compliance-reviewed deployment.
- Profile chat requests default to off. Enabling them lets members request a conversation without a match. The recipient must accept before either member can send messages. Disabling requests leaves existing conversations and pending decisions intact.
- Migration 0003 adds notification references. Names and short excerpts are resolved when read using current permissions. Older notifications keep their original event labels. Message bodies stay in the conversation.
- Matching uses mutually visible data and requires a connection request and acceptance. Friendships need a second bilateral decision. Leaving closes the conversation for both people. Declined and closed pairs stay excluded. Follow and join are one membership.
- The starter’s anonymous authentication, arbitrary file deletion endpoint and admin impersonation UI were removed. The existing unique name field holds the pseudonym. The auth role and onboarding role are separate. React renders plain text with no HTML interpretation.
- Page entry follows Bettermelon’s 10 px rise, 240 ms duration and 60 ms delay. CSS on the incoming content keeps the dashboard navigation stationary and works without experimental React transitions. Query changes such as chat selection stay on the same page. Authentication and account deletion intentionally start a fresh document when the session changes.
- Next.js route groups handle public, guest, onboarding and dashboard layouts. The member provider loads only account details, settings, follows and notices. Feature hooks fetch other data separately. The query cache is scoped by member ID. Chat and message views poll every three seconds and most other queries every twelve. Chat history expands by thirty messages. Rate counters live in one process.
- The requested optional photos and banners adapt Bettermelon’s useProfileFiles flow and react-advanced-cropper controls. Members can use the abstract fallback instead. A square crop is displayed as a circle, while banners use a 3:1 crop. Only the signed-in owner can claim their pending upload. Replacement, removal and account deletion enqueue cleanup through migration 0002. Members can still recognize faces or details in pictures.
- The opt-in local seed uses stable fixture IDs and supports the earlier five-member demo. Rerunning the seed adds missing records and preserves existing accounts.
- The local Bettermelon checkout supplied the comment parent relation, expandable threads, reply targeting, and debounced paginated Klipy search with small previews and HD selection. The original editor, custom emotes, voting, spoilers and domain tables were excluded. Shared query invalidation replaces custom nested cache patches. Posts and comments store validated Klipy references and dimensions in their respective media tables. No GIF file uploads. Searches are sent to Klipy through the server only when opened. Viewing media contacts Klipy directly without a referrer.
- The starter hook, S3 provider, client helper and upload route are adapted. The server now decodes and re-encodes static images before the first write. Sharp checks format, strips metadata and limits dimensions. The original presign route name remains for compatibility. Keys are random UUIDs. Authenticated reads have no browser cache. Database triggers queue deletions across cascades. Uploads and deletion requests drain the queue and collect abandoned uploads older than one hour. A failed remote deletion can remain queued until the next operation.
- New dependencies are Sharp for image decoding, Fontsource variable packages for locally served Fraunces, DM Sans and Vazirmatn through next/font, Playwright for browser tests, Bun types for test compilation and the missing Biome CLI matching the starter config.
- Warm paper, deep green, clay and amber come from an original SVG lantern scene. Arabic uses RTL layout, translated controls and locale dates. User-generated text keeps its own direction.
