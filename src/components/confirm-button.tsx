"use client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useApp } from "@/lib/providers/member-provider";
export function ConfirmButton({
  label,
  question,
  onAccept,
  className,
}: {
  label: string;
  question: string;
  onAccept: () => void;
  className?: string;
}) {
  const { t } = useApp();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" className={className}>
          {label}
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent className="lantern-dialog">
        <AlertDialogTitle>{label}</AlertDialogTitle>
        <AlertDialogDescription>{question}</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction className="primary" onClick={onAccept}>
            {label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
