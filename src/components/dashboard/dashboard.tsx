"use client";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import MobileNav from "@/components/dashboard/mobile-nav";
import Sidebar from "@/components/dashboard/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="grid gap-12 pt-6 pb-28 md:grid-cols-[230px_minmax(0,680px)] md:pt-10">
      <Sidebar />
      <Suspense
        fallback={
          <main aria-busy="true">
            <Skeleton className="h-40 rounded-2xl" />
          </main>
        }
      >
        {/* The key replays the entrance on each page, not on query changes. */}
        <main
          key={pathname}
          className="flex min-w-0 flex-col gap-6 wrap-anywhere motion-safe:animate-page-rise"
        >
          {children}
        </main>
      </Suspense>
      <MobileNav />
    </div>
  );
}
