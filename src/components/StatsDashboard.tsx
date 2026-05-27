import React from 'react';
import { Users, Building2, Leaf, HeartHandshake, Globe, TrendingUp, Calendar, CheckCircle } from 'lucide-react';
import { Region, City, Mutirao } from '../types';

interface StatsDashboardProps {
  regions: Region[];
  cities: City[];
  mutiroes: Mutirao[];
}

export default function StatsDashboard({ regions, cities, mutiroes }: StatsDashboardProps) {
  // Let's compute statistics dynamically
  const totalCities = cities.length;
  const totalMutiroes = mutiroes.length;
  const totalVolunteers = mutiroes.reduce((acc, m) => acc + m.participantsCount, 0);
  
  // Custom estimated calculations based on categories
  const treeEstimate = mutiroes
    .filter(m => m.category === 'Environment')
    .reduce((acc, m) => acc + (m.participantsCount * 4), 0); // 4 trees planted per volunteer

  const mealsEstimate = mutiroes
    .filter(m => m.category === 'Solidarity')
    .reduce((acc, m) => acc + (m.participantsCount * 12), 0); // 12 meals served per volunteer

  // Compute stats per region
  const regionStats = regions.map(reg => {
    const regCities = cities.filter(c => c.regionId === reg.id);
    const regCitiesIds = regCities.map(c => c.id);
    const regMutiroes = mutiroes.filter(m => regCitiesIds.includes(m.cityId));
    const regVolunteers = regMutiroes.reduce((acc, m) => acc + m.participantsCount, 0);

    return {
      name: reg.name,
      citiesCount: regCities.length,
      mutiroesCount: regMutiroes.length,
      volunteers: regVolunteers,
    };
  });

  return (
    <div className="space-y-8">
      {/* Overview Intro card */}
      <div className="bg-gradient-to-r from-emerald-900 to-teal-850 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 translate-x-12 -translate-y-8 transform select-none pointer-events-none">
          <Globe className="w-96 h-96" />
        </div>
        <div className="max-w-2xl relative z-10">
          <span className="bg-emerald-500/30 text-emerald-200 text-xs font-mono font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Painel de Impacto Global
          </span>
          <h2 className="text-3xl font-display font-semibold mt-3 tracking-tight">
            Nossa Força Comunitária ao Redor do Mundo
          </h2>
          <p className="text-emerald-100/85 mt-2 text-sm leading-relaxed">
            Cada cidade que decidimos mapear e cada mutirão iniciado pelo portal <strong>EX.TV.BR</strong> representa uma semente de transformação coletiva real. Aqui, medimos nossa pegada ecológica e social consolidada por cidadãos como você.
          </p>
        </div>
      </div>

      {/* Grid of Metric Squares */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Cidades Engajadas</span>
            <span className="text-2xl font-bold font-display text-slate-900 tracking-tight">{totalCities}</span>
            <span className="text-[10px] text-green-600 font-medium block mt-0.5">↑ Crescendo globalmente</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Mutirões Criados</span>
            <span className="text-2xl font-bold font-display text-slate-900 tracking-tight">{totalMutiroes}</span>
            <span className="text-[10px] text-slate-500 font-medium block mt-0.5">{totalMutiroes * 2} compartilhados</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center flex-shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Voluntários Prontos</span>
            <span className="text-2xl font-bold font-display text-slate-900 tracking-tight">{totalVolunteers}</span>
            <span className="text-[10px] text-amber-600 font-medium block mt-0.5">Em campo hoje</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center flex-shrink-0">
            <Leaf className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Estimativa Ecológica</span>
            <span className="text-2xl font-bold font-display text-slate-900 tracking-tight">+{treeEstimate} Árvores</span>
            <span className="text-[10px] text-emerald-600 font-medium block mt-0.5">+{mealsEstimate} refeições entregues</span>
          </div>
        </div>
      </div>

      {/* Region Status and Visual Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Regional Chart (Custom Pure HTML & CSS Responsive Graph) */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-display font-semibold text-lg text-slate-900">Engajamento por Continente / Região</h3>
              <p className="text-xs text-slate-400">Distribuição total de mobilizados por bloco regional mapeado.</p>
            </div>
            <span className="text-xs font-semibold px-2 py-1 bg-slate-50 text-slate-500 rounded-md flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-emerald-500" />
              Tempo Real
            </span>
          </div>

          <div className="space-y-5">
            {regionStats.map((stat, idx) => {
              // Calculate percent compared to highest possible or arbitrary base for visual length
              const maxVolunteersBase = Math.max(...regionStats.map(r => r.volunteers), 10);
              const percent = Math.min((stat.volunteers / maxVolunteersBase) * 100, 100);

              return (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-slate-700 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                      {stat.name}
                    </span>
                    <span className="text-xs text-slate-400">
                      <strong>{stat.citiesCount}</strong> {stat.citiesCount === 1 ? 'cidade' : 'cidades'} · <strong>{stat.mutiroesCount}</strong> {stat.mutiroesCount === 1 ? 'mutirão' : 'mutirões'} · <strong className="text-slate-800">{stat.volunteers} voluntários</strong>
                    </span>
                  </div>
                  {/* Outer Bar */}
                  <div className="w-full h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                    {/* Inner Colored Bar */}
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-1000"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global Action Feed & Goal Track */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-lg text-slate-900 mb-1">Metas Globais EX</h3>
            <p className="text-xs text-slate-400 mb-4">Metas coletivas estabelecidas para o semestre de 2026.</p>

            <div className="space-y-5">
              {/* Goal 1 */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-medium text-slate-600">Arrecadação e Refeições Comunitárias</span>
                  <span className="font-semibold text-slate-800">72% Concluído</span>
                </div>
                <div className="w-full h-2 bg-slate-50 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full" style={{ width: '72%' }} />
                </div>
              </div>

              {/* Goal 2 */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-medium text-slate-600">Novas Cidades Cadastradas</span>
                  <span className="font-semibold text-slate-800">{Math.min(Math.round((totalCities / 15) * 100), 100)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-50 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.min((totalCities / 15) * 100), 100}%` }} />
                </div>
              </div>

              {/* Goal 3 */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-medium text-slate-600">Reflorestamento de Mananciais</span>
                  <span className="font-semibold text-slate-800">45% Concluído</span>
                </div>
                <div className="w-full h-2 bg-slate-50 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '45%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-50 bg-slate-50/50 p-4 rounded-lg text-xs leading-relaxed text-slate-600 flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Como participar?</strong> Escolha qualquer mutirão ativo listado na aba principal de Regiões, clique em participar para registrar seu apoio ou use o canal de contato do coordenador!
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
