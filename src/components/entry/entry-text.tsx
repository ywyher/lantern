import { cn } from "@/lib/utils";

/** Member writing keeps its own direction, whatever the interface language. */
export default function EntryText({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  if (!children) return null;
  return (
    <p
      dir="auto"
      className={cn("whitespace-pre-wrap wrap-anywhere", className)}
    >
      {children}
    </p>
  );
}
