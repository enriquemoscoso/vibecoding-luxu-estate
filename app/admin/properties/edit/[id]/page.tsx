import PropertyForm from "@/components/admin/PropertyForm";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import DeletePropertyButton from "@/components/admin/DeletePropertyButton";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies();
  const locale = cookieStore.get("NEXT_LOCALE")?.value || "es";
  const dictionary = await getDictionary(locale);
  const t = dictionary.property_form_headers || {};
  
  const { id } = await params;
  
  const supabase = await createClient();
  const { data: property, error } = await supabase
    .from('properties')
    .select('*')
    .eq('id', id)
    .single();
    
  if (error || !property) {
    notFound();
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-200 dark:border-primary/20 pb-8">
        <div className="space-y-4">
          <nav aria-label="Breadcrumb" className="flex">
            <ol className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 font-medium font-sf-pro">
              <li><Link href="/admin/properties" className="hover:text-mosque dark:hover:text-primary transition-colors">{t.properties || "Properties"}</Link></li>
              <li><span className="material-symbols-outlined text-xs text-gray-400">chevron_right</span></li>
              <li aria-current="page" className="text-nordic dark:text-white">{t.edit || "Edit Property"}</li>
            </ol>
          </nav>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-nordic dark:text-white tracking-tight mb-2">{t.edit_title || "Edit Property"}</h1>
            <p className="text-base text-gray-500 dark:text-gray-400 max-w-2xl font-normal font-sf-pro">
              {t.edit_subtitle || "Update the details of the property below. Fields marked with * are mandatory."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <DeletePropertyButton 
            propertyId={property.id} 
            isActive={property.is_active !== false}
            activeText={t.delete_property || "Delete Property"}
            inactiveText={t.restore_property || "Restore Property"}
          />
        </div>
      </header>
      
      <PropertyForm initialData={property} isEdit={true} dict={dictionary.property_form} />
    </main>
  );
}
