"use client";

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { MonitorPlay, Loader2 } from 'lucide-react';

interface VideoPlayerProps {
  servers: { serverId: string; quality: string }[];
}

export function VideoPlayer({ servers }: VideoPlayerProps) {
  const [activeServer, setActiveServer] = useState(servers[0]?.serverId || '');
  const [iframeUrl, setIframeUrl] = useState('');
  const [loading, setLoading] = useState(false);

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
  }, [activeServer]);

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
      <div className="w-full aspect-video bg-brand-dark relative border-4 border-brand-dark shadow-[8px_8px_0px_0px_rgba(10,12,16,1)] overflow-hidden group">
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
      <div className="flex flex-wrap gap-2 mt-4 bg-brand-white p-4 border-4 border-brand-dark shadow-[4px_4px_0px_0px_rgba(10,12,16,1)] relative">
        <div className="absolute inset-0 crosshair-pattern opacity-5 pointer-events-none"></div>
        <span className="font-display text-xl uppercase mr-4 relative z-10 flex items-center">SERVERS:</span>
        <div className="flex flex-wrap gap-2 relative z-10">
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
      </div>
    </div>
  );
}
