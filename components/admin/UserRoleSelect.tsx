"use client";

import { useState, useRef, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface Props {
  userId: string;
  currentRole: string;
}

export default function UserRoleSelect({ userId, currentRole }: Props) {
  const [role, setRole] = useState(currentRole);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleRoleChange = async (newRole: string) => {
    setIsOpen(false);
    if (newRole === role) return;
    
    setLoading(true);
    try {
      const { error } = await supabase.rpc("set_user_role", {
        target_user_id: userId,
        new_role: newRole
      });
      
      if (error) {
        console.error("Error setting role:", error);
        alert("Failed to update role");
      } else {
        setRole(newRole);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button 
        type="button" 
        disabled={loading}
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center px-4 py-2 border border-gray-200 dark:border-gray-600 bg-transparent text-xs font-medium rounded-lg text-nordic/70 dark:text-gray-300 hover:border-nordic hover:text-nordic dark:hover:text-white dark:hover:border-gray-400 focus:outline-none transition-colors w-full md:w-auto justify-center group-hover:bg-white dark:group-hover:bg-[#1a3833] group-hover:shadow-sm disabled:opacity-50"
      >
        {loading ? "Updating..." : "Change Role"}
        <span className="material-symbols-outlined text-[16px] ml-2">expand_more</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-lg shadow-lg bg-white dark:bg-[#1a3833] ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden z-50 origin-top-right animate-fade-in-down">
          <div className="py-1">
            <button
              onClick={() => handleRoleChange('admin')}
              className={`group flex w-full items-center px-4 py-3 text-xs transition-colors ${role === 'admin' ? 'bg-mosque/10 text-mosque font-medium dark:bg-mosque/30 dark:text-white' : 'text-nordic/70 hover:bg-gray-50 hover:text-nordic dark:text-gray-300 dark:hover:bg-mosque/20 dark:hover:text-white'}`}
            >
              <span className="material-symbols-outlined text-sm mr-3">shield</span>
              Administrator
            </button>
            <button
              onClick={() => handleRoleChange('user')}
              className={`group flex w-full items-center px-4 py-3 text-xs transition-colors ${role === 'user' ? 'bg-mosque/10 text-mosque font-medium dark:bg-mosque/30 dark:text-white' : 'text-nordic/70 hover:bg-gray-50 hover:text-nordic dark:text-gray-300 dark:hover:bg-mosque/20 dark:hover:text-white'}`}
            >
              <span className="material-symbols-outlined text-sm mr-3">person</span>
              User
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
