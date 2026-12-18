"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import ky from "ky";
import {
  ArrowRight,
  ArrowUpRight,
  HeartHandshake,
  LockKeyhole,
  UsersRound,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { loginSchema } from "@/lib/community";
import { support } from "@/lib/support";
import { Brand, Tools } from "./brand";
import { Illustration } from "./illustration";
export function PublicPage({ ar, path }: { ar: boolean; path: string }) {
  const t = (en: string, a: string) => (ar ? a : en);
  const join = t("Join the community", "انضم إلى المجتمع"),
    login = t("Log in", "تسجيل الدخول"),
    learn = t("Learn", "تعرّف علينا"),
    help = t("Support / helplines", "الدعم وخطوط المساعدة"),
    rules = t("Rules", "القواعد");
  const url = process.env.NEXT_PUBLIC_PRESENTATION_URL;
  const sign = path === "join",
    forgot = path === "forgot",
    reset = path === "reset";
  const schema = z.object({
    name: sign ? loginSchema.shape.name.unwrap() : z.string().optional(),
    password: forgot ? z.string().optional() : loginSchema.shape.password,
    email: reset ? z.string().optional() : loginSchema.shape.email,
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });
  const [message, setMessage] = useState("");
  const submit = handleSubmit(async (data) => {
    try {
      const result = await ky
        .post(
          "/api/auth/" +
            (sign
              ? "sign-up/email"
              : forgot
                ? "request-password-reset"
                : reset
                  ? "reset-password"
                  : "sign-in/email"),
          {
            json: forgot
              ? { ...data, redirectTo: `${location.origin}/reset` }
              : reset
                ? {
                    token: new URLSearchParams(location.search).get("token"),
                    newPassword: data.password,
                  }
                : { ...data, callbackURL: `${location.origin}/feed` },
          },
        )
        .json<{ token?: string }>();
      if (forgot || (sign && !result.token))
        setMessage(
          t("Check your email for a link.", "تحقّق من بريدك الإلكتروني."),
        );
      else location.assign(reset ? "/login" : sign ? "/onboarding" : "/feed");
    } catch {
      setMessage(
        t(
          "Couldn’t continue. Check your details or try again later.",
          "تعذر المتابعة. تحقّق من البيانات وحاول لاحقًا.",
        ),
      );
    }
  });
  return (
    <div className="public">
      <header className="between">
        <Brand ar={ar} />
        <Tools ar={ar} />
      </header>
      {!path ? (
        <main className="hero">
          <div>
            <h1>
              {t("A little light.", "قليل من النور.")}
              <br />
              {t("A place to ", "مكان ")}
              <em>
                {t("belong.", "يجمعنا.")}
                <svg viewBox="0 0 240 18" aria-hidden="true">
                  <path
                    d="M4 15Q94 -3 236 10Q101 7 6 18Z"
                    fill="currentColor"
                  />
                </svg>
              </em>
            </h1>
            <p>
              {t(
                "A community for people living with hepatitis, built around shared interests, not just the illness.",
                "مجتمع للمتعايشين مع التهاب الكبد، يجمعنا ما نحبّه وما نتشاركه من اهتمامات تتجاوز المرض.",
              )}
            </p>
            <ul className="points">
              <li>
                <LockKeyhole />
                {t("Private and pseudonymous", "خصوصية وأسماء مستعارة")}
              </li>
              <li>
                <UsersRound />
                {t(
                  "Groups for music, cooking, gaming and more",
                  "مساحات للموسيقى والطبخ والألعاب والمزيد",
                )}
              </li>
              <li>
                <HeartHandshake />
                {t(
                  "Peer support, not medical advice",
                  "دعم الأقران وليس نصيحة طبية",
                )}
              </li>
            </ul>
            <div className="row ctas">
              <a className="primary" href="/join">
                {join}
                <ArrowRight />
              </a>
              <a href="/login">{login}</a>
            </div>
          </div>
          <Illustration />
        </main>
      ) : (
        <main className="narrow">
          {path === "learn" ? (
            <>
              <h1>{learn}</h1>
              <p>
                {t(
                  "Start with something you love. Join a space, read along or write under a nickname. Only members can see shared posts. Your journal and letters stay private until you share them.",
                  "ابدأ بما تحب. انضم لمساحة أو اقرأ أو اكتب باسم مستعار. الأعضاء فقط يرون المنشورات. يومياتك ورسائلك خاصة حتى تشاركها.",
                )}
              </p>
            </>
          ) : path === "rules" ? (
            <>
              <h1>{rules}</h1>
              <p>
                {t(
                  "Be kind. Share your experience without recommending treatments. No selling, harassment or revealing someone’s identity. Report anything that makes you feel unsafe.",
                  "كن لطيفًا. شارك تجربتك دون تقديم نصائح طبية أو اقتراح علاجات. يُمنع البيع والمضايقة وكشف هوية الآخرين. أبلغ عن أي محتوى يزعجك.",
                )}
              </p>
              <p>
                {t(
                  "Klipy provides the GIF picker and receives your search terms. Loading a GIF contacts Klipy.",
                  "تقدّم Klipy خدمة الصور المتحركة وتتلقى كلمات البحث. يتصل تحميل الصور بخوادمها.",
                )}
              </p>
            </>
          ) : path === "support" ? (
            <>
              <h1>{help}</h1>
              <p>
                {t(
                  "You deserve support. If you’re in immediate danger, contact local emergency services.",
                  "أنت تستحق الدعم. إذا كنت في خطر مباشر فاتصل بخدمات الطوارئ المحلية.",
                )}
              </p>
              {support.map((c) => (
                <p key={c.country}>
                  {ar ? c.ar : c.country} —{" "}
                  {c.number ||
                    t(
                      "TODO · number awaiting verification",
                      "قيد التحقق من الرقم",
                    )}
                </p>
              ))}
            </>
          ) : (
            <form className="stack" onSubmit={submit}>
              <h1>
                {sign
                  ? join
                  : forgot
                    ? t("Forgot password?", "نسيت كلمة المرور؟")
                    : reset
                      ? t("New password", "كلمة مرور جديدة")
                      : login}
              </h1>
              {sign && (
                <label>
                  {t(
                    "Pseudonym · 3–24 letters, digits, _ or -",
                    "اسم مستعار · ٣–٢٤ حرفًا أو رقمًا أو _ أو -",
                  )}
                  <input autoComplete="username" {...register("name")} />
                </label>
              )}
              {!reset && (
                <label>
                  {t("Email · always private", "البريد الإلكتروني · خاص دائمًا")}
                  <input
                    type="email"
                    autoComplete="email"
                    {...register("email")}
                  />
                </label>
              )}
              {!forgot && (
                <label>
                  {t(
                    "Password · 8 or more characters",
                    "كلمة المرور · ٨ أحرف على الأقل",
                  )}
                  <input
                    type="password"
                    autoComplete={
                      sign || reset ? "new-password" : "current-password"
                    }
                    {...register("password")}
                  />
                </label>
              )}
              <Button className="primary" disabled={isSubmitting} type="submit">
                {sign
                  ? join
                  : forgot
                    ? t("Send reset link", "أرسل رابط التعيين")
                    : reset
                      ? t("Save password", "حفظ كلمة المرور")
                      : login}
              </Button>
              <div role="status">
                {Object.keys(errors).length
                  ? t("Check the fields above.", "تحقّق من الحقول أعلاه.")
                  : message}
              </div>
              <div className="between">
                <a href={path === "login" ? "/join" : "/login"}>
                  {path === "login" ? join : login}
                </a>
                {path === "login" && (
                  <a href="/forgot">
                    {t("Forgot password?", "نسيت كلمة المرور؟")}
                  </a>
                )}
              </div>
            </form>
          )}
        </main>
      )}
      <footer>
        <a href="/learn">{learn}</a>
        <a href="/support">{help}</a>
        <a href={url || "/learn"} target="_blank" rel="noreferrer">
          {t("About this project", "عن المشروع")}
          <ArrowUpRight size={15} />
        </a>
        <a href="/rules">{rules}</a>
      </footer>
    </div>
  );
}
