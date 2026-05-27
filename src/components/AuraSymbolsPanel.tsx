import React, { useState } from 'react';
import { 
  Sparkles, Leaf, ShieldAlert, Award, Compass, Globe, 
  Dribbble, Flame, Zap, Megaphone, Flag, Users, HelpCircle
} from 'lucide-react';

interface SymbolDescriptor {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  sub: string;
  desc: string;
  tag: string;
  color: string;
  glow: string;
}

interface AuraSymbolsPanelProps {
  onSuccessNotification: (msg: string) => void;
}

export default function AuraSymbolsPanel({ onSuccessNotification }: AuraSymbolsPanelProps) {
  const [activeDescIdx, setActiveDescIdx] = useState<number | null>(null);

  const list: SymbolDescriptor[] = [
    {
      icon: Leaf,
      label: 'Eco-Guarda 🌿',
      sub: 'Defensor Ecológico',
      desc: 'Selo conferido aos voluntários que completaram ou se inscreveram em ações de reflorestamento, compostagem orgânica urbana ou limpeza de rios coletiva.',
      tag: 'PRESENÇA VERDE',
      color: 'bg-emerald-500 text-slate-950',
      glow: 'shadow-emerald-500/25 border-emerald-400'
    },
    {
      icon: Dribbble,
      label: 'Fera da Sinuca 🎱',
      sub: 'Convivência Comunitária',
      desc: 'Reconhece os atletas das mesas de sinuca EX que promovem encontros descontraídos no salão integrado e estimulam diálogos ecológicos no intervalo.',
      tag: 'BOLA 8 ATIVA',
      color: 'bg-teal-500 text-slate-950',
      glow: 'shadow-teal-500/25 border-teal-400'
    },
    {
      icon: Compass,
      label: 'GPS GPX GP3 📍',
      sub: 'Mobilidade Zero Emissão',
      desc: 'Selo oficial de rastreamento voltado aos entusiastas da locomoção limpa a pé, bicicleta ou transporte público integrado aos pontos ecológicos.',
      tag: 'GPS OFF-ROAD',
      color: 'bg-sky-500 text-slate-950',
      glow: 'shadow-sky-500/25 border-sky-400'
    },
    {
      icon: Megaphone,
      label: 'Voz ex.tv.br 📣',
      sub: 'Divulgador do Portal',
      desc: 'Certificação para ativistas que compartilham ações nas redes e convocam leitores do portal oficial EX TV BR para engajar nas campanhas.',
      tag: 'PORTAL PARCEIRO',
      color: 'bg-orange-500 text-slate-950',
      glow: 'shadow-orange-500/25 border-orange-400'
    },
    {
      icon: Flame,
      label: 'Calor Ativista 🔥',
      sub: 'Fogo da Mobilização',
      desc: 'Concedido a mutirões e regiões com mais de 30 inscritos ativos simultâneos, gerando reações em cadeia e calor comunitário.',
      tag: 'ALTA ATIVIDADE',
      color: 'bg-red-500 text-slate-950',
      glow: 'shadow-red-500/25 border-red-400'
    },
    {
      icon: Zap,
      label: 'Eco-Voluntário ⚡',
      sub: 'Incentivo de Energia',
      desc: 'Indica energia imediata em intervenções de emergência como frentes de assistência, coleta de alimentos e distribuição de sopas.',
      tag: 'FORÇA DE AÇÃO',
      color: 'bg-amber-400 text-slate-950',
      glow: 'shadow-amber-400/25 border-amber-300'
    },
    {
      icon: Award,
      label: 'Estrela CC3 ⭐',
      sub: 'Líder de Mutirão',
      desc: 'Atribuído aos coordenadores independentes que constroem de forma transparente novos mutirões e cidades em nosso mapa global.',
      tag: 'COORDENADOR',
      color: 'bg-indigo-500 text-white',
      glow: 'shadow-indigo-500/25 border-indigo-400'
    }
  ];

  const handleSymbolClick = (idx: number, item: SymbolDescriptor) => {
    setActiveDescIdx(activeDescIdx === idx ? null : idx);
    onSuccessNotification(`Símbolo selecionado: ${item.label}. Veja a descrição abaixo!`);
    
    // Play sweet synth tone
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440 + idx * 80, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      }
    } catch(e) {}
  };

  return (
    <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-xl overflow-hidden relative" id="ex-aura-symbols-deck">
      
      {/* GLOW OVERLAYS */}
      <div className="absolute right-0 top-0 w-36 h-36 bg-emerald-500/10 rounded-full blur-3xl opacity-50" />
      <div className="absolute left-0 bottom-0 w-36 h-36 bg-orange-500/10 rounded-full blur-3xl opacity-30" />

      {/* HEADER LABEL */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-5 relative z-10">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-400 font-bold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            Painel Oficial de Símbolos do Ativismo EX
          </span>
          <h4 className="font-display font-extrabold text-lg text-white tracking-tight mt-0.5">
            Coleção Dinâmica de Crachás e Distintivos Coletivos
          </h4>
          <p className="text-xs text-slate-400">Clique para inspecionar, ouvir o sintetizador e descobrir o significado de cada símbolo.</p>
        </div>
        <span className="text-[9px] font-mono uppercase bg-slate-800 border border-slate-700 font-bold text-slate-300 px-2 py-0.5 rounded-sm">
          7 Símbolos Ativos
        </span>
      </div>

      {/* SCROLLABLE BADGE GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 relative z-10">
        {list.map((item, idx) => {
          const Icon = item.icon;
          const isActive = activeDescIdx === idx;

          return (
            <button
              key={idx}
              id={`symbol-badge-${idx}`}
              onClick={() => handleSymbolClick(idx, item)}
              className={`p-3.5 rounded-xl border flex flex-col items-center text-center justify-between transition-all duration-300 transform active:scale-95 ${
                isActive 
                  ? 'bg-slate-950 border-emerald-500 shadow-lg scale-105 ring-2 ring-emerald-500/20' 
                  : 'bg-slate-950/65 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60 shadow-xs'
              }`}
            >
              
              {/* Icon Orb */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md ${item.color} ${isActive ? 'animate-bounce' : ''}`}>
                <Icon className="w-5 h-5 font-black" />
              </div>

              {/* Text labels */}
              <div className="mt-3 space-y-0.5">
                <span className="block text-[11px] font-bold text-slate-200 line-clamp-1">{item.label}</span>
                <span className="block text-[8px] font-mono font-medium text-slate-500 uppercase tracking-tight">{item.sub}</span>
              </div>

              {/* Tiny Status indicator dot */}
              <div className="mt-2.5 flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
                <span className="text-[7px] font-mono text-slate-400">{item.tag}</span>
              </div>

            </button>
          );
        })}
      </div>

      {/* DYNAMIC ACCORDION FACT DRAWER */}
      {activeDescIdx !== null && (
        <div className="mt-5 p-4 bg-slate-950/80 border border-slate-800 rounded-xl relative z-10 animate-fade-in flex gap-3 items-start">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 flex-shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">
              REQUISITO DE HOMOLOGAÇÃO: {list[activeDescIdx].tag}
            </span>
            <h5 className="font-display font-bold text-xs text-slate-100 flex items-center gap-2">
              {list[activeDescIdx].label} 
              <span className="text-[9px] font-mono text-slate-500 font-normal">({list[activeDescIdx].sub})</span>
            </h5>
            <p className="text-[11px] text-slate-400 leading-relaxed max-w-4xl">
              {list[activeDescIdx].desc} Autores parceiros do <strong>ex.tv.br</strong> garantem a entrega física destes distintivos em convenções ecológicas regionais presenciais autogeridas.
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
