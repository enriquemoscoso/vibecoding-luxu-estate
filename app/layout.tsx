import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Home Discover Screen - Premium Real Estate",
  description: "Find your sanctuary.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale = cookieStore.get("NEXT_LOCALE")?.value || "es";
  const dictionary = await getDictionary(locale);

  return (
    <html lang={locale} className="h-full antialiased selection:bg-mosque selection:text-white">
      <head>
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet"/>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/>
      </head>
      <body className="min-h-full flex flex-col font-display">
        <LanguageProvider dictionary={dictionary} locale={locale}>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
