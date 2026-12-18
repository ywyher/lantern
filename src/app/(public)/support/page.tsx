import { translations } from "@/lib/session";
import { support } from "@/lib/support";
export default async function SupportPage() {
  const t = await translations();
  const help = t("supportTitle");
  return (
    <main className="narrow">
      {" "}
      <h1>{help}</h1>
      <p>{t("supportIntro")}</p>
      {support.map((c) => (
        <p key={c.country}>
          {t.label(c.country)} — {c.number || t("pendingVerification")}
        </p>
      ))}
    </main>
  );
}
