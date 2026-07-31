import { createClient } from "@/lib/supabase/server";
import UserRoleSelect from "@/components/admin/UserRoleSelect";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cookies } from "next/headers";

export default async function AdminUsersPage() {
  const supabase = await createClient();
  
  const cookieStore = await cookies();
  const locale = cookieStore.get("NEXT_LOCALE")?.value || "es";
  const dictionary = await getDictionary(locale);
  const t = dictionary.admin || {};

  // Fetch users using the custom RPC
  const { data: users, error: usersError } = await supabase.rpc("get_all_users");
  if (usersError) console.error("usersError:", usersError);

  return (
    <main className="flex-grow px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-12 mt-8 space-y-4">
      {/* Header Section */}
      <header className="w-full pb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-nordic dark:text-white">{t.user_directory || "User Directory"}</h1>
            <p className="text-nordic/60 dark:text-gray-400 mt-1 text-sm">{t.manage_access || "Manage user access and roles for your properties."}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative group w-full md:w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-nordic/40 group-focus-within:text-primary text-xl">search</span>
              </div>
              <input className="block w-full pl-10 pr-3 py-2.5 border-none rounded-lg bg-white dark:bg-[#152e2a] text-nordic dark:text-white shadow-soft placeholder-nordic/30 focus:ring-2 focus:ring-primary focus:bg-white transition-all text-sm" placeholder={t.search_users || "Search by email..."} type="text" />
            </div>
            <button className="inline-flex items-center justify-center px-4 py-2.5 border border-primary text-sm font-medium rounded-lg text-primary bg-transparent hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors whitespace-nowrap">
              <span className="material-symbols-outlined text-lg mr-2">add</span>
              {t.add_user || "Add User"}
            </button>
          </div>
        </div>
        <div className="mt-8 flex gap-6 border-b border-nordic/10 overflow-x-auto">
          <button className="pb-3 text-sm font-semibold text-primary border-b-2 border-primary">{t.all_users || "All Users"}</button>
          <button className="pb-3 text-sm font-medium text-nordic/60 hover:text-nordic transition-colors">{t.admins || "Admins"}</button>
        </div>
      </header>

      <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-xs font-semibold uppercase tracking-wider text-nordic/50 mb-2">
        <div className="col-span-4">{t.user_details || "User Details"}</div>
        <div className="col-span-3">{t.role_status || "Role & Status"}</div>
        <div className="col-span-3">{t.performance || "Performance"}</div>
        <div className="col-span-2 text-right">{t.actions || "Actions"}</div>
      </div>

      {users?.map((user: { id: string; email: string; role: string }) => (
        <div key={user.id} className="user-card group relative bg-white dark:bg-[#152e2a] rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary/20 hover:bg-active-green dark:hover:bg-primary/20 flex flex-col md:grid md:grid-cols-12 gap-4 items-center">
          <div className="col-span-12 md:col-span-4 flex items-center w-full">
            <div className="relative flex-shrink-0">
              <div className="h-12 w-12 rounded-full border-2 border-white dark:border-primary bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">
                {user.email.charAt(0).toUpperCase()}
              </div>
              <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-400 ring-2 ring-white"></span>
            </div>
            <div className="ml-4 overflow-hidden">
              <div className="text-sm font-bold text-nordic dark:text-white truncate">{user.email}</div>
              <div className="mt-1 text-[10px] px-2 py-0.5 inline-block bg-gray-50 dark:bg-white/10 rounded text-nordic/50 dark:text-gray-400 group-hover:bg-white/50 transition-colors">
                ID: #{user.id.substring(0, 8)}
              </div>
            </div>
          </div>
          
          <div className="col-span-12 md:col-span-3 w-full flex items-center justify-between md:justify-start gap-4">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${user.role === 'admin' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
              {user.role === 'admin' ? (t.administrator || 'Administrator') : (t.user_role || 'User')}
            </span>
            <div className="flex items-center text-xs text-nordic/60 dark:text-gray-400">
              <span className="material-symbols-outlined text-[14px] mr-1 text-primary">check_circle</span>
              {t.active || "Active"}
            </div>
          </div>
          
          <div className="col-span-12 md:col-span-3 w-full grid grid-cols-2 gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-nordic/50">{t.properties || "Properties"}</div>
              <div className="text-sm font-semibold text-nordic dark:text-white">-</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-nordic/50">{t.access_level || "Access Level"}</div>
              <div className="text-sm font-semibold text-nordic dark:text-white">{user.role === 'admin' ? 'Level 5' : 'Level 1'}</div>
            </div>
          </div>
          
          <div className="col-span-12 md:col-span-2 w-full flex justify-end relative z-10">
            <UserRoleSelect userId={user.id} currentRole={user.role} />
          </div>
        </div>
      ))}

      {(!users || users.length === 0) && (
        <div className="text-center py-12 bg-white dark:bg-[#152e2a] rounded-xl border border-gray-100 dark:border-primary/20">
          <span className="material-symbols-outlined text-4xl text-nordic/30 dark:text-gray-600 mb-3">group_off</span>
          <p className="text-nordic/60 dark:text-gray-400">{usersError ? (t.no_permission || "You don't have permission to view users.") : (t.no_users || "No users found.")}</p>
        </div>
      )}
    </main>
  );
}
