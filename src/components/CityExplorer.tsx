import React, { useState } from 'react';
import { 
  Search, MapPin, Calendar, Clock, Users, HeartHandshake, 
  ExternalLink, CheckCircle2, ChevronRight, Plus, Leaf, 
  Sparkles, HelpCircle, Briefcase, Share2, Info, AlertCircle 
} from 'lucide-react';
import { Region, City, Mutirao } from '../types';
import InteractiveMap from './InteractiveMap';

interface CityExplorerProps {
  regions: Region[];
  cities: City[];
  mutiroes: Mutirao[];
  onToggleParticipate: (mutiraoId: string) => void;
  onQuickAddMutirao: (mutiraoData: Omit<Mutirao, 'id'>) => void;
  onSuccessNotification: (message: string) => void;
}

export default function CityExplorer({
  regions,
  cities,
  mutiroes,
  onToggleParticipate,
  onQuickAddMutirao,
  onSuccessNotification
}: CityExplorerProps) {
  // active region selection
  const [selectedRegionId, setSelectedRegionId] = useState<string>('south-america');
  
  // search querying
  const [searchQuery, setSearchQuery] = useState('');
  
  // city details modal or expanded state
  const [activeCityId, setActiveCityId] = useState<string | null>('sao-paulo'); // default to show Sao Paulo right away!
  
  // Category quick filters
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Quick mutirao accordion within active city
  const [isAddingMutiraoQuick, setIsAddingMutiraoQuick] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDesc, setQuickDesc] = useState('');
  const [quickCat, setQuickCat] = useState<Mutirao['category']>('Environment');
  const [quickDate, setQuickDate] = useState('2026-06-15');
  const [quickTime, setQuickTime] = useState('09:00');
  const [quickLoc, setQuickLoc] = useState('');
  const [quickOrg, setQuickOrg] = useState('');
  const [quickContact, setQuickContact] = useState('');
  const [quickError, setQuickError] = useState('');

  // Handle Quick Mutirao Post
  const handleQuickMutiraoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCityId) return;

    if (!quickTitle.trim() || !quickDesc.trim() || !quickLoc.trim()) {
      setQuickError('Preencha os campos obrigatórios (Título, Descrição e Local).');
      return;
    }

    onQuickAddMutirao({
      cityId: activeCityId,
      title: quickTitle.trim(),
      description: quickDesc.trim(),
      category: quickCat,
      date: quickDate || '2026-06-30',
      time: quickTime || '09:00',
      locationName: quickLoc.trim(),
      organizer: quickOrg.trim() || 'Coletivo Cidadão Local',
      contact: quickContact.trim() || 'contato@ex.tv.br',
      participantsCount: 1
    });

    onSuccessNotification(`Novo mutirão "${quickTitle.trim()}" publicado com sucesso!`);
    
    // reset quick form
    setQuickTitle('');
    setQuickDesc('');
    setQuickLoc('');
    setQuickOrg('');
    setQuickContact('');
    setQuickError('');
    setIsAddingMutiraoQuick(false);
  };

  // Find exact region metadata
  const currentRegion = regions.find(r => r.id === selectedRegionId);

  // Filter cities by search & region
  const filteredCities = cities.filter(city => {
    const matchesRegion = city.regionId === selectedRegionId;
    const matchesSearch = city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          city.country.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  // Mutirões for currently selected active city
  const allCityMutiroes = mutiroes.filter(m => m.cityId === activeCityId);

  const activeCityMutiroes = allCityMutiroes.filter(m => {
    if (categoryFilter === 'All') return true;
    return m.category === categoryFilter;
  });

  const getCategoryTheme = (category: Mutirao['category']) => {
    switch(category) {
      case 'Environment':
        return { bg: 'bg-emerald-50 text-emerald-700', border: 'border-emerald-100', label: 'Ecológico' };
      case 'Solidarity':
        return { bg: 'bg-rose-50 text-rose-700', border: 'border-rose-100', label: 'Solidariedade' };
      case 'Urban':
        return { bg: 'bg-indigo-50 text-indigo-700', border: 'border-indigo-100', label: 'Zeladoria' };
      case 'Education':
        return { bg: 'bg-amber-50 text-amber-700', border: 'border-amber-100', label: 'Educativo' };
      default:
        return { bg: 'bg-slate-50 text-slate-700', border: 'border-slate-100', label: 'Outros' };
    }
  };

  const getCitiesCountForRegion = (regId: string) => {
    return cities.filter(c => c.regionId === regId).length;
  };

  const shareMutirao = (mTitle: string) => {
    if (navigator.share) {
      navigator.share({
        title: mTitle,
        text: `Participe conosco do Mutirão EX: ${mTitle}. Veja no portal!`,
        url: window.location.href
      }).catch(() => {});
    } else {
      // fallback
      navigator.clipboard.writeText(`Participe conosco do Mutirão EX: ${mTitle}. Cadastre-se em: ${window.location.href}`);
      onSuccessNotification('Link de convocação copiado para a área de transferência!');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* LEFT COLUMN: REGION SELECTOR, SEARCH AND CITIES LIST */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Ribbon region selector */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs space-y-3">
          <label className="block text-xs font-mono font-bold tracking-widest uppercase text-slate-400">
            Filtrar Continente / Região
          </label>
          
          <div className="flex flex-wrap gap-2">
            {regions.map((reg) => {
              const isActive = reg.id === selectedRegionId;
              const count = getCitiesCountForRegion(reg.id);

              return (
                <button
                  key={reg.id}
                  id={`tab-region-${reg.id}`}
                  onClick={() => {
                    setSelectedRegionId(reg.id);
                    // automatically set first city of this region as active
                    const firstCity = cities.find(c => c.regionId === reg.id);
                    if (firstCity) {
                      setActiveCityId(firstCity.id);
                    } else {
                      setActiveCityId(null);
                    }
                    setIsAddingMutiraoQuick(false);
                  }}
                  className={`px-3 py-2 text-xs rounded-lg font-medium transition flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-100'
                  }`}
                >
                  {reg.name}
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full inline-block ${
                    isActive ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Region Description block */}
        {currentRegion && (
          <div className="bg-emerald-50/20 border-l-4 border-emerald-500 p-4 rounded-r-xl">
            <h4 className="font-display font-semibold text-sm text-emerald-900">{currentRegion.name}</h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{currentRegion.description}</p>
          </div>
        )}

        {/* Search Input bar */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            id="search-cities-input"
            type="text"
            placeholder="Pesquisar cidade ou país da região..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl py-2 px-10 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        {/* Cities listing */}
        <div className="space-y-3">
          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">
              Cidades Disponíveis ({filteredCities.length})
            </span>
          </div>

          {filteredCities.length === 0 ? (
            <div className="bg-white border border-slate-100 p-8 rounded-2xl text-center space-y-2">
              <p className="text-sm font-medium text-slate-500">Nenhuma cidade cadastrada nesta região ainda.</p>
              <p className="text-xs text-slate-400">Vá para a aba "Adicionar" e seja o primeiro a registrar!</p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {filteredCities.map((city) => {
                const isActive = city.id === activeCityId;
                const mCount = mutiroes.filter(m => m.cityId === city.id).length;

                return (
                  <button
                    key={city.id}
                    id={`btn-city-card-${city.id}`}
                    onClick={() => {
                      setActiveCityId(city.id);
                      setIsAddingMutiraoQuick(false);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-start justify-between gap-3 ${
                      isActive
                        ? 'border-emerald-600 bg-emerald-50/20 shadow-xs ring-2 ring-emerald-500/10'
                        : 'border-slate-100 bg-white hover:border-slate-255 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex gap-3">
                      {city.imageUrl && (
                        <img 
                          src={city.imageUrl} 
                          alt={city.name} 
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div>
                        <h4 className="font-display font-bold text-slate-800 text-sm flex items-center gap-1">
                          {city.name}
                        </h4>
                        <p className="text-xs text-slate-400">
                          {city.country}
                        </p>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-1 leading-tight">
                          {city.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end flex-shrink-0">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        mCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {mCount} {mCount === 1 ? 'Ação' : 'Ações'}
                      </span>
                      <ChevronRight className={`w-4 h-4 mt-2 transition ${isActive ? 'translate-x-1 text-emerald-600' : 'text-slate-300'}`} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: ACTIVE CITY DETAILS AND ITS ACTIVE MUTIRÕES */}
      <div className="lg:col-span-7">
        
        {activeCityId ? (
          (() => {
            const city = cities.find(c => c.id === activeCityId);
            if (!city) return null;

            return (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                {/* Banner Header */}
                <div className="relative h-44 bg-slate-800 text-white flex items-end">
                  {city.imageUrl && (
                    <img 
                      src={city.imageUrl} 
                      alt={city.name} 
                      className="absolute inset-x-0 inset-y-0 w-full h-full object-cover opacity-60"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  {/* Visual gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/50 to-transparent" />
                  
                  <div className="relative p-6 z-10 w-full flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold text-emerald-300 tracking-widest bg-emerald-950/60 px-2 py-0.5 rounded-xs border border-emerald-800/30">
                        {city.country}
                      </span>
                      <h3 className="text-2xl font-display font-bold mt-1 tracking-tight">{city.name}</h3>
                    </div>
                    
                    <button
                      id="btn-quick-new-mutirao"
                      onClick={() => setIsAddingMutiraoQuick(!isAddingMutiraoQuick)}
                      className="text-xs bg-emerald-500 text-white font-medium px-3.5 py-2 rounded-lg hover:bg-emerald-600 transition inline-flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Lanzar Mutirão Aqui
                    </button>
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-6 space-y-6">
                  
                  {/* Quick description */}
                  <div className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <p>
                      <strong>Foco da Comunidade Local:</strong> {city.description}
                    </p>
                  </div>

                  {/* Interactive Google Maps Simulator */}
                  <InteractiveMap
                    city={city}
                    mutiroes={allCityMutiroes}
                    onToggleParticipate={onToggleParticipate}
                    onSuccessNotification={onSuccessNotification}
                  />

                  {/* QUICK ADD FORM BLOCK */}
                  {isAddingMutiraoQuick && (
                    <div className="p-5 bg-amber-50/20 border border-amber-150 rounded-xl space-y-3" id="quick-mutirao-panel">
                      <div className="flex justify-between items-center border-b border-amber-100/50 pb-2">
                        <h4 className="font-display font-semibold text-xs text-amber-900 uppercase tracking-wider">
                          Novo Mutirão para {city.name}
                        </h4>
                        <button 
                          onClick={() => setIsAddingMutiraoQuick(false)}
                          className="text-[10px] text-slate-400 hover:text-slate-600 font-semibold"
                        >
                          Fechar
                        </button>
                      </div>

                      {quickError && (
                        <p className="text-[11px] text-rose-600 font-semibold">{quickError}</p>
                      )}

                      <form onSubmit={handleQuickMutiraoSubmit} className="space-y-3.5 text-xs">
                        <div>
                          <label className="block text-[10px] font-mono font-medium text-slate-500 uppercase mb-1">Título *</label>
                          <input 
                            id="input-quick-title"
                            type="text" 
                            placeholder="Ex: Mutirão de Coleta de Plásticos no Rio"
                            value={quickTitle}
                            onChange={(e) => setQuickTitle(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-md p-1.5 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono font-medium text-slate-500 uppercase mb-1">O que pretendemos realizar *</label>
                          <textarea 
                            id="input-quick-desc"
                            placeholder="Descreva as tarefas coletivas e materiais recomendados..."
                            rows={2}
                            value={quickDesc}
                            onChange={(e) => setQuickDesc(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-md p-1.5 resize-none focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-mono font-medium text-slate-500 uppercase mb-1">Categoria</label>
                            <select 
                              id="select-quick-cat"
                              value={quickCat}
                              onChange={(e) => setQuickCat(e.target.value as Mutirao['category'])}
                              className="w-full bg-white border border-slate-200 rounded-md p-1.5 text-xs"
                            >
                              <option value="Environment">Meio Ambiente</option>
                              <option value="Solidarity">Solidariedade</option>
                              <option value="Urban">Zeladoria</option>
                              <option value="Education">Oficina / Educação</option>
                              <option value="Other">Outras</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono font-medium text-slate-500 uppercase mb-1">Ponto de Encontro *</label>
                            <input 
                              id="input-quick-location"
                              type="text" 
                              placeholder="Foco de encontro"
                              value={quickLoc}
                              onChange={(e) => setQuickLoc(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-md p-1.5 text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[10px] font-mono font-medium text-slate-500 uppercase mb-1">Data</label>
                            <input 
                              type="date" 
                              value={quickDate}
                              onChange={(e) => setQuickDate(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-md p-1 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono font-medium text-slate-500 uppercase mb-1">Horário</label>
                            <input 
                              type="time" 
                              value={quickTime}
                              onChange={(e) => setQuickTime(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-md p-1 text-xs"
                            />
                          </div>
                          <div className="flex items-end">
                            <button 
                              id="btn-confirm-quick-mutirao"
                              type="submit"
                              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium p-2 rounded-md transition"
                            >
                              Publicar Ação
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* ACTIVE ACTIONS LIST */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400">ATIVIDADES ATIVAS GERAIS</span>
                      </div>

                      {/* Header Category Pills */}
                      <div className="flex items-center gap-1.5">
                        <button
                          id="btn-cat-filter-all"
                          onClick={() => setCategoryFilter('All')}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition ${
                            categoryFilter === 'All' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          Todos
                        </button>
                        <button
                          id="btn-cat-filter-eco"
                          onClick={() => setCategoryFilter('Environment')}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition ${
                            categoryFilter === 'Environment' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-emerald-700 hover:bg-slate-200'
                          }`}
                        >
                          Ecológicos
                        </button>
                        <button
                          id="btn-cat-filter-sol"
                          onClick={() => setCategoryFilter('Solidarity')}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition ${
                            categoryFilter === 'Solidarity' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-rose-700 hover:bg-slate-200'
                          }`}
                        >
                          Solidários
                        </button>
                      </div>
                    </div>

                    {activeCityMutiroes.length === 0 ? (
                      <div className="text-center py-10 px-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                        <p className="text-sm font-medium text-slate-500">Nenhum mutirão ativo nesta categoria ainda.</p>
                        <button
                          onClick={() => setIsAddingMutiraoQuick(true)}
                          className="text-xs text-emerald-600 font-semibold hover:underline"
                        >
                          Que tal dar a iniciativa e publicar o primeiro?
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {activeCityMutiroes.map((m) => {
                          const theme = getCategoryTheme(m.category);

                          return (
                            <div 
                              key={m.id} 
                              className={`p-5 rounded-xl border-2 ${theme.border} bg-white shadow-xs space-y-4 transition hover:shadow-md`}
                              id={`mutirao-card-${m.id}`}
                            >
                              <div className="flex justify-between items-start gap-4">
                                <div>
                                  <span className={`inline-block px-2.5 py-0.5 ${theme.bg} rounded-lg text-[10px] font-bold uppercase tracking-wider`}>
                                    {theme.label}
                                  </span>
                                  <h4 className="font-display font-semibold text-base text-slate-900 mt-2 tracking-tight">
                                    {m.title}
                                  </h4>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <span className="text-[10px] uppercase font-mono text-slate-400 block">COORDENADOR</span>
                                  <span className="text-xs font-semibold text-slate-800 block leading-tight">{m.organizer}</span>
                                </div>
                              </div>

                              <p className="text-xs text-slate-600 leading-relaxed">
                                {m.description}
                              </p>

                              {/* Target details line */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                                  <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                                  {m.date} às {m.time}
                                </span>
                                <span className="flex items-center gap-1.5 text-slate-700">
                                  <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                                  <span className="line-clamp-1">{m.locationName}</span>
                                </span>
                                <span className="flex items-center gap-1.5 text-slate-700">
                                  <Users className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                                  <strong>{m.participantsCount} inscritos</strong> {m.maxParticipants && `(máx ${m.maxParticipants})`}
                                </span>
                                <span className="flex items-center gap-1.5 text-slate-700">
                                  <HelpCircle className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                                  Contato: {m.contact}
                                </span>
                              </div>

                              {/* Grid Action Buttons */}
                              <div className="flex gap-2 justify-end pt-2">
                                <button
                                  id={`btn-share-mutirao-${m.id}`}
                                  onClick={() => shareMutirao(m.title)}
                                  className="px-3.5 py-2.5 rounded-lg text-xs text-slate-600 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 transition font-medium inline-flex items-center gap-1"
                                >
                                  <Share2 className="w-3.5 h-3.5" /> Convocar Amigos
                                </button>
                                
                                <button
                                  id={`btn-join-mutirao-${m.id}`}
                                  onClick={() => onToggleParticipate(m.id)}
                                  className={`px-5 py-2.5 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1.5 ${
                                    m.isRegistered
                                      ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                  }`}
                                >
                                  {m.isRegistered ? (
                                    <>
                                      <CheckCircle2 className="w-3.5 h-3.5" /> Desistir da Vaga
                                    </>
                                  ) : (
                                    <>
                                      <HeartHandshake className="w-3.5 h-3.5" /> Participar do Mutirão
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                </div>
              </div>
            );
          })()
        ) : (
          <div className="bg-white rounded-2xl border border-slate-150 p-12 text-center space-y-4 max-w-lg mx-auto">
            <MapPin className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-display font-semibold text-lg text-slate-800">Selecione uma Cidade</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Escolha uma cidade na lista à esquerda para conferir seus canais de ações solidárias ativos, ou use a aba de criação no topo para registrar uma nova praça comunitária global.
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
