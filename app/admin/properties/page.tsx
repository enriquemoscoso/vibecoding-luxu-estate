import { createClient } from "@/lib/supabase/server";
import Image from "next/image";
import Link from "next/link";
import PropertySearch from "@/components/admin/PropertySearch";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cookies } from "next/headers";
import DeletePropertyButton from "@/components/admin/DeletePropertyButton";

export default async function AdminPropertiesPage(props: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const supabase = await createClient();

  const cookieStore = await cookies();
  const locale = cookieStore.get("NEXT_LOCALE")?.value || "es";
  const dictionary = await getDictionary(locale);
  const t = dictionary.admin || {};

  const searchParams = await props.searchParams;
  const page = typeof searchParams?.page === 'string' ? parseInt(searchParams.page, 10) : 1;
  const query = typeof searchParams?.query === 'string' ? searchParams.query : "";
  const limit = 10;
  const offset = (page - 1) * limit;

  // Fetch total count for stats, we could also do it with the same query but let's do a separate count for the total active properties stat
  const { count: totalListings } = await supabase
    .from("properties")
    .select("*", { count: "exact", head: true });

  // Fetch properties for the current page
  let supabaseQuery = supabase
    .from("properties")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (query) {
    supabaseQuery = supabaseQuery.or(`title.ilike.%${query}%,address.ilike.%${query}%`);
  }

  const { data: properties, error: propsError, count } = await supabaseQuery.range(offset, offset + limit - 1);

  if (propsError) console.error("propsError:", propsError);

  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / limit);

  return (
    <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-nordic dark:text-white tracking-tight">{t.my_properties || "My Properties"}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{t.manage_portfolio || "Manage your portfolio and track performance."}</p>
        </div>
        <div className="flex items-center gap-3">
          <PropertySearch placeholder={t.search_properties || "Buscar propiedad..."} />
          <Link href="/admin/properties/add" className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-md shadow-primary/20 transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2">
            <span className="material-symbols-outlined text-base">add</span> {t.add_property || "Add New Property"}
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t.total_listings || "Total Listings"}</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">{totalListings || 0}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">apartment</span>
          </div>
        </div>
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t.active_properties || "Active Properties"}</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">{totalListings || 0}</p>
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
          <div key={prop.id} className={`group grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 border-b border-gray-100 dark:border-primary/10 transition-colors items-center ${prop.is_active !== false ? 'hover:bg-background-light dark:hover:bg-primary/5' : 'bg-gray-50/50 dark:bg-gray-900/20'}`}>
            {/* Property Details */}
            <div className="col-span-12 md:col-span-6 flex gap-4 items-center">
              <Link href={`/admin/properties/edit/${prop.id}`} className={`relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200 block group/img ${prop.is_active !== false ? '' : 'opacity-60 grayscale'}`}>
                {prop.imageUrl ? (
                  <Image src={prop.imageUrl} alt={prop.title} fill className="object-cover transition-transform duration-500 group-hover/img:scale-105" />
                ) : (
                  <span className="material-symbols-outlined absolute inset-0 flex items-center justify-center text-gray-400">image</span>
                )}
              </Link>
              <div>
                <Link href={`/admin/properties/edit/${prop.id}`}>
                  <h3 className={`text-lg font-bold hover:text-primary transition-colors cursor-pointer ${prop.is_active !== false ? 'text-nordic dark:text-white' : 'text-gray-400 dark:text-gray-500 line-through decoration-gray-300 dark:decoration-gray-600'}`}>{prop.title}</h3>
                </Link>
                <p className={`text-sm ${prop.is_active !== false ? 'text-gray-500 dark:text-gray-400' : 'text-gray-400 dark:text-gray-600'}`}>{prop.address || 'Address not available'}</p>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">bed</span> {prop.bedrooms || 0} {t.beds || "Beds"}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">bathtub</span> {prop.bathrooms || 0} {t.baths || "Baths"}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span>{prop.area || 0} m²</span>
                </div>
              </div>
            </div>
            
            {/* Price */}
            <div className="col-span-6 md:col-span-2">
              <div className={`text-base font-semibold ${prop.is_active !== false ? 'text-nordic dark:text-gray-200' : 'text-gray-400 dark:text-gray-500'}`}>${prop.price?.toLocaleString()}</div>
              <div className="text-xs text-gray-400">{prop.propertyType}</div>
            </div>
            
            {/* Status */}
            <div className="col-span-6 md:col-span-2">
              {prop.is_active !== false ? (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-hint-green text-primary border border-primary/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5"></span>
                  {t.active || "Active"}
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5"></span>
                  {t.inactive || "Inactive"}
                </span>
              )}
            </div>
            
            {/* Actions */}
            <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-3">
              <Link href={`/admin/properties/edit/${prop.id}`} className="p-2 rounded-lg text-gray-400 hover:text-primary hover:bg-hint-green/30 transition-all tooltip-trigger bg-white dark:bg-[#0c1f1c] shadow-sm border border-gray-100 dark:border-gray-800" title="Edit Property">
                <span className="material-symbols-outlined text-xl">edit</span>
              </Link>
              <div className="w-px h-8 bg-gray-200 dark:bg-gray-700 mx-1"></div>
              <div className="bg-white dark:bg-[#0c1f1c] shadow-sm border border-gray-100 dark:border-gray-800 rounded-lg">
                <DeletePropertyButton 
                  propertyId={prop.id} 
                  isActive={prop.is_active !== false}
                  activeText={t.delete_property || "Delete Property"}
                  inactiveText={t.restore_property || "Restore Property"}
                />
              </div>
            </div>
          </div>
        ))}
        
        {(!properties || properties.length === 0) && (
          <div className="px-6 py-12 text-center text-gray-500">
            {t.no_properties || "No properties found"}
          </div>
        )}

        {/* Pagination Controls */}
        {totalCount > limit && (
          <div className="px-6 py-4 border-t border-gray-100 dark:border-primary/10 flex items-center justify-between bg-gray-50/50 dark:bg-primary/5">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t.showing || "Showing"} <span className="font-medium">{offset + 1}</span> - <span className="font-medium">{Math.min(offset + limit, totalCount)}</span> {t.of || "of"} <span className="font-medium">{totalCount}</span> {t.results || "results"}
            </div>
            <div className="flex gap-2">
              <Link 
                href={`/admin/properties?page=${page - 1}`}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors ${page <= 1 ? 'pointer-events-none opacity-50 border-gray-200 text-gray-400' : 'bg-white dark:bg-transparent border-gray-200 text-nordic hover:bg-gray-100 dark:border-primary/30 dark:text-gray-300 dark:hover:bg-primary/20 shadow-sm'}`}
                aria-disabled={page <= 1}
              >
                {t.previous || "Previous"}
              </Link>
              <div className="hidden sm:flex items-center gap-1 px-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  // Logic to show pages around current page
                  let pageNum = i + 1;
                  if (totalPages > 5) {
                    if (page > 3 && page < totalPages - 1) {
                      pageNum = page - 2 + i;
                    } else if (page >= totalPages - 1) {
                      pageNum = totalPages - 4 + i;
                    }
                  }
                  
                  return (
                    <Link
                      key={pageNum}
                      href={`/admin/properties?page=${pageNum}`}
                      className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${page === pageNum ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-primary/20'}`}
                    >
                      {pageNum}
                    </Link>
                  );
                })}
              </div>
              <Link 
                href={`/admin/properties?page=${page + 1}`}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors ${page >= totalPages ? 'pointer-events-none opacity-50 border-gray-200 text-gray-400' : 'bg-white dark:bg-transparent border-gray-200 text-nordic hover:bg-gray-100 dark:border-primary/30 dark:text-gray-300 dark:hover:bg-primary/20 shadow-sm'}`}
                aria-disabled={page >= totalPages}
              >
                {t.next || "Next"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
