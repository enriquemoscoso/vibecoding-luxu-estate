import Navbar from "@/components/home/Navbar";
import HeroSection from "@/components/home/HeroSection";
import FeaturedCard from "@/components/home/FeaturedCard";
import PropertyCard from "@/components/home/PropertyCard";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Property } from "@/data/mockProperties"; // We reuse the type for now
import { cookies } from "next/headers";
import { getDictionary } from "@/lib/i18n/dictionaries";

export default async function Home(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page ? parseInt(searchParams.page as string) : 1;
  const typeFilter = searchParams?.type as string | undefined;
  const minPrice = searchParams?.minPrice ? Number(searchParams.minPrice) : undefined;
  const maxPrice = searchParams?.maxPrice ? Number(searchParams.maxPrice) : undefined;
  const bedrooms = searchParams?.bedrooms ? Number(searchParams.bedrooms) : undefined;
  const bathrooms = searchParams?.bathrooms ? Number(searchParams.bathrooms) : undefined;
  const propertyType = searchParams?.propertyType as string | undefined;
  const location = searchParams?.location as string | undefined;

  const pageSize = 8;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  // i18n
  const cookieStore = await cookies();
  const locale = cookieStore.get("NEXT_LOCALE")?.value || "es";
  const dictionary = await getDictionary(locale);
  const t = (key: string): string => {
    const keys = key.split(".");
    let value = dictionary;
    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        return key;
      }
    }
    return value as unknown as string;
  };

  const supabase = await createClient();

  const { data: featuredData } = await supabase
    .from("properties")
    .select("*")
    .eq("isFeatured", true)
    .eq("is_active", true)
    .limit(2);

  const hasActiveFilters = !!(typeFilter || minPrice || maxPrice || bedrooms || bathrooms || (propertyType && propertyType !== "ANY TYPE") || location);

  // Construir consulta para propiedades regulares paginadas
  let query = supabase
    .from("properties")
    .select("*", { count: "exact" })
    .eq("is_active", true);

  if (!hasActiveFilters) {
    query = query.eq("isFeatured", false);
  }

  if (typeFilter === "SALE" || typeFilter === "RENT") {
    query = query.eq("listingType", typeFilter);
  }
  if (minPrice) query = query.gte("price", minPrice);
  if (maxPrice) query = query.lte("price", maxPrice);
  if (bedrooms) query = query.gte("bedrooms", bedrooms);
  if (bathrooms) query = query.gte("bathrooms", bathrooms);
  if (propertyType && propertyType !== "ANY TYPE") query = query.eq("propertyType", propertyType);
  if (location) query = query.or(`location.ilike.%${location}%,title.ilike.%${location}%,address.ilike.%${location}%`);

  const { data: regularData, count } = await query
    .range(from, to)
    .order("created_at", { ascending: false });

  const featuredProperties = (featuredData || []) as Property[];
  const regularProperties = (regularData || []) as Property[];
  const totalCount = count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  // Build current query params to preserve them during pagination
  const buildPageUrl = (pageNum: number) => {
    const params = new URLSearchParams();
    if (searchParams) {
      Object.entries(searchParams).forEach(([key, val]) => {
        if (val) {
          if (Array.isArray(val)) {
            val.forEach((v) => params.append(key, v));
          } else {
            params.set(key, val as string);
          }
        }
      });
    }
    params.set("page", pageNum.toString());
    return `/?${params.toString()}`;
  };

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <HeroSection />

        {!hasActiveFilters && featuredProperties.length > 0 && (
          <section className="mb-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl font-light text-nordic-dark dark:text-white">
                  {t("home.featured_collections")}
                </h2>
                <p className="text-nordic-muted mt-1 text-sm">
                  {t("home.featured_subtitle")}
                </p>
              </div>
              <a
                href="#"
                className="hidden sm:flex items-center gap-1 text-sm font-medium text-mosque hover:opacity-70 transition-opacity"
              >
                {t("home.view_all")} <span className="material-icons text-sm">arrow_forward</span>
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {featuredProperties.map((property) => (
                <FeaturedCard key={property.id} property={property} />
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-light text-nordic-dark dark:text-white">
                {t("home.new_in_market")}
              </h2>
              <p className="text-nordic-muted mt-1 text-sm">
                {t("home.new_subtitle")}
              </p>
            </div>

            <div className="hidden md:flex bg-white dark:bg-white/5 p-1 rounded-lg border border-gray-100 dark:border-white/10">
              <Link
                href="/?page=1"
                scroll={false}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  !typeFilter
                    ? "bg-nordic-dark text-white shadow-sm dark:bg-white dark:text-black font-semibold"
                    : "text-nordic-muted hover:text-nordic-dark dark:hover:text-white"
                }`}
              >
                {t("hero.filter_all")}
              </Link>
              <Link
                href="/?type=SALE&page=1"
                scroll={false}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  typeFilter === "SALE"
                    ? "bg-nordic-dark text-white shadow-sm dark:bg-white dark:text-black font-semibold"
                    : "text-nordic-muted hover:text-nordic-dark dark:hover:text-white"
                }`}
              >
                {t("nav.buy")}
              </Link>
              <Link
                href="/?type=RENT&page=1"
                scroll={false}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  typeFilter === "RENT"
                    ? "bg-nordic-dark text-white shadow-sm dark:bg-white dark:text-black font-semibold"
                    : "text-nordic-muted hover:text-nordic-dark dark:hover:text-white"
                }`}
              >
                {t("nav.rent")}
              </Link>
            </div>
          </div>

          {regularProperties.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {regularProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-white/5 rounded-2xl border border-dashed border-gray-200 dark:border-white/10 my-8">
              <span className="material-icons text-5xl text-nordic-muted mb-3">search_off</span>
              <h3 className="text-lg font-medium text-nordic-dark dark:text-white">No se encontraron propiedades</h3>
              <p className="text-sm text-nordic-muted mt-1">Intenta cambiar de página o filtro para ver más resultados.</p>
              <Link
                href="/?page=1"
                className="mt-4 inline-block px-6 py-2 bg-nordic-dark text-white text-sm font-medium rounded-lg hover:bg-mosque transition-colors dark:bg-white dark:text-black"
              >
                Volver al inicio
              </Link>
            </div>
          )}

          <div className="mt-12 flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-gray-100 dark:border-white/10">
            <span className="text-nordic-muted text-sm">
              {t("home.showing_properties")
                .replace("{start}", String(regularProperties.length > 0 ? from + 1 : 0))
                .replace("{end}", String(Math.min(to + 1, totalCount)))
                .replace("{total}", String(totalCount))}
            </span>

            <div className="flex items-center gap-2">
              {hasPrevPage ? (
                <Link
                  href={buildPageUrl(page - 1)}
                  scroll={false}
                  className="px-4 py-2 bg-white dark:bg-white/5 border border-nordic-dark/10 dark:border-white/10 hover:border-mosque hover:text-mosque text-nordic-dark dark:text-white text-sm font-medium rounded-lg transition-all flex items-center gap-1 hover:shadow-sm"
                >
                  <span className="material-icons text-base">chevron_left</span> {t("home.prev")}
                </Link>
              ) : (
                <button disabled className="px-4 py-2 bg-gray-100 dark:bg-white/5 border border-transparent text-gray-400 dark:text-gray-600 text-sm font-medium rounded-lg cursor-not-allowed flex items-center gap-1">
                  <span className="material-icons text-base">chevron_left</span> {t("home.prev")}
                </button>
              )}

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <Link
                    key={pageNum}
                    href={buildPageUrl(pageNum)}
                    scroll={false}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${
                      pageNum === page
                        ? "bg-nordic-dark text-white dark:bg-white dark:text-black shadow-sm font-semibold"
                        : "bg-white dark:bg-white/5 border border-nordic-dark/10 dark:border-white/10 hover:border-mosque hover:text-mosque text-nordic-dark dark:text-white"
                    }`}
                  >
                    {pageNum}
                  </Link>
                ))}
              </div>

              {hasNextPage ? (
                <Link
                  href={buildPageUrl(page + 1)}
                  scroll={false}
                  className="px-4 py-2 bg-white dark:bg-white/5 border border-nordic-dark/10 dark:border-white/10 hover:border-mosque hover:text-mosque text-nordic-dark dark:text-white text-sm font-medium rounded-lg transition-all flex items-center gap-1 hover:shadow-sm"
                >
                  {t("home.next")} <span className="material-icons text-base">chevron_right</span>
                </Link>
              ) : (
                <button disabled className="px-4 py-2 bg-gray-100 dark:bg-white/5 border border-transparent text-gray-400 dark:text-gray-600 text-sm font-medium rounded-lg cursor-not-allowed flex items-center gap-1">
                  {t("home.next")} <span className="material-icons text-base">chevron_right</span>
                </button>
              )}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
