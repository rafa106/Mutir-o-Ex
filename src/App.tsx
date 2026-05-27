/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Check, 
  MapPin, 
  HeartHandshake, 
  ChevronRight, 
  Sparkles, 
  Plus, 
  ExternalLink, 
  X, 
  AlertCircle 
} from 'lucide-react';

import { Region, City, Mutirao } from './types';
import { initialRegions, initialCities, initialMutiroes } from './initialData';

// Component imports
import Header from './components/Header';
import CityExplorer from './components/CityExplorer';
import AddCityRegionForm from './components/AddCityRegionForm';
import StatsDashboard from './components/StatsDashboard';
import AboutProject from './components/AboutProject';
import SnookerTable from './components/SnookerTable';
import QuickRoutesHub from './components/QuickRoutesHub';
import FloatingSymbolsBg from './components/FloatingSymbolsBg';
import AuraSymbolsPanel from './components/AuraSymbolsPanel';

export default function App() {
  // Navigation tab state
  const [currentTab, setTab] = useState<'explore' | 'add' | 'map' | 'about'>('explore');
  
  // Data States
  const [regions, setRegions] = useState<Region[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [mutiroes, setMutiroes] = useState<Mutirao[]>([]);
  
  // Interaction states
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize data on mount (with LocalStorage support so additions persist)
  useEffect(() => {
    const storedRegions = localStorage.getItem('ex_regions');
    const storedCities = localStorage.getItem('ex_cities');
    const storedMutiroes = localStorage.getItem('ex_mutiroes');

    if (storedRegions && storedCities && storedMutiroes) {
      setRegions(JSON.parse(storedRegions));
      setCities(JSON.parse(storedCities));
      setMutiroes(JSON.parse(storedMutiroes));
    } else {
      // Seed initial data
      setRegions(initialRegions);
      setCities(initialCities);
      setMutiroes(initialMutiroes);
      
      localStorage.setItem('ex_regions', JSON.stringify(initialRegions));
      localStorage.setItem('ex_cities', JSON.stringify(initialCities));
      localStorage.setItem('ex_mutiroes', JSON.stringify(initialMutiroes));
    }
  }, []);

  // Show dynamic self-dismissing notification
  const triggerNotification = (message: string) => {
    setToastMessage(message);
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 5000);
    return () => clearTimeout(timer);
  };

  // Add City callback
  const handleAddCity = (cityData: Omit<City, 'id'>): string => {
    const generatedId = cityData.name.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // removes Portuguese accents
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const newCity: City = {
      ...cityData,
      id: `${generatedId}-${Date.now().toString().slice(-4)}`
    };

    const updatedCities = [newCity, ...cities];
    setCities(updatedCities);
    localStorage.setItem('ex_cities', JSON.stringify(updatedCities));
    
    return newCity.id;
  };

  // Add Mutirao callback
  const handleAddMutirao = (mutiraoData: Omit<Mutirao, 'id'>) => {
    const newMutirao: Mutirao = {
      ...mutiraoData,
      id: `m-${Date.now()}`
    };

    const updatedMutiroes = [newMutirao, ...mutiroes];
    setMutiroes(updatedMutiroes);
    localStorage.setItem('ex_mutiroes', JSON.stringify(updatedMutiroes));
  };

  // Toggle user registering to attend a mutirao
  const handleToggleParticipate = (mutiraoId: string) => {
    const updated = mutiroes.map(m => {
      if (m.id === mutiraoId) {
        const currentlyRegistered = !!m.isRegistered;
        return {
          ...m,
          isRegistered: !currentlyRegistered,
          participantsCount: currentlyRegistered ? m.participantsCount - 1 : m.participantsCount + 1
        };
      }
      return m;
    });

    // Check what happened to issue alert
    const target = updated.find(m => m.id === mutiraoId);
    if (target) {
      if (target.isRegistered) {
        triggerNotification(`Sua inscrição no mutirão "${target.title}" foi confirmada com sucesso!`);
      } else {
        triggerNotification(`Você cancelou sua inscrição para "${target.title}".`);
      }
    }

    setMutiroes(updated);
    localStorage.setItem('ex_mutiroes', JSON.stringify(updated));
  };

  // Compute total active volunteers for global header stats counter
  const totalVolunteersCount = mutiroes.reduce((acc, m) => acc + m.participantsCount, 0);

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans antialiased text-slate-800">
      
      {/* EX.TV.BR TOP STREAMER ANNOUNCEMENT */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 text-white text-[11px] sm:text-xs py-2 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1.5 font-mono">
          <span className="flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            CONECTANDO O LEITOR DO PORTAL EX AO ENGAGEMENT VOLUNTÁRIO COMUNITÁRIO
          </span>
          <div className="flex items-center gap-3">
            <span className="opacity-75 hidden md:inline">Quer documentar seu próprio mutirão local?</span>
            <a 
              href="https://www.ex.tv.br/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="bg-white/10 hover:bg-white/20 px-2.5 py-0.5 rounded-sm font-semibold transition flex items-center gap-1"
              id="topbar-portal-link"
            >
              Ir para ex.tv.br <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar & Header Panel */}
      <Header 
        currentTab={currentTab} 
        setTab={setTab} 
        activeCount={totalVolunteersCount} 
      />

      {/* Animated notification toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 bg-slate-900 text-white text-xs px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 pointer-events-auto border border-white/10 max-w-md"
            id="toast-notification"
          >
            <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white flex-shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <p className="font-medium mr-2">{toastMessage}</p>
            <button 
              onClick={() => setToastMessage(null)}
              className="text-slate-400 hover:text-white transition"
              id="close-toast-btn"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Component Content Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
          >
            {currentTab === 'explore' && (
              <div id="ex-explore-tab-container" className="relative space-y-10 min-h-screen">
                
                {/* FLOATING SYMBOLS BACKDROP SYSTEM */}
                <div className="absolute inset-x-0 -top-8 -bottom-16 pointer-events-none overflow-hidden z-0">
                  <FloatingSymbolsBg />
                </div>

                {/* SECURED Z-INDEX WEB SURFACE */}
                <div className="relative z-10 space-y-10">
                  
                  {/* CORE SYMBOLS INTERACTIVE DECK CARD */}
                  <AuraSymbolsPanel onSuccessNotification={triggerNotification} />

                  {/* HOMEPAGE HIGHLIGHTS: CONNECTING TRANSPORT MOBILITY & COMMUNITY PLAY */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    
                    {/* MOBILITY PANEL (ROUTES HUB) */}
                    <div className="lg:col-span-5">
                      <QuickRoutesHub
                        mutiroes={mutiroes}
                        cities={cities}
                        onSuccessNotification={triggerNotification}
                      />
                    </div>

                    {/* HIGHLY EYE-CATCHING SNOOKER LOUNGE MINIGAME */}
                    <div className="lg:col-span-7">
                      <SnookerTable />
                    </div>

                  </div>

                  <div className="border-t border-slate-200/60 pt-8" id="ex-main-city-explorer-section">
                    <div className="mb-4">
                      <h3 className="font-display font-bold text-slate-800 text-lg leading-tight">
                        Diretório Geral de Regiões Ecológicas
                      </h3>
                      <p className="text-xs text-slate-500">Selecione qualquer área continental para detalhar mutirões, agendas e pontos GPS adicionais</p>
                    </div>
                    <CityExplorer
                      regions={regions}
                      cities={cities}
                      mutiroes={mutiroes}
                      onToggleParticipate={handleToggleParticipate}
                      onQuickAddMutirao={(data) => {
                        handleAddMutirao(data);
                        triggerNotification(`Ação comunitária "${data.title}" adicionada com sucesso!`);
                      }}
                      onSuccessNotification={triggerNotification}
                    />
                  </div>

                </div>

              </div>
            )}

            {currentTab === 'add' && (
              <AddCityRegionForm
                regions={regions}
                onAddCity={handleAddCity}
                onAddMutirao={handleAddMutirao}
                onSuccessNotification={(msg) => {
                  triggerNotification(msg);
                  setTab('explore'); // automatically send back to view progress
                }}
              />
            )}

            {currentTab === 'map' && (
              <StatsDashboard
                regions={regions}
                cities={cities}
                mutiroes={mutiroes}
              />
            )}

            {currentTab === 'about' && (
              <AboutProject />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Professional Localized Footer */}
      <footer className="bg-slate-900 text-white mt-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8">
          
          <div className="flex flex-col md:flex-row justify-between items-start gap-8">
            <div className="space-y-4 max-w-sm">
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-white text-xl border-b-2 border-emerald-500">EX</span>
                <span className="font-display font-medium text-lg">Mutirão Mobilizador Global</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Plataforma descentralizada de ações locais de enorme impacto ecológico e social. Um conector autônomo e de código aberto promovido pela voz dos ativistas ao redor de todo o mundo.
              </p>
            </div>

            {/* Quick Links Map */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div className="space-y-2.5">
                <h5 className="text-xs font-mono font-bold text-slate-400 tracking-wider uppercase">Plataforma</h5>
                <ul className="text-xs space-y-1.5 text-slate-300">
                  <li>
                    <button onClick={() => setTab('explore')} className="hover:text-emerald-400 hover:underline transition">
                      Explorar Regiões
                    </button>
                  </li>
                  <li>
                    <button onClick={() => setTab('add')} className="hover:text-emerald-400 hover:underline transition">
                      Adicionar Cidade
                    </button>
                  </li>
                  <li>
                    <button onClick={() => setTab('map')} className="hover:text-emerald-400 hover:underline transition">
                      Visualizar Impacto
                    </button>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <h5 className="text-xs font-mono font-bold text-slate-400 tracking-wider uppercase">Canais Parceiros</h5>
                <ul className="text-xs space-y-1.5 text-slate-300">
                  <li>
                    <a href="https://www.ex.tv.br/" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 hover:underline inline-flex items-center gap-1">
                      Portal EX.TV.BR <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </li>
                  <li>
                    <span className="text-[10px] text-slate-500">Mídias Alternativas</span>
                  </li>
                  <li>
                    <span className="text-[10px] text-slate-500">Coletivo Eco Social</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400 text-center">
            <p>© 2026 EX Mutirão Global & Leitores do Portal ex.tv.br. Uso livre sob licença Creative Commons.</p>
            <p className="font-mono text-[10px]">Desenvolvido com foco no impacto real offline-first</p>
          </div>

        </div>
      </footer>

    </div>
  );
}
