import { translations } from "@/lib/session";
import { support } from "@/lib/support";
export default async function SupportPage() {
  const t = await translations();
  const help = t("supportTitle");
  return (
    <main className="mx-auto my-8 flex w-full max-w-lg flex-col gap-5 motion-safe:animate-page-rise sm:my-12">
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
