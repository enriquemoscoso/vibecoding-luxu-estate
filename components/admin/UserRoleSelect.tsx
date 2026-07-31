"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Props {
  userId: string;
  currentRole: string;
}

export default function UserRoleSelect({ userId, currentRole }: Props) {
  const [role, setRole] = useState(currentRole);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const handleRoleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value;
    setLoading(true);
    
    try {
      const { error } = await supabase.rpc("set_user_role", {
        target_user_id: userId,
        new_role: newRole
      });
      
      if (error) {
        console.error("Error setting role:", error);
        alert("Failed to update role");
        setRole(currentRole); // Revert on failure
      } else {
        setRole(newRole);
      }
    } catch (err) {
      console.error(err);
      setRole(currentRole);
    } finally {
      setLoading(false);
    }
  };

  return (
    <select
      value={role}
      onChange={handleRoleChange}
      disabled={loading}
      className="bg-gray-50 border border-gray-300 text-nordic-dark text-sm rounded-lg focus:ring-mosque focus:border-mosque block w-full p-2.5 dark:bg-[#1a3833] dark:border-mosque/30 dark:placeholder-gray-400 dark:text-white dark:focus:ring-mosque dark:focus:border-mosque disabled:opacity-50"
    >
      <option value="user">User</option>
      <option value="admin">Admin</option>
    </select>
  );
}
