"use client";

import { useState } from "react";
import FilterModal from "./FilterModal";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslation } from "@/components/providers/LanguageProvider";

export default function HeroSection() {
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mainSearch, setMainSearch] = useState(searchParams?.get("location") || "");
  const { t } = useTranslation();

  const handleQuickFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("page", "1");
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/?${params.toString()}`, { scroll: false });
  };

  const handleMainSearch = () => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("page", "1");
    if (mainSearch) {
      params.set("location", mainSearch);
    } else {
      params.delete("location");
    }
    router.push(`/?${params.toString()}`, { scroll: false });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleMainSearch();
    }
  };

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-3xl mx-auto text-center space-y-8">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-nordic-dark dark:text-white leading-tight">
          {t("hero.title_find")}{" "}
          <span className="relative inline-block">
            <span className="relative z-10 font-medium">{t("hero.title_sanctuary")}</span>
            <span className="absolute bottom-2 left-0 w-full h-3 bg-mosque/20 -rotate-1 z-0"></span>
          </span>
          .
        </h1>
        
        <div className="relative group max-w-2xl mx-auto">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <span className="material-icons text-nordic-muted text-2xl group-focus-within:text-mosque transition-colors">
              search
            </span>
          </div>
          <input
            className="block w-full pl-12 pr-4 py-4 rounded-xl border-none bg-white dark:bg-white/5 text-nordic-dark dark:text-white shadow-soft placeholder-nordic-muted/60 focus:ring-2 focus:ring-mosque focus:bg-white dark:focus:bg-white/10 transition-all text-lg"
            placeholder={t("hero.search_placeholder")}
            type="text"
            value={mainSearch}
            onChange={(e) => setMainSearch(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button 
            onClick={handleMainSearch}
            className="absolute inset-y-2 right-2 px-6 bg-mosque hover:bg-mosque/90 text-white font-medium rounded-lg transition-colors flex items-center justify-center shadow-lg shadow-mosque/20"
          >
            {t("hero.search_button")}
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 overflow-x-auto hide-scroll py-2 px-4 -mx-4">
          <button 
            onClick={() => handleQuickFilter("propertyType", "")}
            className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all ${
              !searchParams?.get("propertyType") || searchParams?.get("propertyType") === "Any Type"
                ? "bg-nordic-dark text-white shadow-lg shadow-nordic-dark/10 hover:-translate-y-0.5" 
                : "bg-white dark:bg-white/5 border border-nordic-dark/5 text-nordic-muted hover:text-nordic-dark hover:border-mosque/50 dark:hover:text-white hover:bg-mosque/5"
            }`}
          >
            {t("hero.filter_all")}
          </button>
          {["house", "apartment", "villa", "penthouse"].map((type) => (
            <button 
              key={type}
              onClick={() => handleQuickFilter("propertyType", type.toUpperCase())}
              className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all ${
                searchParams?.get("propertyType") === type.toUpperCase()
                  ? "bg-nordic-dark text-white shadow-lg shadow-nordic-dark/10 hover:-translate-y-0.5" 
                  : "bg-white dark:bg-white/5 border border-nordic-dark/5 text-nordic-muted hover:text-nordic-dark hover:border-mosque/50 dark:hover:text-white hover:bg-mosque/5"
              }`}
            >
              {t(`hero.filter_${type}`)}
            </button>
          ))}
          
          <div className="w-px h-6 bg-nordic-dark/10 mx-2"></div>
          
          <button 
            onClick={() => setIsFilterModalOpen(true)}
            className="whitespace-nowrap flex items-center gap-1 px-4 py-2 rounded-full text-nordic-dark dark:text-white font-medium text-sm hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <span className="material-icons text-base">tune</span> {t("hero.filters")}
          </button>
        </div>
      </div>
      <FilterModal isOpen={isFilterModalOpen} onClose={() => setIsFilterModalOpen(false)} />
    </section>
  );
}
