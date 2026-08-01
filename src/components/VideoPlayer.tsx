"use client";

import { useState, useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { MonitorPlay, Loader2, Maximize } from 'lucide-react';

interface VideoPlayerProps {
  servers: { serverId: string; quality: string; url?: string }[];
}

export function VideoPlayer({ servers }: VideoPlayerProps) {
  const [activeServer, setActiveServer] = useState(servers[0]?.serverId || '');
  const [iframeUrl, setIframeUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleCustomFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        // @ts-expect-error: lock is not in standard DOM types yet
        if (screen.orientation && screen.orientation.lock) {
          // @ts-expect-error: lock is not in standard DOM types yet
          screen.orientation.lock('landscape').catch(() => {});
        }
      } else {
        await document.exitFullscreen();
        if (screen.orientation && screen.orientation.unlock) {
          screen.orientation.unlock();
        }
      }
    } catch {}
  };

  useEffect(() => {
    if (!activeServer) return;
    
    const fetchUrl = async () => {
      setLoading(true);
      try {
        const data = await api.getServerUrl(activeServer);
        setIframeUrl(data.url);
      } catch (e) {
        console.error("Failed to fetch server URL", e);
      } finally {
        setLoading(false);
      }
    };

    fetchUrl();
  }, [activeServer, servers]);

  // Handle auto-rotate to landscape on mobile when entering fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      try {
        if (document.fullscreenElement) {
          // Entered fullscreen, attempt to lock to landscape
          // @ts-expect-error: lock is not in standard DOM types yet
          if (screen.orientation && screen.orientation.lock) {
            // @ts-expect-error: lock is not in standard DOM types yet
            screen.orientation.lock('landscape').catch(() => {
              // Ignore errors (e.g. not supported on iOS Safari or no user gesture)
            });
          }
        } else {
          // Exited fullscreen, unlock orientation
          if (screen.orientation && screen.orientation.unlock) {
            screen.orientation.unlock();
          }
        }
      } catch {}
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange); // For older Safari
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  if (!servers || servers.length === 0) {
    return (
      <div className="w-full aspect-video bg-brand-dark flex items-center justify-center border-4 border-brand-dark shadow-[8px_8px_0px_0px_rgba(10,12,16,1)]">
        <p className="font-mono text-brand-light/50 uppercase">No video servers available</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Video Container */}
      <div ref={containerRef} className="w-full aspect-video bg-brand-dark relative border-4 border-brand-dark shadow-[8px_8px_0px_0px_rgba(10,12,16,1)] overflow-hidden group">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-dark z-20 text-white font-mono gap-4">
             <Loader2 size={32} className="animate-spin text-brand-red" />
             <p className="uppercase opacity-70 tracking-widest text-sm">Connecting...</p>
          </div>
        ) : iframeUrl ? (
          <iframe 
            src={iframeUrl} 
            allowFullScreen 
            className="absolute inset-0 w-full h-full z-10"
            style={{ border: 'none' }}
          ></iframe>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-brand-light/50 z-10">
            <MonitorPlay size={48} opacity={0.5} />
          </div>
        )}
        
        {/* Decorative corner lines */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-brand-red z-30 pointer-events-none opacity-50"></div>
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-brand-red z-30 pointer-events-none opacity-50"></div>
      </div>

      {/* Server Selection */}
      <div className="flex flex-wrap items-center gap-2 mt-4 bg-brand-white p-4 border-4 border-brand-dark shadow-[4px_4px_0px_0px_rgba(10,12,16,1)] relative">
        <div className="absolute inset-0 crosshair-pattern opacity-5 pointer-events-none"></div>
        <span className="font-display text-xl uppercase mr-2 relative z-10 flex items-center">SERVERS:</span>
        <div className="flex flex-wrap gap-2 relative z-10 flex-1">
          {servers.map((server) => (
            <button
              key={server.serverId}
              onClick={() => setActiveServer(server.serverId)}
              className={cn(
                "font-mono text-xs font-bold uppercase px-4 py-2 border-2 transition-all",
                activeServer === server.serverId
                  ? "bg-brand-red text-white border-brand-red shadow-none translate-x-[2px] translate-y-[2px]"
                  : "bg-brand-white text-brand-dark border-brand-dark hover:bg-brand-dark hover:text-brand-light shadow-[2px_2px_0px_0px_rgba(10,12,16,1)]"
              )}
            >
              {server.quality}
            </button>
          ))}
        </div>
        <button 
          onClick={handleCustomFullscreen}
          className="ml-auto relative z-10 font-mono text-xs font-bold uppercase px-4 py-2 border-2 bg-brand-dark text-brand-light border-brand-dark hover:bg-brand-red hover:text-white hover:border-brand-red transition-all shadow-[2px_2px_0px_0px_rgba(10,12,16,1)] flex items-center gap-2"
        >
          <Maximize size={14} /> Fullscreen
        </button>
      </div>
    </div>
  );
}
