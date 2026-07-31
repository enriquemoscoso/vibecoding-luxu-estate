"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect } from "react";

export default function PropertySearch({ placeholder = "Search..." }: { placeholder?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("query") || "");

  // Sync state if URL changes externally (like clicking the "Propiedades" link in the navbar)
  useEffect(() => {
    const urlQuery = searchParams.get("query") || "";
    setQuery(urlQuery);
  }, [searchParams]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      const currentQuery = searchParams.get("query") || "";
      // Prevenir el bucle infinito comprobando si la búsqueda ha cambiado realmente
      if (query === currentQuery) return;

      const params = new URLSearchParams(searchParams.toString());
      if (query) {
        params.set("query", query);
        params.set("page", "1"); // reset to page 1 on new search
      } else {
        params.delete("query");
      }
      
      // Use replace so we don't build a huge history stack when typing
      router.replace(`${pathname}?${params.toString()}`);
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [query, router, pathname, searchParams]);

  return (
    <div className="relative">
      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[20px]">search</span>
      <input
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="pl-10 pr-4 py-2.5 bg-white dark:bg-[#152e2a] border border-gray-200 dark:border-primary/30 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-nordic dark:text-gray-200 w-full sm:w-64 lg:w-72 shadow-sm transition-all placeholder:text-gray-400"
      />
    </div>
  );
}
