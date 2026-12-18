import { translations } from "@/lib/session";
export default async function LearnPage() {
  const t = await translations();
  const learn = t("learn");
  return (
    <main className="narrow">
      {" "}
      <h1>{learn}</h1>
      <p>{t("learnIntro")}</p>
    </main>
  );
}
