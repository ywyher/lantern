"use client";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useState } from "react";
import { arSA, enUS } from "react-day-picker/locale";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTranslation } from "@/lib/hooks/use-translation";
import { formatDay } from "@/lib/utils/date";

export default function DatePicker({
  day,
  onSelect,
}: {
  day?: Date;
  onSelect: (day?: Date) => void;
}) {
  const { t, ar, dir, locale } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  function handleSelect(value?: Date) {
    onSelect(value);
    setIsOpen(false);
  }
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="justify-start">
          <CalendarDays />
          {t("optionalDate")}
          {day && <strong>{formatDay(day, locale)}</strong>}
          <ChevronDown className="ms-auto" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-3"
        align="start"
        collisionPadding={8}
        aria-label={t("optionalDate")}
      >
        <Calendar
          mode="single"
          locale={ar ? arSA : enUS}
          dir={dir}
          labels={{
            labelPrevious: () => t("previousMonth"),
            labelNext: () => t("nextMonth"),
          }}
          defaultMonth={day}
          selected={day}
          onSelect={handleSelect}
        />
        <div className="flex justify-between border-t pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleSelect(new Date())}
          >
            {t("today")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!day}
            onClick={() => handleSelect()}
          >
            {t("clearDate")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
