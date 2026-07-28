import { getApi, Provider } from '@/lib/api';
import { GenreTag } from '@/components/GenreTag';

export const metadata = {
  title: 'Genres | WIBU',
};

export default async function GenresPage({ params }: { params: { provider: string } }) {
  const api = getApi(params.provider as Provider);
  const genres = await api.getGenres();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-end justify-between mb-8 border-b-4 border-brand-dark pb-2">
        <h1 className="font-display text-4xl md:text-5xl uppercase flex items-center gap-4">
          <span className="w-4 h-4 rounded-full bg-brand-dark inline-block"></span>
          ALL GENRES
        </h1>
      </div>
      
      <div className="p-8 border-4 border-brand-dark bg-brand-white shadow-[8px_8px_0px_0px_rgba(10,12,16,1)] relative overflow-hidden">
        <div className="absolute inset-0 dot-pattern opacity-5 pointer-events-none"></div>
        <div className="flex flex-wrap gap-3 relative z-10">
          {genres.map(genre => (
            <GenreTag provider={params.provider} key={genre.slug} name={genre.name} slug={genre.slug} className="text-base px-4 py-2" />
          ))}
        </div>
      </div>
    </div>
  );
}
