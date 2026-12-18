import { translations } from "@/lib/session";
export default async function RulesPage() {
  const t = await translations();
  const rules = t("rules");
  return (
    <main className="narrow">
      {" "}
      <h1>{rules}</h1>
      <p>{t("rulesIntro")}</p>
      <p>{t("gifDisclosure")}</p>
    </main>
  );
}
