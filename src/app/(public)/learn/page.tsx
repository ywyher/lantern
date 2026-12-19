import { translations } from "@/lib/session";
export default async function LearnPage() {
  const t = await translations();
  const learn = t("learn");
  return (
    <main className="mx-auto my-8 flex w-full max-w-lg flex-col gap-5 motion-safe:animate-page-rise sm:my-12">
      <h1>{learn}</h1>
      <p>{t("learnIntro")}</p>
    </main>
  );
}
