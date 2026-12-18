import Link from "next/link";
import { translations } from "@/lib/session";
export default async function MissingPage() {
  const t = await translations();
  return (
    <main className="narrow">
      <small>404</small>
      <h1>{t("pageMissing")}</h1>
      <Link className="primary" href="/">
        {t("backHome")}
      </Link>
    </main>
  );
}
