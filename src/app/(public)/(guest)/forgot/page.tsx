import { AuthForm } from "@/components/auth/auth-form";
import { language } from "@/lib/session";
export default async function ForgotPage() {
  return (
    <main className="narrow">
      <AuthForm mode="forgot" ar={await language()} />
    </main>
  );
}
