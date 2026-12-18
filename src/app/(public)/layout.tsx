import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Brand, Tools } from "@/components/brand";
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
    <div className="public">
      <header className="between">
        <Brand ar={ar} />
        <Tools ar={ar} />
      </header>
      {children}
      <footer>
        <Link href="/learn">{learn}</Link>
        <Link href="/support">{help}</Link>
        <Link
          prefetch={false}
          href={url || "/learn"}
          target="_blank"
          rel="noreferrer"
        >
          {t("aboutProject")}
          <ArrowUpRight size={15} />
        </Link>
        <Link href="/rules">{rules}</Link>
      </footer>
    </div>
  );
}
