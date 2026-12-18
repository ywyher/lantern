import { ArrowUpRight } from "lucide-react";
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
        <a href="/learn">{learn}</a>
        <a href="/support">{help}</a>
        <a href={url || "/learn"} target="_blank" rel="noreferrer">
          {t("aboutProject")}
          <ArrowUpRight size={15} />
        </a>
        <a href="/rules">{rules}</a>
      </footer>
    </div>
  );
}
