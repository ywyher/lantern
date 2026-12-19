import {
  ArrowRight,
  HeartHandshake,
  LockKeyhole,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { Illustration } from "@/components/illustration";
import { Button } from "@/components/ui/button";
import { translations } from "@/lib/session";
export default async function LandingPage() {
  const t = await translations();
  const join = t("join"),
    login = t("login");
  return (
    <main className="grid flex-1 items-center gap-8 py-6 motion-safe:animate-page-rise md:grid-cols-2 md:pb-10">
      <div>
        <h1 className="text-[clamp(36px,9vw,56px)] md:text-[clamp(44px,5.3vw,76px)]">
          {t("heroTitle")}
          <br />
          {t("heroPrefix")}
          <em className="relative inline-block text-primary not-italic">
            {t("heroAccent")}
            <svg
              viewBox="0 0 240 18"
              aria-hidden="true"
              className="absolute -bottom-[0.12em] w-full text-[#dd8a37]"
            >
              <path d="M4 15Q94 -3 236 10Q101 7 6 18Z" fill="currentColor" />
            </svg>
          </em>
        </h1>
        <p className="my-7 max-w-md text-lg text-muted-foreground">
          {t("heroDescription")}
        </p>
        <ul className="flex flex-col gap-3 font-medium [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-secondary-foreground">
          <li className="flex items-center gap-3">
            <LockKeyhole />
            {t("privatePoint")}
          </li>
          <li className="flex items-center gap-3">
            <UsersRound />
            {t("groupsPoint")}
          </li>
          <li className="flex items-center gap-3">
            <HeartHandshake />
            {t("supportPoint")}
          </li>
        </ul>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <Button asChild size="lg" className="text-base">
            <Link href="/join">
              {join}
              <ArrowRight className="rtl:rotate-180" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="link" className="text-base">
            <Link href="/login">{login}</Link>
          </Button>
        </div>
      </div>
      <Illustration />
    </main>
  );
}
