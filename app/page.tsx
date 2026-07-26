import Navbar from "@/components/home/Navbar";
import HeroSection from "@/components/home/HeroSection";
import FeaturedCard from "@/components/home/FeaturedCard";
import PropertyCard from "@/components/home/PropertyCard";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Property } from "@/data/mockProperties"; // We reuse the type for now

export default async function Home(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page ? parseInt(searchParams.page as string) : 1;
  const pageSize = 8;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  // Obtener propiedades destacadas
  const { data: featuredData } = await supabase
    .from("properties")
    .select("*")
    .eq("isFeatured", true)
    .limit(2);

  // Obtener propiedades regulares paginadas
  const { data: regularData, count } = await supabase
    .from("properties")
    .select("*", { count: "exact" })
    .eq("isFeatured", false)
    .range(from, to)
    .order("created_at", { ascending: false });

  const featuredProperties = (featuredData || []) as Property[];
  const regularProperties = (regularData || []) as Property[];
  const totalCount = count || 0;
  const hasNextPage = to + 1 < totalCount;
  const hasPrevPage = page > 1;

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <HeroSection />

        <section className="mb-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-light text-nordic-dark dark:text-white">
                Featured Collections
              </h2>
              <p className="text-nordic-muted mt-1 text-sm">
                Curated properties for the discerning eye.
              </p>
            </div>
            <a
              href="#"
              className="hidden sm:flex items-center gap-1 text-sm font-medium text-mosque hover:opacity-70 transition-opacity"
            >
              View all <span className="material-icons text-sm">arrow_forward</span>
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {featuredProperties.map((property) => (
              <FeaturedCard key={property.id} property={property} />
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-light text-nordic-dark dark:text-white">
                New in Market
              </h2>
              <p className="text-nordic-muted mt-1 text-sm">
                Fresh opportunities added this week.
              </p>
            </div>

            <div className="hidden md:flex bg-white dark:bg-white/5 p-1 rounded-lg">
              <button className="px-4 py-1.5 rounded-md text-sm font-medium bg-nordic-dark text-white shadow-sm">
                All
              </button>
              <button className="px-4 py-1.5 rounded-md text-sm font-medium text-nordic-muted hover:text-nordic-dark dark:hover:text-white">
                Buy
              </button>
              <button className="px-4 py-1.5 rounded-md text-sm font-medium text-nordic-muted hover:text-nordic-dark dark:hover:text-white">
                Rent
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {regularProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
              />
            ))}
          </div>

          <div className="mt-12 flex justify-center items-center gap-4">
            {hasPrevPage ? (
              <Link
                href={`/?page=${page - 1}`}
                scroll={false}
                className="px-8 py-3 bg-white dark:bg-white/5 border border-nordic-dark/10 dark:border-white/10 hover:border-mosque hover:text-mosque text-nordic-dark dark:text-white font-medium rounded-lg transition-all hover:shadow-md"
              >
                Página Anterior
              </Link>
            ) : (
              <button disabled className="px-8 py-3 bg-gray-100 dark:bg-white/5 border border-transparent text-gray-400 dark:text-gray-500 font-medium rounded-lg cursor-not-allowed">
                Página Anterior
              </button>
            )}

            <span className="text-nordic-muted text-sm">
              Página {page}
            </span>

            {hasNextPage ? (
              <Link
                href={`/?page=${page + 1}`}
                scroll={false}
                className="px-8 py-3 bg-white dark:bg-white/5 border border-nordic-dark/10 dark:border-white/10 hover:border-mosque hover:text-mosque text-nordic-dark dark:text-white font-medium rounded-lg transition-all hover:shadow-md"
              >
                Siguiente Página
              </Link>
            ) : (
              <button disabled className="px-8 py-3 bg-gray-100 dark:bg-white/5 border border-transparent text-gray-400 dark:text-gray-500 font-medium rounded-lg cursor-not-allowed">
                Siguiente Página
              </button>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
