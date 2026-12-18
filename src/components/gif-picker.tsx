import { useInfiniteQuery } from "@tanstack/react-query";
import ky from "ky";
import Image from "next/image";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import type { Command } from "@/lib/community";
import { useApp } from "./context";

type Gif = NonNullable<Command["gif"]>;
type KlipyGif = {
  id: string;
  title: string;
  file: Record<string, { gif: Gif }>;
};
export function GifPicker({ onGifClick }: { onGifClick: (g: Gif) => void }) {
  const { t } = useApp();
  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebounce(query, 600);
  const { data, error, isLoading, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["gifs", debouncedQuery],
      queryFn: ({ pageParam }) =>
        ky
          .get("/api/gifs", {
            searchParams: { page: pageParam, q: debouncedQuery },
          })
          .json<{ data: KlipyGif[] }>(),
      getNextPageParam: (lastPage, allPages) =>
        lastPage.data.length ? allPages.length + 1 : undefined,
      initialPageParam: 1,
      gcTime: 0,
    });
  const gifs = data?.pages.flatMap((page) => page.data ?? []) ?? [];
  return (
    <div className="stack">
      <label>
        {t(
          "Search Klipy · sends your search terms",
          "بحث Klipy · تتم مشاركة كلمات بحثك",
        )}
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {isLoading
        ? "…"
        : error || !gifs.length
          ? t("No results", "لا توجد نتائج")
          : null}
      <div className="grid grid-cols-3 gap-1">
        {gifs.map((g) => {
          const gif = g.file.sm?.gif || g.file.md?.gif || g.file.hd.gif;
          return (
            <button
              type="button"
              key={g.id}
              onClick={() => onGifClick(g.file.hd?.gif || gif)}
            >
              <Image
                unoptimized
                src={gif.url}
                width={gif.width}
                height={gif.height}
                alt={g.title || "GIF"}
              />
            </button>
          );
        })}
      </div>
      {hasNextPage && (
        <button type="button" onClick={() => fetchNextPage()}>
          {t("More", "المزيد")}
        </button>
      )}
    </div>
  );
}
