import { createClient } from "@/lib/supabase/server";
import Image from "next/image";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cookies } from "next/headers";

export default async function AdminPropertiesPage() {
  const supabase = await createClient();

  const cookieStore = await cookies();
  const locale = cookieStore.get("NEXT_LOCALE")?.value || "es";
  const dictionary = await getDictionary(locale);
  const t = dictionary.admin || {};

  // Fetch properties
  const { data: properties, error: propsError } = await supabase
    .from("properties")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (propsError) console.error("propsError:", propsError);

  return (
    <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-nordic dark:text-white tracking-tight">{t.my_properties || "My Properties"}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{t.manage_portfolio || "Manage your portfolio and track performance."}</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="bg-white dark:bg-[#152e2a] border border-gray-200 dark:border-primary/30 text-nordic dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-primary/10 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm inline-flex items-center gap-2">
            <span className="material-symbols-outlined text-base">filter_list</span> {t.filter || "Filter"}
          </button>
          <button className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-md shadow-primary/20 transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2">
            <span className="material-symbols-outlined text-base">add</span> {t.add_property || "Add New Property"}
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t.total_listings || "Total Listings"}</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">{properties?.length || 0}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">apartment</span>
          </div>
        </div>
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t.active_properties || "Active Properties"}</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">{properties?.length || 0}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-hint-green flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">check_circle</span>
          </div>
        </div>
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t.pending_sale || "Pending Sale"}</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">0</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
            <span className="material-symbols-outlined">pending</span>
          </div>
        </div>
      </div>

      {/* Property List Container */}
      <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-200 dark:border-primary/20 overflow-hidden">
        {/* Table Header */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 dark:bg-primary/5 border-b border-gray-100 dark:border-primary/10 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          <div className="col-span-6">{t.property_details || "Property Details"}</div>
          <div className="col-span-2">{t.price || "Price"}</div>
          <div className="col-span-2">{t.status || "Status"}</div>
          <div className="col-span-2 text-right">{t.actions || "Actions"}</div>
        </div>

        {properties?.map((prop) => (
          <div key={prop.id} className="group grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 border-b border-gray-100 dark:border-primary/10 hover:bg-background-light dark:hover:bg-primary/5 transition-colors items-center">
            {/* Property Details */}
            <div className="col-span-12 md:col-span-6 flex gap-4 items-center">
              <div className="relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                {prop.imageUrl ? (
                  <Image src={prop.imageUrl} alt={prop.title} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <span className="material-symbols-outlined absolute inset-0 flex items-center justify-center text-gray-400">image</span>
                )}
              </div>
              <div>
                <h3 className="text-lg font-bold text-nordic dark:text-white group-hover:text-primary transition-colors cursor-pointer">{prop.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{prop.address || 'Address not available'}</p>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">bed</span> {prop.bedrooms || 0} {t.beds || "Beds"}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">bathtub</span> {prop.bathrooms || 0} {t.baths || "Baths"}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span>{prop.squareFootage || 0} sqft</span>
                </div>
              </div>
            </div>
            
            {/* Price */}
            <div className="col-span-6 md:col-span-2">
              <div className="text-base font-semibold text-nordic dark:text-gray-200">${prop.price?.toLocaleString()}</div>
              <div className="text-xs text-gray-400">{prop.propertyType}</div>
            </div>
            
            {/* Status */}
            <div className="col-span-6 md:col-span-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-hint-green text-primary border border-primary/10">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5"></span>
                {t.active || "Active"}
              </span>
            </div>
            
            {/* Actions */}
            <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-2">
              <button className="p-2 rounded-lg text-gray-400 hover:text-primary hover:bg-hint-green/30 transition-all tooltip-trigger" title="Edit Property">
                <span className="material-symbols-outlined text-xl">edit</span>
              </button>
              <button className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all tooltip-trigger" title="Delete Property">
                <span className="material-symbols-outlined text-xl">delete</span>
              </button>
            </div>
          </div>
        ))}
        
        {(!properties || properties.length === 0) && (
          <div className="px-6 py-12 text-center text-gray-500">
            {t.no_properties || "No properties found"}
          </div>
        )}
      </div>
    </main>
  );
}
