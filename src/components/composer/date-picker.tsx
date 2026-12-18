"use client";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { ar as arabic } from "react-day-picker/locale";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useApp } from "@/lib/providers/member-provider";
export function DatePicker({
  day,
  select,
}: {
  day?: Date;
  select: (day?: Date) => void;
}) {
  const { t, ar } = useApp();
  const [open, setOpen] = useState(false);
  function pick(value?: Date) {
    select(value);
    setOpen(false);
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="date-picker">
          <CalendarDays size={18} />
          {t("optionalDate")}{" "}
          {day && (
            <strong>
              {day.toLocaleDateString(ar ? "ar" : "en", {
                dateStyle: "medium",
              })}
            </strong>
          )}
          <ChevronDown size={16} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="calendar"
        align="start"
        collisionPadding={8}
        aria-label={t("optionalDate")}
      >
        <DayPicker
          mode="single"
          locale={ar ? arabic : undefined}
          dir={ar ? "rtl" : "ltr"}
          labels={{
            labelPrevious: () => t("previousMonth"),
            labelNext: () => t("nextMonth"),
          }}
          defaultMonth={day}
          selected={day}
          onSelect={pick}
        />
        <div className="between">
          <button type="button" onClick={() => pick(new Date())}>
            {t("today")}
          </button>
          <button type="button" disabled={!day} onClick={() => pick()}>
            {t("clearDate")}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
