"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { EntryCard } from "@/components/entries/entries";
import { useEntries } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
export function Discussion({ id }: { id: string }) {
  const { t } = useApp();
  const [post] = useEntries("post", id);
  return (
    <>
      <div className="between">
        <h1>{t("discussion")}</h1>
        <Link href="/feed">
          <ArrowLeft className="rtl:rotate-180" size={18} />
          {t("feed")}
        </Link>
      </div>
      {post ? (
        <EntryCard key={id} item={post} discussion />
      ) : (
        <p>{t("postUnavailable")}</p>
      )}
    </>
  );
}
