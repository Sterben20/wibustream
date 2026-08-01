'use client';
 
import { useEffect } from 'react';
 
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
 
  return (
    <div className="container mx-auto px-4 py-20 text-center min-h-[60vh] flex flex-col items-center justify-center">
      <h1 className="font-display text-4xl md:text-6xl uppercase mb-4 text-brand-red">SYSTEM ERROR</h1>
      <p className="font-mono text-lg opacity-70 mb-2">
        A server-side error occurred while loading this page.
      </p>
      {error.digest && (
        <p className="font-mono text-sm opacity-50 mb-8 uppercase">
          Error Digest: {error.digest}
        </p>
      )}
      <button
        onClick={() => reset()}
        className="manga-button"
      >
        TRY AGAIN
      </button>
    </div>
  );
}
