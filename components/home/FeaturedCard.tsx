"use client";

import Image from "next/image";
import Link from "next/link";
import { Property } from "@/data/mockProperties";
import { useTranslation } from "@/components/providers/LanguageProvider";

interface FeaturedCardProps {
  property: Property;
}

export default function FeaturedCard({ property }: FeaturedCardProps) {
  const { t } = useTranslation();
  const href = property.slug ? `/properties/${property.slug}` : `/properties/the-glass-pavilion`;

  return (
    <div className="group relative rounded-xl overflow-hidden shadow-soft bg-white dark:bg-white/5 h-full flex flex-col cursor-pointer">
      <Link href={href} className="absolute inset-0 z-10">
        <span className="sr-only">Ver detalles de {property.title}</span>
      </Link>
      <div className="aspect-[4/3] w-full overflow-hidden relative">
        <Image
          src={property.imageUrl}
          alt={property.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {property.featuredBadge && (
          <div className="absolute top-4 left-4 bg-white/90 dark:bg-black/80 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-nordic-dark dark:text-white z-20">
            {property.featuredBadge}
          </div>
        )}
        <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center text-nordic-dark dark:text-gray-300 hover:bg-mosque hover:text-white dark:hover:text-white transition-all z-20">
          <span className="material-icons text-xl">favorite_border</span>
        </button>
        <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
      </div>

      <div className="p-6 relative z-20 pointer-events-none">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-xl font-medium text-nordic-dark dark:text-white group-hover:text-mosque transition-colors">
              {property.title}
            </h3>
            <p className="text-nordic-muted text-sm flex items-center gap-1 mt-1">
              <span className="material-icons text-sm">place</span> {property.location}
            </p>
          </div>
          <span className="text-xl font-semibold text-mosque dark:text-primary">
            ${property.price.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-6 mt-6 pt-6 border-t border-nordic-dark/5 dark:border-white/10">
          <div className="flex items-center gap-2 text-nordic-muted text-sm dark:text-gray-400">
            <span className="material-icons text-lg">king_bed</span> {property.bedrooms} {t("property.beds")}
          </div>
          <div className="flex items-center gap-2 text-nordic-muted text-sm dark:text-gray-400">
            <span className="material-icons text-lg">bathtub</span> {property.bathrooms} {t("property.baths")}
          </div>
          <div className="flex items-center gap-2 text-nordic-muted text-sm dark:text-gray-400">
            <span className="material-icons text-lg">square_foot</span> {property.area.toLocaleString()} m²
          </div>
        </div>
      </div>
    </div>
  );
}
