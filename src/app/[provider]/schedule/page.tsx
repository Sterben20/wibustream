import { getApi, Provider } from '@/lib/api';
import { AnimeCard } from '@/components/AnimeCard';

export const metadata = {
  title: 'Schedule | WIBU',
};

export default async function SchedulePage({ params }: { params: { provider: string } }) {
  const api = getApi(params.provider as Provider);
  const schedule = await api.getSchedule();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-end justify-between mb-8 border-b-4 border-brand-dark pb-2">
        <h1 className="font-display text-4xl md:text-5xl uppercase flex items-center gap-4">
          <span className="w-4 h-4 border-4 border-brand-dark inline-block"></span>
          RELEASE SCHEDULE
        </h1>
      </div>
      
      <div className="flex flex-col gap-12">
        {schedule.map((day) => (
          <div key={day.hari} className="relative">
            <h2 className="font-display text-3xl uppercase mb-6 flex items-center gap-4 sticky top-20 bg-brand-light/90 backdrop-blur-sm py-4 z-20 shadow-sm border-b-2 border-brand-dark/10">
              <span className="text-brand-red">{day.hari}</span>
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {day.animeList.length > 0 ? (
                day.animeList.map(anime => (
                  <AnimeCard provider={params.provider} key={anime.slug} anime={anime} />
                ))
              ) : (
                <div className="col-span-full py-8 text-center font-mono text-brand-dark/50 uppercase">
                  No releases today
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
