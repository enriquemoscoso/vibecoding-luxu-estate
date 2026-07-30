"use client";

import dynamic from 'next/dynamic';

const PropertyMap = dynamic(() => import('./PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full aspect-[4/3] rounded-lg bg-slate-100 animate-pulse flex items-center justify-center">
      <span className="text-nordic/50">Cargando mapa...</span>
    </div>
  ),
});

export default PropertyMap;
