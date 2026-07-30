"use client";

import Image from "next/image";
import Link from "next/link";
import { Property } from "@/data/mockProperties";
import { useTranslation } from "@/components/providers/LanguageProvider";

interface PropertyCardProps {
  property: Property;
  className?: string; // To allow passing hidden classes conditionally like `hidden xl:flex`
}

export default function PropertyCard({ property, className = "" }: PropertyCardProps) {
  const { t } = useTranslation();
  const isForSale = property.listingType === "SALE";
  const href = property.slug ? `/properties/${property.slug}` : `/properties/the-glass-pavilion`;

  return (
    <article className={`bg-white dark:bg-white/5 rounded-xl overflow-hidden shadow-card hover:shadow-soft transition-all duration-300 group cursor-pointer h-full flex flex-col relative ${className}`}>
      <Link href={href} className="absolute inset-0 z-10">
        <span className="sr-only">Ver detalles de {property.title}</span>
      </Link>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={property.imageUrl}
          alt={property.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <button className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-black/50 rounded-full hover:bg-mosque hover:text-white transition-colors text-nordic-dark dark:text-gray-300 dark:hover:text-white z-20">
          <span className="material-icons text-lg">favorite_border</span>
        </button>
        
        {/* Badge based on listing type */}
        <div 
          className={`absolute bottom-3 left-3 text-white text-xs font-bold px-2 py-1 rounded z-20 ${
            isForSale ? 'bg-nordic-dark/90' : 'bg-mosque/90'
          }`}
        >
          {isForSale ? t("property.for_sale") : t("property.for_rent")}
        </div>
      </div>
      
      <div className="p-4 flex flex-col flex-grow relative z-20 pointer-events-none">
        <div className="flex justify-between items-baseline mb-2">
          <h3 className="font-bold text-lg text-nordic-dark dark:text-white">
            ${Number(property.price).toLocaleString()}
            {!isForSale && <span className="text-sm font-normal text-nordic-muted">/mo</span>}
          </h3>
        </div>
        
        <h4 className="text-nordic-dark dark:text-gray-200 font-medium truncate mb-1">
          {property.title}
        </h4>
        <p className="text-nordic-muted text-xs mb-4">
          {property.address}
        </p>
        
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100 dark:border-white/10">
          <div className="flex items-center gap-1 text-nordic-muted text-xs dark:text-gray-400">
            <span className="material-icons text-sm text-mosque/80">king_bed</span> {property.bedrooms}
          </div>
          <div className="flex items-center gap-1 text-nordic-muted text-xs dark:text-gray-400">
            <span className="material-icons text-sm text-mosque/80">bathtub</span> {property.bathrooms}
          </div>
          <div className="flex items-center gap-1 text-nordic-muted text-xs dark:text-gray-400">
            <span className="material-icons text-sm text-mosque/80">square_foot</span> {Number(property.area).toLocaleString()}m²
          </div>
        </div>
      </div>
    </article>
  );
}
