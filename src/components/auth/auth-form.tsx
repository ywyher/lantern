"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type AuthMode, submitAuth } from "@/lib/actions/auth";
import { loginSchema } from "@/lib/community";
import { translate } from "@/lib/locale";
export function AuthForm({ mode, ar }: { mode: AuthMode; ar: boolean }) {
  const t = translate(ar);
  const join = t("join"),
    login = t("login");
  const sign = mode === "join",
    forgot = mode === "forgot",
    reset = mode === "reset";
  const schema = z.object({
    name: sign ? loginSchema.shape.name.unwrap() : z.string().optional(),
    password: forgot ? z.string().optional() : loginSchema.shape.password,
    email: reset
      ? z.string().optional()
      : mode === "login"
        ? z
            .string()
            .trim()
            .pipe(
              z.union([
                loginSchema.shape.email,
                loginSchema.shape.name.unwrap(),
              ]),
            )
        : loginSchema.shape.email,
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });
  const [message, setMessage] = useState("");
  const submit = handleSubmit(async (data) => {
    try {
      const result = await submitAuth(mode, data);
      if (forgot || (sign && !result.token)) setMessage(t("checkEmail"));
      else location.assign(reset ? "/login" : sign ? "/onboarding" : "/feed");
    } catch {
      setMessage(t("authError"));
    }
  });
  return (
    <form noValidate className="stack" onSubmit={submit}>
      <h1>
        {sign
          ? join
          : forgot
            ? t("forgotPassword")
            : reset
              ? t("newPassword")
              : login}
      </h1>
      {sign && (
        <Label>
          {t("usernameHint")}
          <Input
            autoComplete="username"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            {...register("name")}
          />
          {errors.name && (
            <small className="danger" id="name-error">
              {t("invalidName")}
            </small>
          )}
        </Label>
      )}
      {!reset && (
        <Label>
          {mode === "login" ? t("loginHint") : t("emailHint")}
          <Input
            type={mode === "login" ? "text" : "email"}
            autoCapitalize="none"
            spellCheck={false}
            autoComplete={mode === "login" ? "username" : "email"}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
          {errors.email && (
            <small className="danger" id="email-error">
              {mode === "login" ? t("invalidLogin") : t("invalidEmail")}
            </small>
          )}
        </Label>
      )}
      {!forgot && (
        <Label>
          {t("passwordHint")}
          <Input
            type="password"
            autoComplete={sign || reset ? "new-password" : "current-password"}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...register("password")}
          />
          {errors.password && (
            <small className="danger" id="password-error">
              {t("invalidPassword")}
            </small>
          )}
        </Label>
      )}
      <Button className="primary" disabled={isSubmitting} type="submit">
        {sign
          ? join
          : forgot
            ? t("sendReset")
            : reset
              ? t("savePassword")
              : login}
      </Button>
      <div role="status">{Object.keys(errors).length ? "" : message}</div>
      <div className="between">
        <Link href={mode === "login" ? "/join" : "/login"}>
          {mode === "login" ? join : login}
        </Link>
        {mode === "login" && <Link href="/forgot">{t("forgotPassword")}</Link>}
      </div>
    </form>
  );
}
