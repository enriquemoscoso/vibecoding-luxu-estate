import Link from "next/link";
import { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import Image from "next/image";
import LanguageSelector from "@/components/ui/LanguageSelector";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cookies } from "next/headers";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  const cookieStore = await cookies();
  const locale = cookieStore.get("NEXT_LOCALE")?.value || "es";
  const dictionary = await getDictionary(locale);
  const t = dictionary.admin || {};
  const tAuth = dictionary.auth || {};
  
  const fullName = user?.user_metadata?.full_name || user?.email || "Admin";
  const avatarUrl = user?.user_metadata?.avatar_url;

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-nordic dark:text-gray-100 min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white dark:bg-[#152e2a] border-b border-primary/10 dark:border-primary/20 backdrop-blur-md bg-opacity-90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo & Primary Nav */}
            <div className="flex">
              <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
                <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-white font-bold text-lg">L</div>
                <span className="font-bold text-xl tracking-tight text-nordic dark:text-white">LuxeEstate</span>
              </Link>
              <div className="hidden md:ml-10 md:flex md:space-x-8">
                <Link className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-primary hover:border-primary/30 transition-colors dark:text-gray-400" href="/admin/properties">
                  {t.properties || "Properties"}
                </Link>
                <Link className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-primary hover:border-primary/30 transition-colors dark:text-gray-400" href="/admin/users">
                  {t.users || "Users"}
                </Link>
              </div>
            </div>
            {/* Secondary Nav / Profile */}
            <div className="flex items-center gap-4">
              <LanguageSelector />
              <button className="p-2 rounded-full text-gray-400 hover:text-primary hover:bg-primary/5 transition-colors">
                <span className="material-symbols-outlined text-xl">notifications</span>
              </button>
              <div className="relative group pl-4 border-l border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3 cursor-pointer pb-1">
                  <div className="flex flex-col items-end hidden sm:flex">
                    <span className="text-sm font-semibold text-nordic dark:text-white">{fullName}</span>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-gray-200 overflow-hidden ring-2 ring-white dark:ring-primary/20 flex items-center justify-center relative">
                    {avatarUrl ? (
                      <Image src={avatarUrl} alt={fullName} fill className="object-cover" />
                    ) : (
                      <span className="material-symbols-outlined text-gray-500">person</span>
                    )}
                  </div>
                </div>
                
                {/* Dropdown Menu */}
                <div className="absolute right-0 top-full pt-1 w-32 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="bg-white dark:bg-[#152e2a] rounded-lg shadow-lg border border-gray-100 dark:border-primary/20 p-1">
                    <Link href="/" className="flex items-center justify-end gap-2 px-3 py-2 text-sm text-nordic dark:text-gray-300 hover:text-primary dark:hover:text-primary hover:bg-gray-50 dark:hover:bg-primary/10 rounded-md transition-colors w-full text-right">
                      <span className="material-symbols-outlined text-lg">logout</span>
                      {tAuth.logout || "Salir"}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>
      {/* Main Content Area */}
      {children}
    </div>
  );
}
