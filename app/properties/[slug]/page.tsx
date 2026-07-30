import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic';
import PropertyGallery from '@/components/PropertyGallery';
import { featuredProperties, regularProperties } from '@/data/mockProperties';

import PropertyMap from '@/components/DynamicPropertyMap';

interface PageProps {
  params: Promise<{ slug: string }>;
}

function getPropertyBySlug(slug: string) {
  const allProperties = [...featuredProperties, ...regularProperties];
  return allProperties.find(p => p.slug === slug);
}

// Generate Metadata for Open Graph (WhatsApp, Facebook sharing)
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const property = getPropertyBySlug(resolvedParams.slug);

  if (!property) {
    return { title: 'Propiedad no encontrada' };
  }

  return {
    title: `${property.title} | LuxeEstate`,
    description: `Hermosa propiedad en ${property.location}. ${property.bedrooms} recámaras, ${property.bathrooms} baños. Precio: $${property.price.toLocaleString()}`,
    openGraph: {
      title: `${property.title} - $${property.price.toLocaleString()}`,
      description: `Propiedad en ${property.location} con ${property.bedrooms} habs y ${property.area} m2.`,
      url: `https://luxe-estate.com/properties/${resolvedParams.slug}`, // Replace with real domain
      siteName: 'LuxeEstate',
      images: [
        {
          url: property.images?.[0] || property.imageUrl,
          width: 1200,
          height: 630,
          alt: property.title,
        },
      ],
      locale: 'es_MX',
      type: 'website',
    },
  };
}

