import { AuthForm } from "@/components/auth/auth-form";
import { language } from "@/lib/session";
export default async function ForgotPage() {
  return (
    <main className="mx-auto my-8 flex w-full max-w-lg flex-col gap-5 motion-safe:animate-page-rise sm:my-12">
      <AuthForm mode="forgot" ar={await language()} />
    </main>
  );
}
