"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setLocale } from "@/app/actions/locale";
import { useTranslation } from "@/components/providers/LanguageProvider";

const languages = [
  { code: "es", label: "ES" },
  { code: "en", label: "EN" },
  { code: "fr", label: "FR" },
];

export default function LanguageSelector() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { locale } = useTranslation();

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLocale = e.target.value;
    startTransition(async () => {
      await setLocale(newLocale);
      router.refresh(); // Refresca la página para cargar el nuevo diccionario desde el servidor
    });
  };

  return (
    <select
      value={locale}
      onChange={handleLanguageChange}
      disabled={isPending}
      className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer hover:text-emerald-700 transition-colors"
      aria-label="Select language"
    >
      {languages.map((lang) => (
        <option key={lang.code} value={lang.code} className="text-slate-900">
          {lang.label}
        </option>
      ))}
    </select>
  );
}
