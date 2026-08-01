"use client";

import Link from 'next/link';
import { useParams } from 'next/navigation';

export function Footer() {
  const params = useParams();
  const currentProvider = (params?.provider as string) || 'otakudesu';
  
  return (
    <footer className="border-t-3 border-brand-dark bg-brand-white py-12 mt-20 relative overflow-hidden">
      {/* Decorative large text */}
      <div className="absolute top-0 left-0 w-full overflow-hidden pointer-events-none opacity-5 -translate-y-1/4">
         <div className="font-display text-[15vw] whitespace-nowrap leading-none select-none">
           WIBU STREAM
         </div>
      </div>
      
      <div className="container mx-auto px-4 relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div className="max-w-sm">
          <Link href="/" className="inline-block font-display text-4xl tracking-tighter uppercase text-brand-dark hover:text-brand-red transition-colors mb-4">
            WIBU
          </Link>
          <p className="font-mono text-sm max-w-md leading-relaxed uppercase">
            THE ULTIMATE ANIME STREAMING EXPERIENCE. WATCH YOUR FAVORITE SHOWS IN HIGH QUALITY DYNAMICALLY UPDATED EVERY DAY.
          </p>
        </div>
        
        <div className="flex flex-col md:text-right">
          <h4 className="font-display text-xl mb-4">NAVIGATE</h4>
          <div className="flex flex-wrap gap-4 font-mono text-sm uppercase">
            <Link href={`/${currentProvider}/ongoing`} className="hover:text-brand-red hover:underline decoration-2 underline-offset-4">Ongoing</Link>
            <Link href={`/${currentProvider}/complete`} className="hover:text-brand-red hover:underline decoration-2 underline-offset-4">Complete</Link>
            <Link href={`/${currentProvider}/schedule`} className="hover:text-brand-red hover:underline decoration-2 underline-offset-4">Schedule</Link>
            <Link href={`/${currentProvider}/genre`} className="hover:text-brand-red hover:underline decoration-2 underline-offset-4">Genres</Link>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 mt-12 pt-6 border-t-2 border-brand-dark/10 flex justify-between items-center font-mono text-xs uppercase opacity-60">
        <p>&copy; {new Date().getFullYear()} WIBU BY ZENITH. All rights reserved.</p>
        <p className="hidden sm:block">MADE BETTER THAN BEFORE</p>
      </div>
    </footer>
  );
}
