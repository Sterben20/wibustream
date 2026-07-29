"use client";
import { useEffect, useRef } from 'react';

export function GridParallax() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;
    
    const mouse = { x: -1000, y: -1000, radius: 70 };

    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    let animationFrameId: number;
    const gridSize = 20;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      
      // Color matching the original CSS crosshair-pattern
      ctx.strokeStyle = 'rgba(10, 12, 16, 0.15)'; 
      ctx.lineWidth = 1;
      
      // Draw vertical lines
      ctx.beginPath();
      for (let x = 0; x <= width; x += gridSize) {
        let started = false;
        for (let y = 0; y <= height; y += 10) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          let offsetX = 0;
          let offsetY = 0;
          
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            // Sine wave creates a bump/ripple
            const ripple = Math.sin(force * Math.PI) * 6; 
            if (dist > 0) {
              offsetX = (dx / dist) * ripple;
              offsetY = (dy / dist) * ripple;
            }
          }

          if (!started) {
            ctx.moveTo(x + offsetX, y + offsetY);
            started = true;
          } else {
            ctx.lineTo(x + offsetX, y + offsetY);
          }
        }
      }
      ctx.stroke();

      // Draw horizontal lines
      ctx.beginPath();
      for (let y = 0; y <= height; y += gridSize) {
        let started = false;
        for (let x = 0; x <= width; x += 10) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          let offsetX = 0;
          let offsetY = 0;
          
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            const ripple = Math.sin(force * Math.PI) * 6;
            if (dist > 0) {
              offsetX = (dx / dist) * ripple;
              offsetY = (dy / dist) * ripple;
            }
          }

          if (!started) {
            ctx.moveTo(x + offsetX, y + offsetY);
            started = true;
          } else {
            ctx.lineTo(x + offsetX, y + offsetY);
          }
        }
      }
      ctx.stroke();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <canvas 
        ref={canvasRef}
        className="w-full h-full"
      />
    </div>
  );
}
