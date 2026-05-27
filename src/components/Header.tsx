import React from 'react';
import { Globe, PlusCircle, Map, Info, ExternalLink, Flame } from 'lucide-react';

interface HeaderProps {
  currentTab: 'explore' | 'add' | 'map' | 'about';
  setTab: (tab: 'explore' | 'add' | 'map' | 'about') => void;
  activeCount: number;
}

export default function Header({ currentTab, setTab, activeCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-md shadow-emerald-100 animate-pulse-slow">
              <span className="font-display font-bold text-white text-xl">EX</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-xl text-slate-900 tracking-tight">EX Mutirão</h1>
                <span className="bg-emerald-550/10 text-emerald-600 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Global
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                Conectado ao portal 
                <a 
                  href="https://www.ex.tv.br/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="font-semibold text-emerald-600 hover:underline inline-flex items-center gap-0.5"
                  id="link-portal-ex"
                >
                  ex.tv.br <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              id="nav-btn-explore"
              onClick={() => setTab('explore')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'explore'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Globe className="w-4 h-4" />
              Explorar Regiões
            </button>
            
            <button
              id="nav-btn-add"
              onClick={() => setTab('add')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'add'
                  ? 'bg-emerald-50 text-emerald-700 font-semibold border-b-2 border-emerald-500 rounded-b-none'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              Adicionar Cidade / Ação
            </button>

            <button
              id="nav-btn-map"
              onClick={() => setTab('map')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'map'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Map className="w-4 h-4" />
              Estatísticas & Impacto
            </button>

            <button
              id="nav-btn-about"
              onClick={() => setTab('about')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'about'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Info className="w-4 h-4" />
              Sobre o Projeto
            </button>
          </nav>

          {/* Quick Info Meter / Mobilization Badge */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-[10px] text-slate-400 font-mono">MOBILIZAÇÕES EX</span>
              <span className="text-sm font-display font-medium text-slate-800">
                {activeCount} Voluntários Ativos
              </span>
            </div>
            <div className="h-10 w-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 shadow-xs border border-orange-100">
              <Flame className="w-5 h-5 animate-bounce" />
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Nav Header Bottom Streamer */}
      <div className="md:hidden flex justify-around items-center border-t border-slate-100 py-2.5 bg-slate-50/50">
        <button
          id="mobile-nav-btn-explore"
          onClick={() => setTab('explore')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-medium ${
            currentTab === 'explore' ? 'text-emerald-600' : 'text-slate-500'
          }`}
        >
          <Globe className="w-5 h-5" />
          <span>Explorar</span>
        </button>
        <button
          id="mobile-nav-btn-add"
          onClick={() => setTab('add')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-medium ${
            currentTab === 'add' ? 'text-emerald-600 font-semibold' : 'text-slate-500'
          }`}
        >
          <PlusCircle className="w-5 h-5" />
          <span>Nova Cidade/Ação</span>
        </button>
        <button
          id="mobile-nav-btn-map"
          onClick={() => setTab('map')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-medium ${
            currentTab === 'map' ? 'text-emerald-600' : 'text-slate-500'
          }`}
        >
          <Map className="w-5 h-5" />
          <span>Métricas</span>
        </button>
        <button
          id="mobile-nav-btn-about"
          onClick={() => setTab('about')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-medium ${
            currentTab === 'about' ? 'text-emerald-600' : 'text-slate-500'
          }`}
        >
          <Info className="w-5 h-5" />
          <span>Sobre</span>
        </button>
      </div>
    </header>
  );
}
