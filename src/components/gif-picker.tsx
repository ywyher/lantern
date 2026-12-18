import { useInfiniteQuery } from "@tanstack/react-query";
import ky from "ky";
import Image from "next/image";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type Gif, gifSchema } from "@/lib/commands";
import { useApp } from "@/lib/providers/member-provider";

type KlipyGif = {
  id: string;
  title: string;
  file: Record<string, { gif: Gif }>;
};
export function GifPicker({ onGifClick }: { onGifClick: (g: Gif) => void }) {
  const { t } = useApp();
  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebounce(query, 600);
  const {
    data,
    error,
    isLoading,
    fetchNextPage,
    hasNextPage,
    refetch,
    isFetchingNextPage,
  } = useInfiniteQuery({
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
    retry: false,
  });
  const gifs = data?.pages.flatMap((page) => page.data ?? []) ?? [];
  return (
    <div className="stack">
      <Label>
        {t("gifSearch")}
        <Input
          maxLength={80}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </Label>
      {isLoading ? (
        "…"
      ) : error ? (
        <button type="button" onClick={() => refetch()}>
          {t("retry")}
        </button>
      ) : !gifs.length ? (
        t("noResults")
      ) : null}
      <div className="gif-grid grid grid-cols-3 gap-1">
        {gifs.map((g) => {
          const options = [
            g.file?.sm?.gif,
            g.file?.md?.gif,
            g.file?.hd?.gif,
          ].filter((gif) => gifSchema.safeParse(gif).success);
          const gif = options[0];
          if (!gif) return null;
          return (
            <button
              type="button"
              key={g.id}
              onClick={() => onGifClick(options.at(-1) || gif)}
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
        <button
          type="button"
          disabled={isFetchingNextPage}
          onClick={() => fetchNextPage()}
        >
          {t("more")}
        </button>
      )}
    </div>
  );
}
