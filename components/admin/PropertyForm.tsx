"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const MapPreview = dynamic(() => import('@/components/MapPreview'), { 
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full w-full bg-gray-100 dark:bg-gray-800"><span className="material-symbols-outlined animate-spin text-mosque">sync</span></div>
});

export interface PropertyData {
  id?: string;
  title: string;
  price: number;
  listingType: string;
  propertyType: string;
  description: string;
  address: string;
  area: number;
  year_built: number | null;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  amenities: string[];
  imageUrl: string;
  images: string[];
  latitude?: number | null;
  longitude?: number | null;
}

interface PropertyFormProps {
  initialData?: Partial<PropertyData>;
  isEdit?: boolean;
  dict?: any;
}

const AVAILABLE_AMENITIES = [
  "Swimming Pool",
  "Garden",
  "Air Conditioning",
  "Smart Home"
];

interface ImageState {
  type: 'existing' | 'new';
  url?: string;
  file?: File;
  previewUrl: string;
}

export default function PropertyForm({ initialData, isEdit = false, dict = {} }: PropertyFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<PropertyData>({
    title: initialData?.title || "",
    price: initialData?.price || 0,
    listingType: initialData?.listingType || "for-sale",
    propertyType: initialData?.propertyType || "apartment",
    description: initialData?.description || "",
    address: initialData?.address || "",
    area: initialData?.area || 0,
    year_built: initialData?.year_built || null,
    bedrooms: initialData?.bedrooms || 1,
    bathrooms: initialData?.bathrooms || 1,
    parking: initialData?.parking || 0,
    amenities: initialData?.amenities || [],
    imageUrl: initialData?.imageUrl || "",
    images: initialData?.images || [],
    latitude: initialData?.latitude || null,
    longitude: initialData?.longitude || null,
  });

  const [imagesList, setImagesList] = useState<ImageState[]>(() => {
    const initialImages: ImageState[] = [];
    if (initialData?.imageUrl) {
      initialImages.push({ type: 'existing', url: initialData.imageUrl, previewUrl: initialData.imageUrl });
    }
    if (initialData?.images && initialData.images.length > 0) {
      initialData.images.forEach(imgUrl => {
        initialImages.push({ type: 'existing', url: imgUrl, previewUrl: imgUrl });
      });
    }
    return initialImages;
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value ? Number(value) : null }));
  };

  const handleCounter = (name: keyof PropertyData, increment: number) => {
    setFormData(prev => ({
      ...prev,
      [name]: Math.max(0, (Number(prev[name]) || 0) + increment)
    }));
  };

  const handleAmenityToggle = (amenity: string) => {
    setFormData(prev => {
      const amenities = prev.amenities || [];
      if (amenities.includes(amenity)) {
        return { ...prev, amenities: amenities.filter(a => a !== amenity) };
      }
      return { ...prev, amenities: [...amenities, amenity] };
    });
  };

  const handleLocationSelect = (lat: number, lng: number) => {
    setFormData(prev => ({
      ...prev,
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6))
    }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newImages: ImageState[] = files.map(file => ({
        type: 'new',
        file,
        previewUrl: URL.createObjectURL(file)
      }));
      setImagesList(prev => [...prev, ...newImages]);
      
      // Reset the input value so the exact same file can be uploaded again if it was removed
      e.target.value = '';
    }
  };

  const handleRemoveImage = (index: number) => {
    setImagesList(prev => prev.filter((_, i) => i !== index));
  };

  const setMainImage = (index: number) => {
    if (index === 0) return;
    setImagesList(prev => {
      const newList = [...prev];
      [newList[0], newList[index]] = [newList[index], newList[0]];
      return newList;
    });
  };

  const uploadImages = async (): Promise<{ mainUrl: string, galleryUrls: string[] }> => {
    let finalMainUrl = "";
    let finalGalleryUrls: string[] = [];

    for (let i = 0; i < imagesList.length; i++) {
      const img = imagesList[i];
      let publicUrl = "";

      if (img.type === 'existing' && img.url) {
        publicUrl = img.url;
      } else if (img.type === 'new' && img.file) {
        const fileExt = img.file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('property_images')
          .upload(filePath, img.file);

        if (uploadError) {
          throw uploadError;
        }

        const { data: publicUrlData } = supabase.storage
          .from('property_images')
          .getPublicUrl(filePath);

        publicUrl = publicUrlData.publicUrl;
      }

      if (i === 0) {
        finalMainUrl = publicUrl;
      } else {
        finalGalleryUrls.push(publicUrl);
      }
    }
    
    return { mainUrl: finalMainUrl, galleryUrls: finalGalleryUrls };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (!formData.title || formData.price <= 0) {
        throw new Error("Title and Price are required.");
      }

      const { mainUrl, galleryUrls } = await uploadImages();
      
      const payload = {
        title: formData.title,
        price: Number(formData.price),
        listingType: formData.listingType,
        propertyType: formData.propertyType,
        description: formData.description,
        location: formData.address || 'Unknown Location',
        address: formData.address,
        area: Number(formData.area),
        year_built: formData.year_built ? Number(formData.year_built) : null,
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        parking: Number(formData.parking),
        amenities: formData.amenities,
        imageUrl: mainUrl,
        images: galleryUrls,
        latitude: formData.latitude ? Number(formData.latitude) : null,
        longitude: formData.longitude ? Number(formData.longitude) : null
      };

      if (isEdit && initialData?.id) {
        const { error: updateError } = await supabase
          .from('properties')
          .update(payload)
          .eq('id', initialData.id);
        
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('properties')
          .insert([payload]);
        
        if (insertError) throw insertError;
      }

      router.push('/admin/properties');
      router.refresh();
    } catch (err: any) {
      console.warn("Error saving property:", err);
      let errorMsg = err.message || "An error occurred while saving.";
      if (err.details) errorMsg += ` (Details: ${err.details})`;
      setError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      {error && (
        <div className="xl:col-span-12 p-4 bg-red-50 text-red-600 rounded-lg border border-red-200">
          {error}
        </div>
      )}
      
      <div className="xl:col-span-8 space-y-8">
        <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-100 dark:border-primary/20 overflow-hidden">
          <div className="px-8 py-6 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
            <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
              <span className="material-symbols-outlined text-lg">info</span>
            </div>
            <h2 className="text-xl font-bold text-nordic dark:text-white">{dict.basic_info || "Basic Information"}</h2>
          </div>
          <div className="p-8 space-y-6">
            <div className="group">
              <label htmlFor="title" className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro">{dict.property_title || "Property Title"} <span className="text-red-500">*</span></label>
              <input type="text" id="title" name="title" value={formData.title} onChange={handleChange} required className="w-full text-base px-4 py-2.5 rounded-md border border-gray-200 dark:border-primary/20 bg-white dark:bg-[#0c1f1c] text-nordic dark:text-white placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro" placeholder={dict.title_placeholder || "e.g. Modern Penthouse with Ocean View"} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro">{dict.price || "Price"} <span className="text-red-500">*</span></label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-sf-pro text-sm">$</span>
                  <input type="number" id="price" name="price" value={formData.price || ''} onChange={handleNumberChange} required min="0" className="w-full pl-7 pr-4 py-2.5 rounded-md border border-gray-200 dark:border-primary/20 bg-white dark:bg-[#0c1f1c] text-nordic dark:text-white placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-medium font-sf-pro" placeholder="0.00" />
                </div>
              </div>
              <div>
                <label htmlFor="listingType" className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro">{dict.status || "Status"}</label>
                <select id="listingType" name="listingType" value={formData.listingType} onChange={handleChange} className="w-full px-4 py-2.5 rounded-md border border-gray-200 dark:border-primary/20 bg-white dark:bg-[#0c1f1c] text-nordic dark:text-white focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro cursor-pointer">
                  <option value="for-sale">{dict.for_sale || "For Sale"}</option>
                  <option value="for-rent">{dict.for_rent || "For Rent"}</option>
                  <option value="sold">{dict.sold || "Sold"}</option>
                </select>
              </div>
              <div>
                <label htmlFor="propertyType" className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro">{dict.property_type || "Property Type"}</label>
                <select id="propertyType" name="propertyType" value={formData.propertyType} onChange={handleChange} className="w-full px-4 py-2.5 rounded-md border border-gray-200 dark:border-primary/20 bg-white dark:bg-[#0c1f1c] text-nordic dark:text-white focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro cursor-pointer">
                  <option value="apartment">{dict.apartment || "Apartment"}</option>
                  <option value="house">{dict.house || "House"}</option>
                  <option value="villa">{dict.villa || "Villa"}</option>
                  <option value="commercial">{dict.commercial || "Commercial"}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-100 dark:border-primary/20 overflow-hidden">
          <div className="px-8 py-6 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
            <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
              <span className="material-symbols-outlined text-lg">description</span>
            </div>
            <h2 className="text-xl font-bold text-nordic dark:text-white">{dict.description || "Description"}</h2>
          </div>
          <div className="p-8">
            <textarea id="description" name="description" value={formData.description} onChange={handleChange} className="w-full px-4 py-3 rounded-md border border-gray-200 dark:border-primary/20 bg-white dark:bg-[#0c1f1c] text-nordic dark:text-white placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro leading-relaxed resize-y min-h-[200px]" placeholder="..."></textarea>
          </div>
        </div>

        <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-100 dark:border-primary/20 overflow-hidden">
          <div className="px-8 py-6 border-b border-hint-green/30 flex justify-between items-center bg-gradient-to-r from-hint-green/10 to-transparent">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                <span className="material-symbols-outlined text-lg">image</span>
              </div>
              <h2 className="text-xl font-bold text-nordic dark:text-white">{dict.gallery || "Gallery"}</h2>
            </div>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded font-sf-pro">JPG, PNG, WEBP</span>
          </div>
          <div className="p-8">
            <div className="relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50/50 dark:bg-gray-800/30 p-10 text-center hover:bg-hint-green/10 hover:border-mosque/40 transition-colors cursor-pointer group">
              <input ref={fileInputRef} type="file" multiple accept="image/*" onChange={handleFileSelect} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" title="" />
              <div className="flex flex-col items-center justify-center space-y-3 pointer-events-none">
                <div className="w-12 h-12 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center shadow-sm text-mosque dark:text-primary group-hover:scale-110 transition-transform duration-300">
                  <span className="material-symbols-outlined text-2xl">cloud_upload</span>
                </div>
                <div className="space-y-1">
                  <p className="text-base font-medium text-nordic dark:text-gray-300 font-sf-pro">{dict.click_drag || "Click or drag images here"}</p>
                  <p className="text-xs text-gray-400 font-sf-pro">{dict.max_file || "Max file size 5MB per image"}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
              {imagesList.map((img, idx) => (
                <div key={idx} className="aspect-square rounded-lg overflow-hidden relative group shadow-sm">
                  <img src={img.previewUrl} alt={`Preview ${idx}`} className="object-cover w-full h-full" />
                  <div className="absolute inset-0 bg-nordic/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
                    <button type="button" onClick={() => handleRemoveImage(idx)} className="w-8 h-8 rounded-full bg-white text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors">
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                    {idx !== 0 && (
                      <button type="button" onClick={() => setMainImage(idx)} className="w-8 h-8 rounded-full bg-white text-nordic hover:bg-gray-50 flex items-center justify-center transition-colors" title="Set as Main">
                        <span className="material-symbols-outlined text-sm">star</span>
                      </button>
                    )}
                  </div>
                  {idx === 0 && (
                    <span className="absolute top-2 left-2 bg-mosque text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm font-sf-pro uppercase tracking-wider">Main</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="xl:col-span-4 space-y-8">
        <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-100 dark:border-primary/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
            <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
              <span className="material-symbols-outlined text-lg">place</span>
            </div>
            <h2 className="text-lg font-bold text-nordic dark:text-white">{dict.location || "Location"}</h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro">{dict.address || "Address"}</label>
              <input type="text" id="address" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-2.5 rounded-md border border-gray-200 dark:border-primary/20 bg-white dark:bg-[#0c1f1c] text-nordic dark:text-white placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm font-sf-pro" placeholder={dict.address_placeholder || "Street Address, City, Zip"} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="latitude" className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro">{dict.latitude || "Latitude"}</label>
                <input type="number" step="any" id="latitude" name="latitude" value={formData.latitude || ''} onChange={handleNumberChange} className="w-full px-4 py-2.5 rounded-md border border-gray-200 dark:border-primary/20 bg-white dark:bg-[#0c1f1c] text-nordic dark:text-white placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm font-sf-pro" placeholder="e.g. 40.7128" />
              </div>
              <div>
                <label htmlFor="longitude" className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro">{dict.longitude || "Longitude"}</label>
                <input type="number" step="any" id="longitude" name="longitude" value={formData.longitude || ''} onChange={handleNumberChange} className="w-full px-4 py-2.5 rounded-md border border-gray-200 dark:border-primary/20 bg-white dark:bg-[#0c1f1c] text-nordic dark:text-white placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm font-sf-pro" placeholder="e.g. -74.0060" />
              </div>
            </div>
            <div className="relative w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 group flex items-center justify-center z-0 mt-4" style={{ height: '256px', minHeight: '256px' }}>
              <MapPreview 
                latitude={formData.latitude !== null && formData.latitude !== undefined && formData.latitude !== 0 ? Number(formData.latitude) : null} 
                longitude={formData.longitude !== null && formData.longitude !== undefined && formData.longitude !== 0 ? Number(formData.longitude) : null} 
                onLocationSelect={handleLocationSelect}
              />
            </div>
            <p className="text-xs text-gray-500 font-sf-pro mt-2">{dict.click_map || "Click on the map to set the exact location"}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-100 dark:border-primary/20 overflow-hidden sticky top-24">
          <div className="px-6 py-4 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
            <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
              <span className="material-symbols-outlined text-lg">straighten</span>
            </div>
            <h2 className="text-lg font-bold text-nordic dark:text-white">{dict.details || "Details"}</h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="group">
                <label htmlFor="area" className="text-xs text-gray-500 dark:text-gray-400 font-medium font-sf-pro mb-1 block">{dict.area || "Area (m²)"}</label>
                <input type="number" id="area" name="area" value={formData.area || ''} onChange={handleNumberChange} min="0" className="w-full text-left px-3 py-2 rounded border border-gray-200 dark:border-primary/20 bg-gray-50 dark:bg-[#0c1f1c] text-nordic dark:text-white focus:bg-white dark:focus:bg-gray-800 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro text-sm" placeholder="0" />
              </div>
              <div className="group">
                <label htmlFor="year_built" className="text-xs text-gray-500 dark:text-gray-400 font-medium font-sf-pro mb-1 block">{dict.year_built || "Year Built"}</label>
                <input type="number" id="year_built" name="year_built" value={formData.year_built || ''} onChange={handleNumberChange} className="w-full text-left px-3 py-2 rounded border border-gray-200 dark:border-primary/20 bg-gray-50 dark:bg-[#0c1f1c] text-nordic dark:text-white focus:bg-white dark:focus:bg-gray-800 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro text-sm" placeholder="YYYY" />
              </div>
            </div>
            
            <hr className="border-gray-100 dark:border-gray-800" />
            
            <div className="space-y-4">
              {[
                { name: 'bedrooms', label: dict.bedrooms || 'Bedrooms', icon: 'bed' },
                { name: 'bathrooms', label: dict.bathrooms || 'Bathrooms', icon: 'shower' },
                { name: 'parking', label: dict.parking || 'Parking', icon: 'directions_car' }
              ].map((field) => (
                <div key={field.name} className="flex items-center justify-between">
                  <label className="text-sm font-medium text-nordic dark:text-gray-300 font-sf-pro flex items-center gap-2">
                    <span className="material-symbols-outlined text-gray-400 text-sm">{field.icon}</span> {field.label}
                  </label>
                  <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden bg-white dark:bg-[#0c1f1c] shadow-sm">
                    <button type="button" onClick={() => handleCounter(field.name as keyof PropertyData, -1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors border-r border-gray-100 dark:border-gray-700">-</button>
                    <input type="text" readOnly value={formData[field.name as keyof PropertyData] || 0} className="w-10 text-center border-none bg-transparent text-nordic dark:text-white p-0 focus:ring-0 text-sm font-medium font-sf-pro" />
                    <button type="button" onClick={() => handleCounter(field.name as keyof PropertyData, 1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors border-l border-gray-100 dark:border-gray-700">+</button>
                  </div>
                </div>
              ))}
            </div>

            <hr className="border-gray-100 dark:border-gray-800" />
            
            <div>
              <h3 className="text-sm font-bold text-nordic dark:text-gray-400 mb-3 font-sf-pro uppercase tracking-wider text-xs">{dict.amenities || "Amenities"}</h3>
              <div className="space-y-2">
                {AVAILABLE_AMENITIES.map(amenity => {
                  const amenityKey = amenity.toLowerCase().replace(/ /g, "_");
                  const translatedAmenity = dict?.amenities_list?.[amenityKey] || amenity;
                  return (
                    <label key={amenity} className="flex items-center gap-2.5 cursor-pointer group">
                      <input type="checkbox" checked={(formData.amenities || []).includes(amenity)} onChange={() => handleAmenityToggle(amenity)} className="w-4 h-4 text-mosque border-gray-300 rounded focus:ring-mosque" />
                      <span className="text-sm text-gray-700 dark:text-gray-300 font-sf-pro group-hover:text-nordic dark:group-hover:text-white transition-colors">{translatedAmenity}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            
            <div className="pt-4 flex gap-3 flex-col sm:flex-row">
              <Link href="/admin/properties" className="w-full flex-1 py-3 text-center rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-transparent text-nordic dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium font-sf-pro">
                {dict.cancel || "Cancel"}
              </Link>
              <button type="submit" disabled={isSubmitting} className="w-full flex-1 py-3 rounded-lg bg-mosque hover:bg-nordic text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 flex justify-center items-center gap-2 font-sf-pro disabled:opacity-50">
                {isSubmitting ? (
                  <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                ) : (
                  <span className="material-symbols-outlined text-sm">save</span>
                )}
                {isEdit ? (dict.update || "Update Property") : (dict.save || "Save Property")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
