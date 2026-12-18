import { AuthForm } from "@/components/auth/auth-form";
import { language } from "@/lib/session";
export default async function ResetPage() {
  return (
    <main className="narrow">
      <AuthForm mode="reset" ar={await language()} />
    </main>
  );
}
