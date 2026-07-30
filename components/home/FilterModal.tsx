"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import { useTranslation } from "@/components/providers/LanguageProvider";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FilterModal({ isOpen, onClose }: FilterModalProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const modalRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    setMounted(true);
  }, []);

  const [minPrice, setMinPrice] = useState(searchParams?.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams?.get("maxPrice") || "");
  const [propertyType, setPropertyType] = useState(searchParams?.get("propertyType") || "Any Type");
  const [bedrooms, setBedrooms] = useState(Number(searchParams?.get("bedrooms")) || 0);
  const [bathrooms, setBathrooms] = useState(Number(searchParams?.get("bathrooms")) || 0);
  const [location, setLocation] = useState(searchParams?.get("location") || "");

  // Sync state with URL params whenever they change
  useEffect(() => {
    setMinPrice(searchParams?.get("minPrice") || "");
    setMaxPrice(searchParams?.get("maxPrice") || "");
    
    let type = searchParams?.get("propertyType") || "Any Type";
    // Convert url param from upper case back to title case for select
    if (type === "HOUSE") type = "House";
    if (type === "APARTMENT") type = "Apartment";
    if (type === "VILLA") type = "Villa";
    if (type === "PENTHOUSE") type = "Penthouse";
    setPropertyType(type);
    
    setBedrooms(Number(searchParams?.get("bedrooms")) || 0);
    setBathrooms(Number(searchParams?.get("bathrooms")) || 0);
    setLocation(searchParams?.get("location") || "");
  }, [searchParams, isOpen]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Handle click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const handleApplyFilters = () => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    
    // Maintain the page filter if it exists, or reset to 1
    params.set("page", "1");

    if (minPrice) params.set("minPrice", minPrice);
    else params.delete("minPrice");

    if (maxPrice) params.set("maxPrice", maxPrice);
    else params.delete("maxPrice");

    if (propertyType && propertyType !== "Any Type") params.set("propertyType", propertyType.toUpperCase());
    else params.delete("propertyType");

    if (bedrooms > 0) params.set("bedrooms", bedrooms.toString());
    else params.delete("bedrooms");

    if (bathrooms > 0) params.set("bathrooms", bathrooms.toString());
    else params.delete("bathrooms");

    if (location) params.set("location", location);
    else params.delete("location");

    router.push(`/?${params.toString()}`, { scroll: false });
    onClose();
  };

  const clearAll = () => {
    setMinPrice("");
    setMaxPrice("");
    setPropertyType("Any Type");
    setBedrooms(0);
    setBathrooms(0);
    setLocation("");
  };

  return (
    <>
      {/* Modal Overlay using inline styles to ensure it floats perfectly regardless of Tailwind cache or parent containers */}
      <div 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(17, 24, 39, 0.6)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem'
        }}
        className="backdrop-blur-sm transition-opacity"
      >
        {/* Main Modal Container */}
        <main ref={modalRef} className="relative w-full max-w-2xl bg-white dark:bg-gray-900 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <header className="px-8 py-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-gray-900 sticky top-0 z-30">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">{t("filters.title")}</h1>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-500 dark:text-gray-400">
              <span className="material-icons">close</span>
            </button>
          </header>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
            {/* Section 1: Location */}
            <section>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">{t("filters.location")}</label>
              <div className="relative group">
                <span className="material-icons absolute left-4 top-3.5 text-gray-400 group-focus-within:text-mosque transition-colors">location_on</span>
                <input 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-gray-800 border border-gray-200 dark:border-transparent rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-mosque focus:bg-white dark:focus:bg-gray-800 transition-all outline-none" 
                  placeholder={t("filters.location_placeholder")} 
                  type="text" 
                />
              </div>
            </section>

            {/* Section 2: Price Range */}
            <section>
              <div className="flex justify-between items-end mb-4">
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t("filters.price_range")}</label>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-transparent focus-within:border-mosque/50 transition-colors">
                  <label className="block text-[10px] text-gray-500 uppercase font-medium mb-1">{t("filters.min_price")}</label>
                  <div className="flex items-center">
                    <span className="text-gray-400 mr-1">$</span>
                    <input 
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full bg-transparent border-0 p-0 text-gray-900 dark:text-white font-medium focus:ring-0 text-sm outline-none" 
                      type="number" 
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-transparent focus-within:border-mosque/50 transition-colors">
                  <label className="block text-[10px] text-gray-500 uppercase font-medium mb-1">{t("filters.max_price")}</label>
                  <div className="flex items-center">
                    <span className="text-gray-400 mr-1">$</span>
                    <input 
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full bg-transparent border-0 p-0 text-gray-900 dark:text-white font-medium focus:ring-0 text-sm outline-none" 
                      type="number" 
                      placeholder={t("filters.any")}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Property Details */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Property Type */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t("filters.property_type")}</label>
                <div className="relative">
                  <select 
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-gray-800 border border-gray-200 dark:border-transparent rounded-lg py-3 pl-4 pr-10 text-gray-900 dark:text-white appearance-none focus:ring-2 focus:ring-mosque cursor-pointer outline-none"
                  >
                    <option value="Any Type">{t("filters.any_type")}</option>
                    <option value="House">{t("filters.house")}</option>
                    <option value="Apartment">{t("filters.apartment")}</option>
                    <option value="Villa">{t("filters.villa")}</option>
                    <option value="Penthouse">{t("filters.penthouse")}</option>
                  </select>
                  <span className="material-icons absolute right-3 top-3 text-gray-400 pointer-events-none">expand_more</span>
                </div>
              </div>

              {/* Rooms */}
              <div className="space-y-4">
                {/* Beds */}
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{t("filters.bedrooms")}</span>
                  <div className="flex items-center space-x-3 bg-slate-50 dark:bg-gray-800 rounded-full p-1 border border-gray-200 dark:border-transparent">
                    <button onClick={() => setBedrooms(Math.max(0, bedrooms - 1))} className="w-8 h-8 rounded-full bg-white dark:bg-gray-700 shadow-sm flex items-center justify-center text-gray-500 hover:text-mosque transition-colors">
                      <span className="material-icons text-base">remove</span>
                    </button>
                    <span className="text-sm font-semibold w-20 text-center">{bedrooms === 0 ? t("filters.any") : `${bedrooms}+`}</span>
                    <button onClick={() => setBedrooms(bedrooms + 1)} className="w-8 h-8 rounded-full bg-white dark:bg-gray-700 shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors">
                      <span className="material-icons text-base">add</span>
                    </button>
                  </div>
                </div>

                {/* Baths */}
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{t("filters.bathrooms")}</span>
                  <div className="flex items-center space-x-3 bg-slate-50 dark:bg-gray-800 rounded-full p-1 border border-gray-200 dark:border-transparent">
                    <button onClick={() => setBathrooms(Math.max(0, bathrooms - 1))} className="w-8 h-8 rounded-full bg-white dark:bg-gray-700 shadow-sm flex items-center justify-center text-gray-500 hover:text-mosque transition-colors">
                      <span className="material-icons text-base">remove</span>
                    </button>
                    <span className="text-sm font-semibold w-20 text-center">{bathrooms === 0 ? t("filters.any") : `${bathrooms}+`}</span>
                    <button onClick={() => setBathrooms(bathrooms + 1)} className="w-8 h-8 rounded-full bg-white dark:bg-gray-700 shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors">
                      <span className="material-icons text-base">add</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4: Amenities (UI only for now) */}
            <section>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">{t("filters.amenities")}</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { id: "pool", icon: "pool", label: t("filters.pool") },
                  { id: "gym", icon: "fitness_center", label: t("filters.gym") },
                  { id: "parking", icon: "local_parking", label: t("filters.parking") },
                  { id: "ac", icon: "ac_unit", label: t("filters.ac") },
                  { id: "wifi", icon: "wifi", label: t("filters.wifi") },
                  { id: "patio", icon: "deck", label: t("filters.patio") }
                ].map((amenity) => (
                  <label key={amenity.id} className="cursor-pointer group">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-2 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 dark:hover:border-gray-600 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-gray-400 group-hover:text-gray-500 peer-checked:text-mosque">{amenity.icon}</span>
                      {amenity.label}
                    </div>
                  </label>
                ))}
              </div>
            </section>
          </div>

          {/* Footer */}
          <footer className="bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-8 py-6 sticky bottom-0 z-30 flex items-center justify-between">
            <button onClick={clearAll} className="text-sm font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors underline decoration-gray-300 underline-offset-4">
              {t("filters.clear")}
            </button>
            <button onClick={handleApplyFilters} className="bg-mosque hover:bg-primary-hover text-white px-8 py-3 rounded-lg font-medium shadow-lg shadow-mosque/30 transition-all flex items-center gap-2 transform active:scale-95">
              {t("filters.apply")}
              <span className="material-icons text-sm">arrow_forward</span>
            </button>
          </footer>
        </main>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.5);
          border-radius: 20px;
        }
      `}} />
    </>
  );
}
