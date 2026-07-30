"use client";

import { useTransition, useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { setLocale } from "@/app/actions/locale";
import { useTranslation } from "@/components/providers/LanguageProvider";

const languages = [
  { code: "es", label: "ES", flag: "es" },
  { code: "en", label: "EN", flag: "us" }, // Using US flag for English visually
  { code: "fr", label: "FR", flag: "fr" },
];

export default function LanguageSelector() {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const { locale } = useTranslation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = languages.find((l) => l.code === locale) || languages[0];

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleLanguageChange = (newLocale: string) => {
    setIsOpen(false);
    if (newLocale === locale) return;
    
    startTransition(async () => {
      await setLocale(newLocale);
      router.refresh(); // Refresca la página para cargar el nuevo diccionario desde el servidor
    });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isPending}
        className="flex items-center gap-2.5 text-sm font-medium text-nordic-dark hover:text-mosque dark:text-white dark:hover:text-mosque transition-colors focus:outline-none"
        aria-label="Select language"
      >
        <img
          src={`https://flagcdn.com/w20/${currentLang.flag}.png`}
          srcSet={`https://flagcdn.com/w40/${currentLang.flag}.png 2x`}
          alt={currentLang.label}
          className="w-4 h-auto rounded-[1px] shadow-sm"
        />
        <span>{currentLang.label}</span>
        <span className="material-icons text-sm">{isOpen ? 'expand_less' : 'expand_more'}</span>
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-28 bg-white dark:bg-background-dark border border-gray-100 dark:border-white/10 rounded-lg shadow-xl overflow-hidden z-50">
          <ul className="py-1">
            {languages.map((lang) => (
              <li key={lang.code}>
                <button
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors ${
                    locale === lang.code
                      ? "bg-mosque/10 text-mosque font-semibold dark:bg-mosque/20"
                      : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5"
                  }`}
                >
                  <img
                    src={`https://flagcdn.com/w20/${lang.flag}.png`}
                    srcSet={`https://flagcdn.com/w40/${lang.flag}.png 2x`}
                    alt={lang.label}
                    className="w-4 h-auto rounded-[1px] shadow-sm"
                  />
                  {lang.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
