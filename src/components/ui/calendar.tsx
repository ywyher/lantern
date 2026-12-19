"use client";

import type * as React from "react";
import { DayPicker, getDefaultClassNames } from "react-day-picker";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/index";

function Calendar({
  className,
  classNames,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const defaults = getDefaultClassNames();
  const navButton = cn(
    buttonVariants({ variant: "ghost", size: "icon-sm" }),
    "rtl:rotate-180",
  );
  return (
    <DayPicker
      data-slot="calendar"
      className={cn("w-fit", className)}
      classNames={{
        months: cn("relative", defaults.months),
        month: cn("flex flex-col gap-3", defaults.month),
        nav: cn("absolute inset-x-0 top-0 flex justify-between", defaults.nav),
        button_previous: navButton,
        button_next: navButton,
        chevron: "size-4 fill-current",
        month_caption: cn(
          "flex h-8 items-center justify-center font-semibold",
          defaults.month_caption,
        ),
        month_grid: "border-collapse",
        weekday: "size-9 text-xs font-normal text-muted-foreground",
        day: "p-0 text-center",
        day_button: cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "font-normal in-data-[selected=true]:bg-primary in-data-[selected=true]:text-primary-foreground in-data-[today=true]:border",
        ),
        outside: "text-muted-foreground opacity-50",
        ...classNames,
      }}
      {...props}
    />
  );
}

export { Calendar };
