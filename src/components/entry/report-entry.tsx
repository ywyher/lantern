"use client";
import { Flag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { reportEntry } from "@/lib/actions/reports";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { reportQueries } from "@/lib/queries/reports";

export default function ReportEntry({ id }: { id: string }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [body, setBody] = useState("");
  const report = useAction(reportEntry, { refresh: [reportQueries._def] });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!(await report.run({ id, body }))) return;
    setBody("");
    setIsOpen(false);
    toast.success(t("reportSent"));
  }
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("report")}
        >
          <Flag />
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogTitle>{t("report")}</DialogTitle>
        <DialogDescription>{t("reportPrompt")}</DialogDescription>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <Textarea
            dir="auto"
            aria-label={t("reportPrompt")}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={8000}
            required
          />
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {t("cancel")}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={report.isPending || !body.trim()}>
              {t("send")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
