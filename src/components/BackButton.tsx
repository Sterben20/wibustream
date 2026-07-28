"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function BackButton() {
  const router = useRouter();

  return (
    <button 
      onClick={() => router.back()}
      className="inline-flex items-center gap-2 font-mono uppercase font-bold text-brand-dark hover:text-brand-red transition-colors mb-6 hover:-translate-x-1 duration-200"
    >
      <ArrowLeft size={18} />
      <span>Back</span>
    </button>
  );
}
