"use client";
import { useInfiniteQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { searchGifs } from "@/lib/actions/gif";
import { useTranslation } from "@/lib/hooks/use-translation";
import { type Gif, gifSchema } from "@/lib/schemas";

export default function GifPicker({
  disabled,
  onGifClick,
}: {
  disabled: boolean;
  onGifClick: (gif: Gif) => void;
}) {
  const { t, dir } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full font-extrabold"
          disabled={disabled}
        >
          GIF
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="flex h-[min(470px,70dvh,var(--radix-popover-content-available-height))] w-[min(440px,calc(100vw-24px))] flex-col gap-3"
        aria-label={t("searchGif")}
        side="top"
        collisionPadding={12}
        dir={dir}
      >
        <GifSearch
          onGifClick={(gif) => {
            onGifClick(gif);
            setIsOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function GifSearch({ onGifClick }: { onGifClick: (gif: Gif) => void }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [search] = useDebounce(query.trim(), 300);
  const {
    data,
    error,
    isLoading,
    fetchNextPage,
    hasNextPage,
    refetch,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["gifs", search],
    queryFn: ({ pageParam }) => searchGifs({ query: search, page: pageParam }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.has_next !== false && lastPage.data.length
        ? allPages.length + 1
        : undefined,
    initialPageParam: 1,
    gcTime: 0,
    retry: false,
  });
  // Show a small preview, but post the sharpest version available.
  const gifs = (data?.pages.flatMap((page) => page.data ?? []) ?? []).flatMap(
    ({ id, title, file }) => {
      const sizes = [file?.sm?.gif, file?.md?.gif, file?.hd?.gif].filter(
        (gif) => gifSchema.safeParse(gif).success,
      );
      return sizes.length
        ? [{ id, title, preview: sizes[0], best: sizes[sizes.length - 1] }]
        : [];
    },
  );
  return (
    <>
      <Input
        type="search"
        aria-label={t("searchGif")}
        placeholder={t("searchGif")}
        maxLength={80}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <p className="text-sm text-muted-foreground">{t("gifSearch")}</p>
      <div className="min-h-0 flex-1 overflow-auto overscroll-contain">
        {isLoading || query.trim() !== search ? (
          <p role="status" className="p-3 text-center">
            …
          </p>
        ) : error ? (
          <Button type="button" variant="ghost" onClick={() => refetch()}>
            {t("retry")}
          </Button>
        ) : !gifs.length ? (
          <p>{t("noResults")}</p>
        ) : (
          <>
            {!search && <strong className="mb-2 block">{t("trending")}</strong>}
            <div className="columns-[110px] gap-1.5">
              {gifs.map(({ id, title, preview, best }) => (
                <button
                  type="button"
                  key={id}
                  className="mb-1.5 block w-full break-inside-avoid rounded-md outline-primary hover:outline-3 focus-visible:outline-3"
                  onClick={() => onGifClick(best)}
                >
                  <Image
                    unoptimized
                    className="w-full rounded-md"
                    src={preview.url}
                    width={preview.width}
                    height={preview.height}
                    alt={title || "GIF"}
                  />
                </button>
              ))}
            </div>
            {hasNextPage && (
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
              >
                {t("more")}
              </Button>
            )}
          </>
        )}
      </div>
    </>
  );
}
