import { useInfiniteQuery } from "@tanstack/react-query";
import ky from "ky";
import { Search, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import { Input } from "@/components/ui/input";
import { type Gif, gifSchema } from "@/lib/commands";
import { useApp } from "@/lib/providers/member-provider";

type KlipyGif = {
  id: string;
  title: string;
  file: Record<string, { gif: Gif }>;
};
export function GifPicker({
  onClose,
  onGifClick,
}: {
  onClose: () => void;
  onGifClick: (g: Gif) => void;
}) {
  const { t } = useApp();
  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebounce(query.trim(), 300);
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
    queryFn: ({ pageParam, signal }) =>
      ky
        .get("/api/gifs", {
          signal,
          searchParams: { page: pageParam, q: debouncedQuery },
        })
        .json<{ data: KlipyGif[]; has_next?: boolean }>(),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.has_next !== false && lastPage.data.length
        ? allPages.length + 1
        : undefined,
    initialPageParam: 1,
    gcTime: 0,
    retry: false,
  });
  const gifs = data?.pages.flatMap((page) => page.data ?? []) ?? [];
  return (
    <>
      <div className="gif-search">
        <Search size={18} />

        <Input
          type="search"
          aria-label={t("searchGif")}
          placeholder={t("searchGif")}
          maxLength={80}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="button" onClick={onClose} aria-label={t("close")}>
          <X size={20} />
        </button>
      </div>
      <small>{t("gifSearch")}</small>
      <div className="gif-results" key={debouncedQuery}>
        {!query.trim() && <strong>{t("trending")}</strong>}
        {isLoading || query.trim() !== debouncedQuery ? (
          <div role="status" className="gif-loading">
            …
          </div>
        ) : error ? (
          <button type="button" onClick={() => refetch()}>
            {t("retry")}
          </button>
        ) : !gifs.length ? (
          t("noResults")
        ) : null}
        {query.trim() === debouncedQuery && (
          <div className="gif-grid">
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
        )}
        {hasNextPage && !error && query.trim() === debouncedQuery && (
          <button
            type="button"
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
          >
            {t("more")}
          </button>
        )}
      </div>
    </>
  );
}
