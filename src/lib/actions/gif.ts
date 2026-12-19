"use server";

import ky from "ky";
import { ensureAuthenticated } from "@/lib/db/mutations";
import { env } from "@/lib/env/server";
import type { Gif } from "@/lib/schemas";

export type KlipyGif = {
  id: string;
  title: string;
  file: Record<string, { gif: Gif }>;
};

/** An empty query returns what is trending. */
export async function searchGifs({
  query,
  page = 1,
}: {
  query: string;
  page?: number;
}) {
  await ensureAuthenticated();
  if (!env.KLIPY_API_KEY) throw new Error("GIF search is not configured");
  const q = String(query).slice(0, 80);
  const { data } = await ky
    .get(
      `https://api.klipy.com/api/v1/${env.KLIPY_API_KEY}/gifs/${q ? "search" : "trending"}`,
      {
        searchParams: {
          page: Number(page) || 1,
          per_page: 20,
          q,
          customer_id: "lantern",
          content_filter: "high",
          format_filter: "gif",
          locale: "us",
        },
      },
    )
    .json<{ data: { data: KlipyGif[]; has_next?: boolean } }>();
  return data;
}
