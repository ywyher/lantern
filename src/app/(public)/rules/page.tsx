import { translations } from "@/lib/session";
export default async function RulesPage() {
  const t = await translations();
  const rules = t("rules");
  return (
    <main className="mx-auto my-8 flex w-full max-w-lg flex-col gap-5 motion-safe:animate-page-rise sm:my-12">
      <h1>{rules}</h1>
      <p>{t("rulesIntro")}</p>
      <p>{t("gifDisclosure")}</p>
    </main>
  );
}
