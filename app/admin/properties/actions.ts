"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function togglePropertyStatus(id: string, isActive: boolean) {
  const supabase = await createClient();
  
  const { error } = await supabase
    .from("properties")
    .update({ is_active: isActive })
    .eq("id", id);
    
  if (error) {
    console.error("Error toggling property status:", error);
    throw new Error(error.message);
  }
  
  revalidatePath("/");
  revalidatePath("/admin/properties");
}
