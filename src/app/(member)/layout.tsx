import Header from "@/components/header/header";
import { MemberGate } from "@/components/member-gate";
import { language, requireMember } from "@/lib/session";

export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const viewer = await requireMember();
  const ar = await language();
  return (
    <div className="mx-auto w-[min(92%,1080px)]">
      <Header ar={ar} />
      <MemberGate key={viewer.id} viewerId={viewer.id} ar={ar}>
        {children}
      </MemberGate>
    </div>
  );
}
