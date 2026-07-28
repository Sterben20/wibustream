import Link from 'next/link';
import { cn } from '@/lib/utils';

interface GenreTagProps {
  name: string;
  slug: string;
  provider: string;
  className?: string;
}

export function GenreTag({ name, slug, provider, className }: GenreTagProps) {
  return (
    <Link 
      href={`/${provider}/genre/${slug}`}
      className={cn(
        "inline-flex items-center justify-center font-mono text-sm uppercase px-3 py-1 border-2 border-brand-dark bg-brand-white shadow-[2px_2px_0px_0px_rgba(10,12,16,1)] transition-all hover:bg-brand-dark hover:text-brand-light hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]",
        className
      )}
    >
      {name}
    </Link>
  );
}
