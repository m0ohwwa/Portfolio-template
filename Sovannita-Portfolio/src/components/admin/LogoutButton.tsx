"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton({ onClick }: { onClick?: () => void }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    onClick?.();
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-60 cursor-pointer"
    >
      <LogOut className="h-4 w-4 shrink-0 text-slate-500" />
      <span>{loading ? "Signing out..." : "Sign Out"}</span>
    </button>
  );
}
