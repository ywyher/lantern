import { AuthForm } from "@/components/auth/auth-form";
import { language } from "@/lib/session";
export default async function LoginPage() {
  return (
    <main className="narrow">
      <AuthForm mode="login" ar={await language()} />
    </main>
  );
}
