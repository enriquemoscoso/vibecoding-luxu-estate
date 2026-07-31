import Link from "next/link";
import { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-nordic-dark dark:text-gray-100 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-white dark:bg-[#152e2a] border-r border-gray-100 dark:border-mosque/30 shadow-soft">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2 mb-8">
            <span className="material-symbols-outlined text-mosque text-3xl">real_estate_agent</span>
            <span className="text-xl font-bold tracking-tight">Luxe Estate</span>
          </Link>
          <nav className="space-y-2">
            <Link href="/admin" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-hint-of-green/20 dark:bg-mosque/20 text-mosque font-medium transition-colors">
              <span className="material-symbols-outlined">dashboard</span>
              Dashboard
            </Link>
            <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-lg text-nordic-dark/70 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1a3833] transition-colors">
              <span className="material-symbols-outlined">public</span>
              Main Site
            </Link>
          </nav>
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
