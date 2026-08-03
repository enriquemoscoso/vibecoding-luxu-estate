"use client";

import { useState } from "react";
import { togglePropertyStatus } from "@/app/admin/properties/actions";

interface Props {
  propertyId: string;
  isActive: boolean;
  activeText: string;
  inactiveText: string;
}

export default function DeletePropertyButton({ propertyId, isActive, activeText, inactiveText }: Props) {
  const [isPending, setIsPending] = useState(false);

  const handleToggle = async () => {
    if (isActive) {
      if (!confirm(`Are you sure you want to deactivate this property?`)) return;
    } else {
      if (!confirm(`Are you sure you want to reactivate this property?`)) return;
    }
    
    setIsPending(true);
    try {
      await togglePropertyStatus(propertyId, !isActive);
    } catch (e) {
      console.error(e);
      alert("Failed to update status");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`p-2 rounded-lg transition-all tooltip-trigger ${
        isActive 
          ? "text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" 
          : "text-gray-400 hover:text-hint-green hover:bg-hint-green/30"
      } disabled:opacity-50`}
      title={isActive ? activeText : inactiveText}
    >
      {isPending ? (
        <span className="material-symbols-outlined text-xl animate-spin">sync</span>
      ) : (
        <span className="material-symbols-outlined text-xl">{isActive ? "visibility" : "visibility_off"}</span>
      )}
    </button>
  );
}
