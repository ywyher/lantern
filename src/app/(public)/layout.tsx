import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Header from "@/components/header/header";
import { language, translations } from "@/lib/session";
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ar = await language(),
    t = await translations();
  const learn = t("learn"),
    help = t("supportTitle"),
    rules = t("rules");
  const url = process.env.NEXT_PUBLIC_PRESENTATION_URL;
  return (
    <div className="mx-auto flex min-h-svh w-[min(92%,1080px)] flex-col">
      <Header ar={ar} />
      {children}
      <footer className="mt-auto flex flex-wrap items-center gap-x-8 gap-y-3 border-t py-6 text-sm text-muted-foreground [&_a]:hover:text-primary">
        <Link href="/learn">{learn}</Link>
        <Link href="/support">{help}</Link>
        <Link
          prefetch={false}
          href={url || "/learn"}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1"
        >
          {t("aboutProject")}
          <ArrowUpRight size={15} />
        </Link>
        <Link href="/rules">{rules}</Link>
      </footer>
    </div>
  );
}
