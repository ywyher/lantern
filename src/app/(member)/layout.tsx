import { Brand, Tools } from "@/components/brand";
import { MemberProvider } from "@/lib/providers/member-provider";
import { language, requireMember } from "@/lib/session";
export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireMember(),
    ar = await language();
  return (
    <div className="shell">
      <header className="between">
        <Brand ar={ar} />
        <Tools ar={ar} />
      </header>
      <MemberProvider key={user.id} ar={ar} viewer={user.id}>
        {children}
      </MemberProvider>
    </div>
  );
}
