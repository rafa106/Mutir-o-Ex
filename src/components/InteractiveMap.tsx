import React, { useState, useEffect } from 'react';
import { 
  Map, Navigation, Compass, ZoomIn, ZoomOut, Search, 
  MapPin, Route, Eye, HeartHandshake, ExternalLink, 
  ChevronRight, Sparkles, Building2, Layers
} from 'lucide-react';
import { City, Mutirao } from '../types';

interface InteractiveMapProps {
  city: City;
  mutiroes: Mutirao[];
  onToggleParticipate: (mutiraoId: string) => void;
  onSuccessNotification: (message: string) => void;
}

type MapStyle = 'roadmap' | 'satellite' | 'ecology';

export default function InteractiveMap({
  city,
  mutiroes,
  onToggleParticipate,
  onSuccessNotification
}: InteractiveMapProps) {
  // Map viewport states
  const [zoom, setZoom] = useState<number>(14);
  const [styleMode, setStyleMode] = useState<MapStyle>('roadmap');
  const [selectedMutiraoId, setSelectedMutiraoId] = useState<string | null>(
    mutiroes[0]?.id || null
  );
  const [mapSearchQuery, setMapSearchQuery] = useState('');
  
  // Directions & route calculator state
  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);
  const [travelMode, setTravelMode] = useState<'walking' | 'driving'>('walking');

  // Sync selection if mutiroes change
  useEffect(() => {
    if (mutiroes.length > 0 && !selectedMutiraoId) {
      setSelectedMutiraoId(mutiroes[0].id);
    }
  }, [mutiroes, selectedMutiraoId]);

  const activeMutirao = mutiroes.find(m => m.id === selectedMutiraoId);

  // Filter local mutiroes inside map search
  const filteredMapMutiroes = mutiroes.filter(m => 
    m.title.toLowerCase().includes(mapSearchQuery.toLowerCase()) ||
    m.locationName.toLowerCase().includes(mapSearchQuery.toLowerCase())
  );

  // Generate Google Maps External Navigation Link
  const getGoogleMapsDirectionsUrl = (m: Mutirao) => {
    // Falls back to direct search query if coordinates are default
    const coords = m.coordinates ? `${m.coordinates.lat},${m.coordinates.lng}` : '';
    const query = encodeURIComponent(`${m.title}, ${m.locationName}, ${city.name}, ${city.country}`);
    return coords 
      ? `https://www.google.com/maps/dir/?api=1&destination=${coords}`
      : `https://www.google.com/maps/search/?api=1&query=${query}`;
  };

  // Setup Mock Directions Steps
  const getMockDirections = (m: Mutirao, mode: 'walking' | 'driving') => {
    const isW = mode === 'walking';
    return [
      { text: `Ponto de Partida: Terminal ou Estação Central de ${city.name}`, dist: '0m' },
      { text: isW ? `Caminhe em direção à avenida ecológica principal por 400m` : `Siga na direção norte pela via de acesso rápido por 1.8km`, dist: isW ? '4 min' : '3 min' },
      { text: `Vire à direita na altura de ${m.locationName.split(',')[0]}`, dist: '150m' },
      { text: `Ponto de encontro EX coletivo estabelecido: ${m.locationName}`, dist: 'Chegou!' }
    ];
  };

  return (
    <div className="bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 shadow-xl overflow-hidden mt-6" id="ex-google-maps">
      
      {/* MAP HEADER UTILITIES */}
      <div className="bg-slate-950 px-4 py-3 sm:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800">
        
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <Map className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-display font-semibold flex items-center gap-1.5">
              Localizador EX Maps <span className="text-[9px] bg-emerald-500 text-slate-950 font-mono font-bold px-1 rounded-sm">LIVE</span>
            </h4>
            <p className="text-[11px] text-slate-400">Ponto de encontro exato do mutirão em {city.name}</p>
          </div>
        </div>

        {/* Search input overlay */}
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar pontos no mapa..."
            value={mapSearchQuery}
            onChange={(e) => setMapSearchQuery(e.target.value)}
            className="w-full sm:w-60 bg-slate-900 border border-slate-800 rounded-lg py-1.5 pl-8 pr-3 text-xs focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-slate-200"
          />
        </div>

      </div>

      {/* THREE PANELS LAYOUT : (Sidebar, Map Viewport, Details Overlay) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 h-[500px]">
        
        {/* SIDEBAR: PIN SELECTION & NAVIGATION DIRECTIONS */}
        <div className="lg:col-span-4 bg-slate-950 border-r border-slate-800 flex flex-col h-full overflow-hidden">
          
          <div className="p-3 bg-slate-900/50 border-b border-slate-850 flex justify-between items-center">
            <span className="text-[10px] font-mono tracking-wider font-bold text-slate-400 uppercase">
              Pontos Registrados ({filteredMapMutiroes.length})
            </span>
            <span className="text-[10px] font-mono font-medium text-emerald-400">GPS Ativo</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-850 dark-scrollbar" id="map-pin-sidebar">
            {filteredMapMutiroes.map((m) => {
              const isSelected = m.id === selectedMutiraoId;
              const hasRoute = activeRouteId === m.id;

              return (
                <div 
                  key={m.id}
                  onClick={() => {
                    setSelectedMutiraoId(m.id);
                    setActiveRouteId(null); // Reset route unless explicitly requested
                  }}
                  className={`p-3.5 text-left cursor-pointer transition flex items-start gap-2.5 ${
                    isSelected 
                      ? 'bg-emerald-950/20 border-l-4 border-emerald-500' 
                      : 'hover:bg-slate-900/50'
                  }`}
                >
                  <MapPin className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                    isSelected ? 'text-emerald-400' : 'text-slate-500'
                  }`} />
                  <div className="space-y-1">
                    <h5 className="font-semibold text-xs text-slate-200 leading-tight line-clamp-1">{m.title}</h5>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{m.locationName}</p>
                    
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[9px] font-mono font-semibold px-1 rounded-sm bg-slate-800 text-slate-300 uppercase">
                        {m.category}
                      </span>
                      {m.coordinates && (
                        <span className="text-[9px] text-slate-500 font-mono">
                          {m.coordinates.lat.toFixed(4)}, {m.coordinates.lng.toFixed(4)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredMapMutiroes.length === 0 && (
              <p className="text-xs text-slate-500 text-center p-8 leading-relaxed">
                Nenhum ponto de encontro corresponde à sua pesquisa.
              </p>
            )}
          </div>

          {/* DYNAMIC DIRECTIONS ACCORDION PANEL */}
          {activeMutirao && (
            <div className="bg-slate-900 p-4 border-t border-slate-800 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Como chegar ao local</span>
                <div className="flex gap-1.5">
                  <button 
                    onClick={() => setTravelMode('walking')}
                    className={`px-2 py-0.5 rounded-sm text-[9px] font-medium transition ${
                      travelMode === 'walking' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    A Pé
                  </button>
                  <button 
                    onClick={() => setTravelMode('driving')}
                    className={`px-2 py-0.5 rounded-sm text-[9px] font-medium transition ${
                      travelMode === 'driving' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Carro/Bus
                  </button>
                </div>
              </div>

              {activeRouteId === selectedMutiraoId ? (
                <div className="space-y-2 max-h-36 overflow-y-auto text-[11px] text-slate-350 pr-1 dark-scrollbar">
                  {getMockDirections(activeMutirao, travelMode).map((step, idx) => (
                    <div key={idx} className="flex gap-2 items-start">
                      <span className="text-[10px] font-mono font-bold text-emerald-400 mt-0.5">0{idx+1}</span>
                      <div className="flex-1 border-b border-slate-850 pb-1 flex justify-between gap-1.5">
                        <span>{step.text}</span>
                        <span className="text-[10px] font-mono text-slate-500 flex-shrink-0">{step.dist}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <button
                  onClick={() => {
                    setActiveRouteId(selectedMutiraoId);
                    onSuccessNotification(`Trajeto para "${activeMutirao.title}" traçado com sucesso!`);
                  }}
                  className="w-full py-1.5 rounded-md bg-slate-850 hover:bg-slate-800 text-xs text-slate-350 hover:text-white font-medium transition flex items-center justify-center gap-1.5 border border-slate-800"
                >
                  <Route className="w-3.5 h-3.5 text-emerald-400" />
                  Simular Rota de Acesso
                </button>
              )}
            </div>
          )}

        </div>

        {/* MAP VIEWPORT: BEAUTIFUL RADAR VECTOR WITH GRAPHIC COORDINATE PLANES */}
        <div className="lg:col-span-8 bg-slate-900 relative h-full flex items-center justify-center overflow-hidden flex-1">
          
          {/* MAP CANVAS GRID SYSTEM BACKGROUND */}
          <div className="absolute inset-0 bg-slate-900 select-none pointer-events-none transition-all duration-500">
            {styleMode === 'roadmap' && (
              <>
                {/* Simulated Street Roadmap Vector Styling */}
                <div className="absolute inset-0 opacity-15" style={{
                  backgroundImage: `radial-gradient(ellipse at center, transparent 0%, #030712 100%),
                                    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                                    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                                    linear-gradient(rgba(255, 255, 255, 0.03) 8px, transparent 8px),
                                    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 8px, transparent 8px)`,
                  backgroundSize: '100% 100%, 80px 80px, 80px 80px, 10px 10px, 10px 10px'
                }} />
                {/* Diagonal Highways */}
                <div className="absolute left-0 right-0 top-1/3 h-[2px] bg-slate-800 opacity-20 transform -rotate-12" />
                <div className="absolute left-1/4 right-0 bottom-1/4 h-[1px] bg-slate-800 opacity-20 transform rotate-45" />
                <div className="absolute bottom-0 top-0 left-1/2 w-[3px] bg-slate-800 opacity-25" />
                {/* Water body river mockup */}
                <div className="absolute left-[-20%] right-[-20%] bottom-8 h-12 bg-teal-900/10 border-y border-teal-950/20 transform -rotate-6 blur-[1px]" />
              </>
            )}

            {styleMode === 'satellite' && (
              <>
                {/* Simulated Topographic dark satellite terrain contour line pattern */}
                <div className="absolute inset-0 opacity-15" style={{
                  backgroundImage: `radial-gradient(circle at 70% 30%, rgba(16, 185, 129, 0.2) 0%, transparent 60%),
                                    repeating-radial-gradient(circle at 10% 80%, transparent, transparent 15px, rgba(255, 255, 255, 0.04) 15px, rgba(255, 255, 255, 0.04) 16px)`,
                  backgroundSize: '100% 100%, 100% 100%'
                }} />
                <div className="absolute right-10 top-10 w-24 h-24 rounded-full border border-slate-800 opacity-20" />
                <div className="absolute right-14 top-14 w-16 h-16 rounded-full border border-slate-800 opacity-15" />
                <div className="absolute left-20 bottom-16 w-32 h-20 rounded-full bg-emerald-950/20 blur-xl opacity-40" />
              </>
            )}

            {styleMode === 'ecology' && (
              <>
                {/* Green Ecological Zone indicator heatmap style */}
                <div className="absolute inset-0 opacity-25" style={{
                  backgroundImage: `linear-gradient(rgba(16, 185, 129, 0.03) 1px, transparent 1px),
                                    linear-gradient(90deg, rgba(16, 185, 129, 0.03) 1px, transparent 1px)`,
                  backgroundSize: '30px 30px'
                }} />
                <div className="absolute left-1/4 top-1/4 w-40 h-40 rounded-full bg-emerald-500/10 blur-3xl opacity-30 animate-pulse-slow" />
                <div className="absolute right-1/4 bottom-1/4 w-36 h-36 rounded-full bg-teal-500/10 blur-3xl opacity-30" />
              </>
            )}
          </div>

          {/* SIMULATED ROUTE PATH LINE FOR "DIRECTIONS TRAJECTORY" */}
          {activeRouteId && activeMutirao && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-75">
              {/* Dynamic route path connecting a theoretical base position to selected pin */}
              <defs>
                <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#14b8a6" />
                </linearGradient>
              </defs>
              <path 
                d="M 50,450 C 150,380 220,410 320,320 S 410,180 520,220" 
                fill="none" 
                stroke="url(#routeGrad)" 
                strokeWidth="4" 
                strokeDasharray="8,6"
                className="animate-[dash_10s_linear_infinite]"
              />
            </svg>
          )}

          {/* VECTOR CITY CONDUIT COMPASS EMBELLISHMENTS */}
          <div className="absolute bottom-4 left-4 z-20 bg-slate-950/80 backdrop-blur-md border border-slate-800 px-2.5 py-1.5 rounded-lg flex items-center gap-1 text-[10px] uppercase font-mono text-slate-400">
            <Compass className="w-3.5 h-3.5 text-slate-500 animate-[spin_10s_linear_infinite]" />
            <span>EX GPS Grid Standard CC3</span>
          </div>

          {/* DYNAMIC MAP PINPOINT COMPONENT RENDER */}
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <div className="relative w-full h-full flex items-center justify-center" id="pins-interaction-canvas">
              
              {/* Central Anchor representation of the City Center */}
              <div className="absolute w-3.5 h-3.5 rounded-full bg-slate-500 border border-slate-900 box-content outline outline-slate-500/20 shadow-lg flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-white block" />
              </div>

              {/* Dynamic scattered pins positioning (simulated offset for each action) */}
              {filteredMapMutiroes.map((m, idx) => {
                const isSelected = m.id === selectedMutiraoId;
                
                // Scatter coordinate pins around the center base visually
                const offsets = [
                  { top: '35%', left: '42%' },
                  { top: '55%', left: '48%' },
                  { top: '25%', left: '60%' },
                  { top: '65%', left: '32%' },
                  { top: '45%', left: '68%' },
                  { top: '28%', left: '28%' },
                ];
                const pos = offsets[idx % offsets.length];

                return (
                  <button
                    key={m.id}
                    id={`map-pin-${m.id}`}
                    onClick={() => {
                      setSelectedMutiraoId(m.id);
                      setActiveRouteId(null);
                    }}
                    style={{ top: pos.top, left: pos.left }}
                    className="absolute z-20 group transform -translate-x-1/2 -translate-y-1/2 transition duration-300"
                  >
                    {/* Ring Pulse for Selected */}
                    {isSelected && (
                      <span className="absolute -inset-2.5 rounded-full bg-emerald-500/20 animate-ping duration-1000 select-none" />
                    )}

                    {/* Pin element */}
                    <div className={`p-1.5 rounded-full border shadow-xl transition-all ${
                      isSelected 
                        ? 'bg-emerald-500 text-slate-950 scale-125 border-white ring-4 ring-emerald-500/10' 
                        : 'bg-slate-950 hover:bg-slate-900 text-emerald-400 border-slate-800 hover:scale-110'
                    }`}>
                      <MapPin className="w-4 h-4" />
                    </div>

                    {/* Miniature Hover tooltip label */}
                    <span className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-slate-950/95 border border-slate-800 text-[10px] text-white px-2 py-0.5 rounded-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition shadow-md z-30 font-medium">
                      {m.title.slice(0, 15)}...
                    </span>
                  </button>
                );
              })}

            </div>
          </div>

          {/* TOP RIGHT VIEW CONTROLS (ZOOM & STYLE TYPE SELECTORS) */}
          <div className="absolute right-4 top-4 z-20 flex flex-col gap-2">
            
            {/* Zoom Widget */}
            <div className="flex flex-col rounded-lg bg-slate-950/90 backdrop-blur-md border border-slate-800 overflow-hidden shadow-lg">
              <button 
                onClick={() => setZoom(prev => Math.min(prev + 1, 18))}
                className="p-1.5 hover:bg-slate-900 text-slate-400 hover:text-white transition"
                title="Aumentar Zoom"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <div className="h-[1px] bg-slate-800" />
              <button 
                onClick={() => setZoom(prev => Math.max(prev - 1, 10))}
                className="p-1.5 hover:bg-slate-900 text-slate-400 hover:text-white transition"
                title="Diminuir Zoom"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
            </div>

            {/* Map Style Widget */}
            <div className="flex flex-col rounded-lg bg-slate-950/90 backdrop-blur-md border border-slate-800 overflow-hidden shadow-lg">
              <button 
                onClick={() => setStyleMode('roadmap')}
                className={`p-1.5 transition text-[10px] font-mono ${
                  styleMode === 'roadmap' ? 'bg-emerald-600/20 text-emerald-400 font-bold' : 'text-slate-450 hover:bg-slate-900'
                }`}
                title="Mapa de Ruas"
              >
                Ver Ruas
              </button>
              <button 
                onClick={() => setStyleMode('satellite')}
                className={`p-1.5 transition text-[10px] font-mono border-t border-slate-800 ${
                  styleMode === 'satellite' ? 'bg-emerald-600/20 text-emerald-400 font-bold' : 'text-slate-450 hover:bg-slate-900'
                }`}
                title="Visão Contorno Satélite"
              >
                Satélite
              </button>
              <button 
                onClick={() => setStyleMode('ecology')}
                className={`p-1.5 transition text-[10px] font-mono border-t border-slate-800 ${
                  styleMode === 'ecology' ? 'bg-emerald-600/20 text-emerald-400 font-bold' : 'text-slate-450 hover:bg-slate-900'
                }`}
                title="Área com mais vegetação"
              >
                Ecológico
              </button>
            </div>

          </div>

          {/* LOWER RIGHT CURRENT SCALE DATA INDICATOR */}
          <div className="absolute bottom-4 right-4 z-20 bg-slate-950/80 backdrop-blur-md border border-slate-800 px-2 py-1 rounded-md text-[10px] font-mono text-slate-400">
            Escala: {zoom * 50}m · Zoom Lvl {zoom}
          </div>

        </div>

      </div>

      {/* FOOTER DETAIL ACTION OVERLAY CARD FOR ACTIVE SELECT PIN */}
      {activeMutirao ? (
        <div className="bg-slate-950 border-t border-slate-850 p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1.5">
            <span className="font-mono text-[9px] uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1">
              <Building2 className="w-3 h-3 text-emerald-500" />
              Foco Ecológico do Mutirão Ativo Selecionado
            </span>
            <div className="flex items-center gap-2">
              <h5 className="font-display font-medium text-sm text-slate-100">{activeMutirao.title}</h5>
              <span className="bg-emerald-950 text-emerald-400 text-[9px] font-bold px-1.5 py-0.2.5 rounded-sm uppercase tracking-wider">
                {activeMutirao.category}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-normal max-w-2xl">
              <strong>Ponto de Encontro:</strong> {activeMutirao.locationName} · {activeMutirao.date} às {activeMutirao.time}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            {/* Real google maps launch link directions */}
            <a
              id={`map-btn-gps-route-${activeMutirao.id}`}
              href={getGoogleMapsDirectionsUrl(activeMutirao)}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 hover:text-slate-950 px-4 py-2.5 rounded-lg text-xs font-semibold select-none flex items-center gap-1.5 transition active:scale-95 text-center w-full sm:w-auto justify-center"
            >
              <Navigation className="w-3.5 h-3.5 fill-current" /> Abrir GPS (Google Maps) Real <ExternalLink className="w-3 h-3" />
            </a>

            <button
              id={`map-btn-join-${activeMutirao.id}`}
              onClick={() => onToggleParticipate(activeMutirao.id)}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold select-none flex items-center gap-1.5 transition text-center w-full sm:w-auto justify-center ${
                activeMutirao.isRegistered
                  ? 'bg-rose-950/50 text-rose-450 border border-rose-900'
                  : 'bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              {activeMutirao.isRegistered ? 'Cancelar Presença' : 'Participar deste Ponto'}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 border-t border-slate-850 py-3.5 text-center text-xs text-slate-500">
          Selecione qualquer ponto no mapa ecológico oficial para traçar caminhos comuns e abrir o Google Maps.
        </div>
      )}

    </div>
  );
}
