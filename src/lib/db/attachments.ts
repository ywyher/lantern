import { and, eq } from "drizzle-orm";
import type { Gif } from "@/lib/schemas";
import { requireValue, type Transaction } from "./mutations";
import { uploads } from "./schema";

/** Turns a member's pending upload or chosen GIF into columns to store. */
export async function claimAttachment(
  tx: Transaction,
  uid: string,
  { key, gif, alt }: { key?: string; gif?: Gif; alt: string },
) {
  requireValue(!(key && gif));
  if (gif)
    return {
      type: "gif" as const,
      source: gif.url,
      width: gif.width,
      height: gif.height,
      alt_text: alt,
    };
  if (!key) return null;
  const owned = and(eq(uploads.key, key), eq(uploads.uid, uid));
  const [upload] = await tx.select().from(uploads).where(owned).for("update");
  requireValue(upload);
  await tx.delete(uploads).where(owned);
  return {
    type: "image" as const,
    source: key,
    width: upload.width,
    height: upload.height,
    alt_text: alt,
  };
}
