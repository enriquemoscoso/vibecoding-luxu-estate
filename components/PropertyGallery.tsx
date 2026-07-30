"use client";

import { useState } from "react";
import Image from "next/image";

interface PropertyGalleryProps {
  images: string[];
  title: string;
}

export default function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [mainImageIndex, setMainImageIndex] = useState(0);

  if (!images || images.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl shadow-sm group bg-slate-100">
        <Image 
          src={images[mainImageIndex]}
          alt={`${title} - Main View`}
          fill
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-4 left-4 flex gap-2 z-10">
          <span className="bg-mosque text-white text-xs font-medium px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">Premium</span>
        </div>
        
        {images.length > 1 && (
          <button 
            className="absolute bottom-4 right-4 bg-white/90 hover:bg-white text-nordic px-4 py-2 rounded-lg text-sm font-medium shadow-lg backdrop-blur transition-all flex items-center gap-2 z-10"
            onClick={() => {
              // Basic logic to cycle images on "View All" if we don't have a modal
              setMainImageIndex((prev) => (prev + 1) % images.length);
            }}
          >
            <span className="material-icons text-sm">grid_view</span>
            Next Photo ({mainImageIndex + 1}/{images.length})
          </button>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 snap-x">
          {images.map((img, index) => (
            <div 
              key={index}
              onClick={() => setMainImageIndex(index)}
              className={`flex-none w-48 aspect-[4/3] rounded-lg overflow-hidden cursor-pointer transition-all snap-start relative bg-slate-100 ${
                mainImageIndex === index 
                  ? "ring-2 ring-mosque ring-offset-2 ring-offset-clear-day opacity-100" 
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <Image 
                src={img}
                alt={`${title} - View ${index + 1}`}
                fill
                sizes="192px"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
