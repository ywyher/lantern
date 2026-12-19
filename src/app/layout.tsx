import "./globals.css";
import localFont from "next/font/local";
import { cookies } from "next/headers";
import { ThemeProvider } from "next-themes";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Toaster } from "@/components/ui/sonner";
import { ReactQueryProvider } from "@/lib/providers/react-query-provider";

// Next's Arial fallback would cover the other script before its own font does.
const display = localFont({
  src: "../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2",
  variable: "--display",
  adjustFontFallback: false,
});
const sans = localFont({
  src: "../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  variable: "--sans",
  adjustFontFallback: false,
});
const arabic = localFont({
  src: "../../node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-arabic-wght-normal.woff2",
  variable: "--arabic",
  adjustFontFallback: false,
});
export const metadata = {
  title: "Lantern · فانوس",
  robots: { index: false, follow: false },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ar = (await cookies()).get("lang")?.value === "ar";
  return (
    <html
      lang={ar ? "ar" : "en"}
      dir={ar ? "rtl" : "ltr"}
      suppressHydrationWarning
    >
      <body
        className={`${display.variable} ${sans.variable} ${arabic.variable}`}
      >
        <ThemeProvider attribute="class" defaultTheme="light">
          <NuqsAdapter>
            <ReactQueryProvider>
              {children}
              <Toaster dir={ar ? "rtl" : "ltr"} />
            </ReactQueryProvider>
          </NuqsAdapter>
        </ThemeProvider>
      </body>
    </html>
  );
}
