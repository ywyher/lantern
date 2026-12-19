"use client";
import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function LanguageToggle({
  ar,
  label,
}: {
  ar: boolean;
  label: string;
}) {
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={() => {
        // biome-ignore lint/suspicious/noDocumentCookie: SameSite language preference supports older browsers.
        document.cookie = `lang=${ar ? "en" : "ar"}; Path=/; Max-Age=31536000; SameSite=Lax`;
        router.refresh();
      }}
    >
      <Languages />
      {label}
    </Button>
  );
}
