import React, { useState, useEffect, useRef } from 'react';
import { 
  Leaf, Globe, Sparkles, Flame, Megaphone, MapPin, 
  Dribbble, Target, Compass, Heart, Share2, Award, Zap 
} from 'lucide-react';

interface FloatingSymbol {
  id: number;
  idName: string;
  x: number; // percentage
  y: number; // percentage
  size: number; // px
  speed: number; // relative speed factor
  delay: number; // animation delay in seconds
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  rotateDirection: 'normal' | 'reverse' | 'none';
}

interface ClickParticle {
  id: number;
  x: number;
  y: number;
  text: string;
  vx: number;
  vy: number;
  alpha: number;
}

export default function FloatingSymbolsBg() {
  const [symbols, setSymbols] = useState<FloatingSymbol[]>([]);
  const [particles, setParticles] = useState<ClickParticle[]>([]);
  const particleIdCounter = useRef(0);

  // Initialize a pre-defined set of beautiful background floating symbols
  useEffect(() => {
    const iconsArray = [
      Leaf, Globe, Sparkles, Flame, Megaphone, MapPin, 
      Dribbble, Target, Compass, Heart, Share2, Award, Zap
    ];

    const colorsList = [
      'text-emerald-400/10',
      'text-teal-400/10',
      'text-emerald-500/8',
      'text-orange-400/8',
      'text-indigo-400/8',
      'text-rose-400/8',
      'text-amber-400/10'
    ];

    const generated: FloatingSymbol[] = Array.from({ length: 22 }).map((_, idx) => {
      const iconIndex = idx % iconsArray.length;
      return {
        id: idx,
        idName: `float-sym-${idx}`,
        x: Math.random() * 90 + 5, // Keep within safety grid
        y: Math.random() * 85 + 5,
        size: Math.floor(Math.random() * 24) + 16, // 16px to 40px
        speed: Math.random() * 15 + 20, // Drift speed
        delay: Math.random() * -15, // Negative delay so they start pre-animated
        icon: iconsArray[iconIndex],
        color: colorsList[idx % colorsList.length],
        rotateDirection: idx % 3 === 0 ? 'normal' : idx % 3 === 1 ? 'reverse' : 'none'
      };
    });

    setSymbols(generated);
  }, []);

  // Frame tick animation for active clicked interactive particles using requestAnimationFrame
  useEffect(() => {
    if (particles.length === 0) return;

    let animId: number;

    const tick = () => {
      setParticles(prev => {
        const next = prev
          .map(p => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.12, // gravity simulation
            alpha: p.alpha - 0.012 // fade out
          }))
          .filter(p => p.alpha > 0);
        return next;
      });
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [particles]);

  // Handle global background clicks to blast action-symbols!
  const emitParticlesAtLocation = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only trigger if clicking directly in empty areas to not conflict with cards
    const target = e.target as HTMLElement;
    if (
      target.closest('button') || 
      target.closest('input') || 
      target.closest('select') || 
      target.closest('canvas') || 
      target.closest('a') ||
      target.closest('[id^="ex-"]') ||
      target.closest('.rounded-2xl') ||
      target.closest('.rounded-xl') ||
      target.closest('header') ||
      target.closest('footer')
    ) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Symbol options to burst
    const emojis = ['🌿', '🎱', '📍', '🗺️', '⚡', '🌟', '📣', '🤝', '🌎', '🔥', '🏆', '🎯'];
    
    const newBatch: ClickParticle[] = Array.from({ length: 8 }).map(() => {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 2.5;
      particleIdCounter.current++;
      return {
        id: particleIdCounter.current,
        x: clickX,
        y: clickY,
        text: emojis[Math.floor(Math.random() * emojis.length)],
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5, // slight upward default bias
        alpha: 1.0
      };
    });

    setParticles(prev => [...prev, ...newBatch]);
  };

  return (
    <div 
      className="absolute inset-0 overflow-hidden pointer-events-auto select-none z-0" 
      onClick={emitParticlesAtLocation}
      id="symbols-interactive-backdrop"
    >
      
      {/* 1. BACKGROUND GRID PATTERN SYSTEM */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `radial-gradient(#000 1px, transparent 1px), radial-gradient(#000 1px, transparent 1px)`,
        backgroundSize: '24px 24px',
        backgroundPosition: '0 0, 12px 12px'
      }} />

      {/* 2. SLOW FLOATING SYSTEM SYMBOLS */}
      {symbols.map(sym => {
        const IconComponent = sym.icon;
        
        let rotationClass = '';
        if (sym.rotateDirection === 'normal') rotationClass = 'animate-[spin_40s_linear_infinite]';
        else if (sym.rotateDirection === 'reverse') rotationClass = 'animate-[spin_45s_linear_infinite_reverse]';
        else rotationClass = 'animate-pulse';

        return (
          <div
            key={sym.id}
            id={sym.idName}
            style={{
              position: 'absolute',
              left: `${sym.x}%`,
              top: `${sym.y}%`,
              animation: `float-drift ${sym.speed}s ease-in-out infinite alternate`,
              animationDelay: `${sym.delay}s`,
              fontSize: `${sym.size}px`
            }}
            className="pointer-events-none select-none transition-all duration-300"
          >
            <div className={`${sym.color} p-1 ${rotationClass}`}>
              <IconComponent style={{ width: sym.size, height: sym.size }} />
            </div>
          </div>
        );
      })}

      {/* 3. SHINY FLOATING GLOW BALLS */}
      <div className="absolute left-[8%] top-[12%] w-60 h-60 rounded-full bg-emerald-500/[0.02] blur-3xl" />
      <div className="absolute right-[12%] bottom-[20%] w-72 h-72 rounded-full bg-teal-500/[0.02] blur-3xl" />
      <div className="absolute left-[35%] top-[55%] w-80 h-80 rounded-full bg-orange-500/[0.015] blur-3xl animate-pulse-slow" />

      {/* 4. CLICK BLAST EMITTED PARTICLES */}
      {particles.map(p => (
        <span
          key={p.id}
          style={{
            position: 'absolute',
            left: p.x,
            top: p.y,
            opacity: p.alpha,
            transform: `translate(-50%, -50%) scale(${0.7 + p.alpha * 0.6})`,
            fontSize: '18px',
            textShadow: '0 2px 4px rgba(0,0,0,0.15)'
          }}
          className="pointer-events-none select-none text-center font-bold"
        >
          {p.text}
        </span>
      ))}

      {/* HELP INLINE LABEL */}
      <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 bg-slate-900/[0.06] text-slate-500 px-3 py-1 rounded-full text-[9px] font-semibold uppercase tracking-wider backdrop-blur-xs flex items-center gap-1">
        <Sparkles className="w-3 h-3 text-emerald-500 animate-spin" />
        Dica: Clique no fundo para explodir símbolos e emojis mobilizadores!
      </div>

    </div>
  );
}
