import {
  ArrowRight,
  HeartHandshake,
  LockKeyhole,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { Illustration } from "@/components/illustration";
import { translations } from "@/lib/session";
export default async function LandingPage() {
  const t = await translations();
  const join = t("join"),
    login = t("login");
  return (
    <main className="hero">
      <div>
        <h1>
          {t("heroTitle")}
          <br />
          {t("heroPrefix")}
          <em>
            {t("heroAccent")}
            <svg viewBox="0 0 240 18" aria-hidden="true">
              <path d="M4 15Q94 -3 236 10Q101 7 6 18Z" fill="currentColor" />
            </svg>
          </em>
        </h1>
        <p>{t("heroDescription")}</p>
        <ul className="points">
          <li>
            <LockKeyhole />
            {t("privatePoint")}
          </li>
          <li>
            <UsersRound />
            {t("groupsPoint")}
          </li>
          <li>
            <HeartHandshake />
            {t("supportPoint")}
          </li>
        </ul>
        <div className="row ctas">
          <Link className="primary" href="/join">
            {join}
            <ArrowRight />
          </Link>
          <Link href="/login">{login}</Link>
        </div>
      </div>
      <Illustration />
    </main>
  );
}
