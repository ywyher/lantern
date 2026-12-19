import LettersNav from "@/app/(member)/(dashboard)/letters/components/letters-nav";

export default function LettersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <LettersNav />
      {children}
    </>
  );
}
