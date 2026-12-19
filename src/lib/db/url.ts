/**
 * pg already verifies certificates for these modes, but warns that its next
 * major version will not. Naming verify-full keeps the check and the warning
 * away. An explicit uselibpqcompat is left alone.
 */
export function databaseUrl(value: string) {
  const url = new URL(value);
  const mode = url.searchParams.get("sslmode") ?? "";
  if (
    ["prefer", "require", "verify-ca"].includes(mode) &&
    !url.searchParams.has("uselibpqcompat")
  )
    url.searchParams.set("sslmode", "verify-full");
  return url.href;
}

/**
 * LISTEN needs a session of its own, which Neon's pooled address cannot give.
 * The direct address is the same host without the "-pooler" suffix.
 */
export function directDatabaseUrl(value: string) {
  const url = new URL(databaseUrl(value));
  if (url.hostname.endsWith(".neon.tech"))
    url.hostname = url.hostname.replace("-pooler.", ".");
  return url.href;
}
