import { createClient } from "@/lib/supabase/server";
import UserRoleSelect from "@/components/admin/UserRoleSelect";
import Image from "next/image";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch users using the custom RPC
  const { data: users, error: usersError } = await supabase.rpc("get_all_users");
  if (usersError) console.error("usersError:", usersError);
  
  // Fetch properties
  const { data: properties, error: propsError } = await supabase
    .from("properties")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-10 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-nordic-dark dark:text-white">Admin Dashboard</h1>
        <p className="text-nordic-dark/60 dark:text-gray-400">Manage properties and user roles.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Properties Section */}
        <section className="bg-white dark:bg-[#152e2a] rounded-2xl shadow-soft border border-white/50 dark:border-mosque/20 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-mosque/30">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-mosque">apartment</span>
              Recent Properties
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-gray-50 dark:bg-[#1a3833] text-nordic-dark/70 dark:text-gray-400">
                <tr>
                  <th className="px-6 py-4">Property</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Type</th>
                </tr>
              </thead>
              <tbody>
                {properties?.map((prop) => (
                  <tr key={prop.id} className="border-b border-gray-100 dark:border-mosque/10 hover:bg-gray-50/50 dark:hover:bg-[#1a3833]/50 transition-colors">
                    <td className="px-6 py-4 font-medium flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden relative bg-gray-200">
                        {prop.imageUrl ? (
                          <Image src={prop.imageUrl} alt={prop.title} fill className="object-cover" />
                        ) : (
                          <span className="material-symbols-outlined absolute inset-0 flex items-center justify-center text-gray-400">image</span>
                        )}
                      </div>
                      <span className="line-clamp-1">{prop.title}</span>
                    </td>
                    <td className="px-6 py-4">${prop.price?.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-hint-of-green/30 text-mosque dark:bg-mosque/20 dark:text-hint-of-green">
                        {prop.propertyType}
                      </span>
                    </td>
                  </tr>
                ))}
                {(!properties || properties.length === 0) && (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-nordic-dark/50 dark:text-gray-500">
                      No properties found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Users Section */}
        <section className="bg-white dark:bg-[#152e2a] rounded-2xl shadow-soft border border-white/50 dark:border-mosque/20 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-mosque/30">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-mosque">group</span>
              User Roles
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-gray-50 dark:bg-[#1a3833] text-nordic-dark/70 dark:text-gray-400">
                <tr>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                </tr>
              </thead>
              <tbody>
                {users?.map((user: { id: string; email: string; role: string }) => (
                  <tr key={user.id} className="border-b border-gray-100 dark:border-mosque/10 hover:bg-gray-50/50 dark:hover:bg-[#1a3833]/50 transition-colors">
                    <td className="px-6 py-4 font-medium truncate max-w-[200px]">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 w-40">
                      <UserRoleSelect userId={user.id} currentRole={user.role} />
                    </td>
                  </tr>
                ))}
                {(!users || users.length === 0) && (
                  <tr>
                    <td colSpan={2} className="px-6 py-8 text-center text-nordic-dark/50 dark:text-gray-500">
                      {usersError ? "You don't have permission to view users." : "No users found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
