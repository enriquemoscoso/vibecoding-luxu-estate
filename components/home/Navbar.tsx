"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import LanguageSelector from "@/components/ui/LanguageSelector";
import { useTranslation } from "@/components/providers/LanguageProvider";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
const supabase = createClient();
import { User } from "@supabase/supabase-js";

export default function Navbar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentType = searchParams?.get("type");
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);
    };
    
    fetchUser();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
      }
    );
    
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleTypeFilter = (e: React.MouseEvent<HTMLAnchorElement>, type: string) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("page", "1");
    if (type) {
      params.set("type", type);
    } else {
      params.delete("type");
    }
    router.push(`/?${params.toString()}`, { scroll: false });
  };

  return (
    <nav className="sticky top-0 z-50 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-nordic-dark/10 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-nordic-dark flex items-center justify-center">
              <span className="material-icons text-white text-lg">apartment</span>
            </div>
            <span className="text-xl font-semibold tracking-tight text-nordic-dark dark:text-white">
              LuxeEstate
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <a 
              href="#"
              onClick={(e) => handleTypeFilter(e, "SALE")}
              className={`font-medium text-sm px-1 py-1 transition-all ${
                currentType === "SALE"
                  ? "text-mosque border-b-2 border-mosque"
                  : "text-nordic-dark/70 hover:text-nordic-dark dark:text-white/70 dark:hover:text-white hover:border-b-2 hover:border-nordic-dark/20 dark:hover:border-white/20"
              }`}
            >
              {t("nav.buy")}
            </a>
            <a 
              href="#"
              onClick={(e) => handleTypeFilter(e, "RENT")}
              className={`font-medium text-sm px-1 py-1 transition-all ${
                currentType === "RENT"
                  ? "text-mosque border-b-2 border-mosque"
                  : "text-nordic-dark/70 hover:text-nordic-dark dark:text-white/70 dark:hover:text-white hover:border-b-2 hover:border-nordic-dark/20 dark:hover:border-white/20"
              }`}
            >
              {t("nav.rent")}
            </a>
            <a href="#" className="text-nordic-dark/70 hover:text-nordic-dark dark:text-white/70 dark:hover:text-white font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 dark:hover:border-white/20 px-1 py-1 transition-all">
              {t("nav.sell")}
            </a>
            <a href="#" className="text-nordic-dark/70 hover:text-nordic-dark dark:text-white/70 dark:hover:text-white font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 dark:hover:border-white/20 px-1 py-1 transition-all">
              {t("nav.saved_homes")}
            </a>
          </div>

          <div className="flex items-center space-x-6">
            <LanguageSelector />
            <button className="text-nordic-dark hover:text-mosque dark:text-gray-400 dark:hover:text-white transition-colors">
              <span className="material-icons">search</span>
            </button>
            <button className="text-nordic-dark hover:text-mosque dark:text-gray-400 dark:hover:text-white transition-colors relative">
              <span className="material-icons">notifications_none</span>
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-background-light dark:border-background-dark"></span>
            </button>
            {user ? (
              <div className="flex flex-col items-end justify-center pl-4 border-l border-nordic-dark/10 dark:border-white/10 ml-2 gap-1 py-1">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-mosque dark:text-[#D9ECC8]">
                    {user.user_metadata?.full_name || user.email?.split('@')[0] || t("auth.user")}
                  </span>
                  <div className="w-9 h-9 rounded-full bg-mosque dark:bg-[#D9ECC8] text-white dark:text-nordic-dark flex items-center justify-center shadow-sm overflow-hidden shrink-0 relative">
                    {user.user_metadata?.avatar_url ? (
                      <img
                        src={user.user_metadata.avatar_url}
                        alt="Profile"
                        className="w-full h-full object-cover relative z-10"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : null}
                    <span className="material-icons text-xl absolute">person</span>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    await supabase.auth.signOut();
                    router.refresh();
                  }}
                  className="flex items-center gap-1 text-xs text-nordic-dark/70 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors mr-1"
                >
                  <span className="material-icons text-[14px]">logout</span>
                  {t("auth.logout")}
                </button>
              </div>
            ) : (
              <div className="pl-2 border-l border-nordic-dark/10 dark:border-white/10 ml-2">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-4 py-1.5 text-sm font-medium text-white bg-mosque hover:bg-mosque/90 rounded-lg transition-colors"
                >
                  {t("auth.login")}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu (Hidden by default based on html) */}
      <div className="md:hidden border-t border-nordic-dark/5 bg-background-light dark:bg-background-dark overflow-hidden h-0 transition-all duration-300">
        <div className="px-4 py-2 space-y-1">
          <Link href="/" className="block px-3 py-2 rounded-md text-base font-medium text-mosque bg-mosque/10">{t("nav.buy")}</Link>
          <Link href="#" className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark dark:text-white hover:bg-black/5 dark:hover:bg-white/5">{t("nav.rent")}</Link>
          <Link href="#" className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark dark:text-white hover:bg-black/5 dark:hover:bg-white/5">{t("nav.sell")}</Link>
          <Link href="#" className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark dark:text-white hover:bg-black/5 dark:hover:bg-white/5">{t("nav.saved_homes")}</Link>
        </div>
      </div>
    </nav>
  );
}
