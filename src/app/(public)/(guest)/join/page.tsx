import { AuthForm } from "@/components/auth/auth-form";
import { language } from "@/lib/session";
export default async function JoinPage() {
  return (
    <main className="narrow">
      <AuthForm mode="join" ar={await language()} />
    </main>
  );
}