export default async function PropertyDetailsPage({ params }: PageProps) {
  const resolvedParams = await params;
  const property = getPropertyBySlug(resolvedParams.slug);

  if (!property) {
    notFound();
  }

  // Ensure images array exists
  const images = property.images && property.images.length > 0 ? property.images : [property.imageUrl];

  return (
    <div className="min-h-screen bg-clear-day text-nordic selection:bg-mosque/20 pb-20">
      {/* Navigation (Returns to home with logo) */}
      <nav className="sticky top-0 z-50 bg-clear-day border-b border-mosque/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link href="/" className="flex-shrink-0 flex items-center gap-2 hover:opacity-80 transition-opacity">
              <span className="material-symbols-outlined text-mosque text-3xl font-bold">villa</span>
              <span className="font-bold text-xl tracking-tight text-nordic">LuxeEstate</span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-10">
              <Link href="/" className="relative text-sm font-semibold text-nordic hover:text-mosque transition-colors py-2">
                Inicio
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-mosque"></span>
              </Link>
              <a className="text-sm font-semibold text-nordic/70 hover:text-mosque transition-colors py-2" href="#">Renta</a>
              <a className="text-sm font-semibold text-nordic/70 hover:text-mosque transition-colors py-2" href="#">Venta</a>
              <a className="text-sm font-semibold text-nordic/70 hover:text-mosque transition-colors py-2" href="#">Favoritos</a>
            </div>
            
            <div className="flex items-center gap-2">
              <button className="p-2 text-nordic hover:text-mosque transition-colors">
                <span className="material-icons">search</span>
              </button>
              <button className="p-2 text-nordic hover:text-mosque transition-colors relative">
                <span className="material-icons">notifications</span>
                <span className="absolute top-2 right-2 w-2 h-2 bg-mosque rounded-full"></span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          
          {/* Left Column (Gallery) */}
          <div className="lg:col-span-8">
            <PropertyGallery images={images} title={property.title} />
          </div>

          {/* Right Column (Agent / Contact / Map) */}
          <div className="lg:col-span-4 relative">
            <div className="sticky top-28 space-y-6">
              
              {/* Pricing & Agent Card */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-mosque/5">
                <div className="mb-4">
                  <h1 className="text-4xl font-display font-light text-nordic mb-2">
                    ${property.price.toLocaleString()} {property.listingType === "RENT" ? "/mo" : ""}
                  </h1>
                  <p className="text-nordic/60 font-medium flex items-center gap-1">
                    <span className="material-icons text-mosque text-sm">location_on</span>
                    {property.address || property.location}
                  </p>
                </div>
                
                <div className="h-px bg-slate-100 my-6"></div>
                
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-full bg-slate-200 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
                    <span className="material-icons text-slate-400">person</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-nordic">Agente Asignado</h3>
                    <div className="flex items-center gap-1 text-xs text-mosque font-medium">
                      <span className="material-icons text-[14px]">star</span>
                      <span>Top Rated Agent</span>
                    </div>
                  </div>
                  <div className="ml-auto flex gap-2">
                    <button className="p-2 rounded-full bg-mosque/10 text-mosque hover:bg-mosque hover:text-white transition-colors">
                      <span className="material-icons text-sm">chat</span>
                    </button>
                    <button className="p-2 rounded-full bg-mosque/10 text-mosque hover:bg-mosque hover:text-white transition-colors">
                      <span className="material-icons text-sm">call</span>
                    </button>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <button className="w-full bg-mosque hover:bg-primary-hover text-white py-4 px-6 rounded-lg font-medium transition-all shadow-lg shadow-mosque/20 flex items-center justify-center gap-2 group">
                    <span className="material-icons text-xl group-hover:scale-110 transition-transform">calendar_today</span>
                    Agendar Visita
                  </button>
                  <button className="w-full bg-transparent border border-nordic/10 hover:border-mosque text-nordic/80 hover:text-mosque py-4 px-6 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                    <span className="material-icons text-xl">mail_outline</span>
                    Contactar Agente
                  </button>
                </div>
              </div>

              {/* Map Card */}
              <div className="bg-white p-2 rounded-xl shadow-sm border border-mosque/5">
                <PropertyMap locationName={property.title} />
              </div>

            </div>
          </div>

          {/* Bottom Left Column (Details) */}
          <div className="lg:col-span-8 lg:row-start-2 -mt-8 space-y-8">
            
            {/* Features */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-mosque/5">
              <h2 className="text-lg font-semibold mb-6 text-nordic">Características Principales</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                  <span className="material-icons text-mosque text-2xl mb-2">square_foot</span>
                  <span className="text-xl font-bold text-nordic">{property.area}</span>
                  <span className="text-xs uppercase tracking-wider text-nordic/50">M²</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                  <span className="material-icons text-mosque text-2xl mb-2">bed</span>
                  <span className="text-xl font-bold text-nordic">{property.bedrooms}</span>
                  <span className="text-xs uppercase tracking-wider text-nordic/50">Recámaras</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                  <span className="material-icons text-mosque text-2xl mb-2">shower</span>
                  <span className="text-xl font-bold text-nordic">{property.bathrooms}</span>
                  <span className="text-xs uppercase tracking-wider text-nordic/50">Baños</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                  <span className="material-icons text-mosque text-2xl mb-2">directions_car</span>
                  <span className="text-xl font-bold text-nordic">2</span>
                  <span className="text-xs uppercase tracking-wider text-nordic/50">Estacionamiento</span>
                </div>
              </div>
            </div>

            {/* About */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-mosque/5">
              <h2 className="text-lg font-semibold mb-4 text-nordic">Acerca de la propiedad</h2>
              <div className="prose prose-slate max-w-none text-nordic/70 leading-relaxed">
                <p className="mb-4">
                  Disfruta del lujo moderno en esta espectacular propiedad. Diseñada con énfasis en integrar los espacios interiores y exteriores, la residencia cuenta con iluminación natural excepcional.
                </p>
                <p>
                  El concepto de diseño abierto y los acabados de primera calidad hacen de esta propiedad una oportunidad única en la zona. Su ubicación privilegiada te permite disfrutar de tranquilidad con acceso rápido a puntos de interés.
                </p>
              </div>
            </div>

            {/* Amenities */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-mosque/5">
              <h2 className="text-lg font-semibold mb-6 text-nordic">Amenidades</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                {["Aire Acondicionado Central", "Seguridad 24/7", "Jardín Privado", "Acabados de Lujo", "Iluminación Inteligente", "Pet Friendly"].map((amenity, i) => (
                  <div key={i} className="flex items-center gap-3 text-nordic/70">
                    <span className="material-icons text-mosque/60 text-sm">check_circle</span>
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
