'use client';

import { useState, useEffect, useRef } from 'react';
import { Maximize } from 'lucide-react';

interface Server {
  serverId: string;
  quality: string;
  url?: string;
}

interface ServerSelectorProps {
  servers: Server[];
  initialVideoUrl: string;
  provider: string;
}

export function ServerSelector({ servers, initialVideoUrl, provider }: ServerSelectorProps) {
  const [activeServer, setActiveServer] = useState(0);
  const [videoUrl, setVideoUrl] = useState(initialVideoUrl);
  const [loading, setLoading] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);

  const toggleFullscreen = async () => {
    if (!playerRef.current) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        if (screen.orientation && screen.orientation.unlock) {
          screen.orientation.unlock();
        }
      } else {
        await playerRef.current.requestFullscreen();
        // @ts-expect-error: lock is not in standard DOM types yet
        if (screen.orientation && screen.orientation.lock) {
          // @ts-expect-error: lock is not in standard DOM types yet
          screen.orientation.lock('landscape').catch(() => {});
        }
      }
    } catch {}
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      try {
        if (document.fullscreenElement) {
          // @ts-expect-error: lock is not in standard DOM types yet
          if (screen.orientation && screen.orientation.lock) {
            // @ts-expect-error: lock is not in standard DOM types yet
            screen.orientation.lock('landscape').catch(() => {});
          }
        } else {
          if (screen.orientation && screen.orientation.unlock) {
            screen.orientation.unlock();
          }
        }
      } catch {}
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    setVideoUrl(initialVideoUrl);
  }, [initialVideoUrl]);

  const handleServerChange = async (index: number) => {
    if (index === activeServer && videoUrl) return;
    setActiveServer(index);
    setLoading(true);

    const server = servers[index];

    // If the server has a direct URL (Donghua), use it directly
    if (server.url) {
      setVideoUrl(server.url);
      setLoading(false);
      return;
    }

    // Otherwise fetch from the API (Otakudesu/Samehadaku)
    if (server.serverId) {
      try {
        const res = await fetch(`/api/server?provider=${provider}&serverId=${server.serverId}`);
        const data = await res.json();
        setVideoUrl(data.url || '');
      } catch (error) {
        console.error('Failed to fetch server URL:', error);
        setVideoUrl('');
      }
    }

    setLoading(false);
  };

  return (
    <div className="w-full">
      {/* Video Player */}
      <div 
        ref={playerRef}
        className="aspect-[4/3] md:aspect-video w-full bg-black mb-4 border-4 border-brand-dark shadow-[8px_8px_0px_0px_var(--shadow-color)] relative overflow-hidden"
      >
        {/* CRT scan line overlay */}
        <div className="hidden md:block absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none z-20"></div>
        
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-brand-white">
            <div className="font-display text-2xl md:text-4xl text-brand-dark animate-pulse tracking-widest">
              LOADING...
            </div>
          </div>
        ) : videoUrl ? (
          <iframe 
            src={videoUrl} 
            className="w-full h-full relative z-10" 
            allowFullScreen 
            frameBorder="0"
            sandbox="allow-same-origin allow-scripts allow-forms"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 bg-brand-white font-mono">
            <span className="font-display text-2xl md:text-4xl text-brand-dark mb-2">SERVER UNAVAILABLE</span>
            <span className="text-sm opacity-70">The selected server failed to load. Please try selecting a different server below.</span>
          </div>
        )}
      </div>

      {/* Fullscreen & Server/Quality Selector */}
      <div className="flex flex-col md:flex-row gap-4 mb-4 items-start md:items-center justify-between">
        <button 
          onClick={toggleFullscreen}
          className="flex items-center gap-2 font-mono font-bold text-xs bg-brand-dark text-white px-4 py-2 hover:bg-brand-red transition-colors shadow-solid"
        >
          <Maximize size={16} />
          FULLSCREEN
        </button>

        {servers.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-3 h-3 bg-brand-red inline-block"></span>
            <span className="font-display text-sm uppercase tracking-widest">SELECT SERVER</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {servers.map((server, index) => (
              <button
                key={`${server.serverId}-${index}`}
                onClick={() => handleServerChange(index)}
                className={`
                  font-mono text-xs font-bold uppercase px-4 py-2 border-3 border-brand-dark
                  transition-all duration-200 cursor-pointer
                  ${activeServer === index 
                    ? 'bg-brand-red text-white shadow-none translate-x-[2px] translate-y-[2px]' 
                    : 'bg-brand-white text-brand-dark shadow-solid hover:bg-brand-dark hover:text-brand-light hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]'
                  }
                `}
              >
                {server.quality}
              </button>
            ))}
          </div>
        </div>
        )}
      </div>

      {/* External link fallback */}
      {videoUrl && (
        <div className="flex justify-end mb-8">
          <a href={videoUrl} target="_blank" rel="noopener noreferrer" className="manga-button bg-brand-dark text-brand-light hover:bg-brand-red py-2 px-4 text-xs">
            IF VIDEO FAILS TO LOAD, CLICK HERE TO WATCH EXTERNALLY &rarr;
          </a>
        </div>
      )}
    </div>
  );
}
