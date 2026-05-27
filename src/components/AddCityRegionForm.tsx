import React, { useState } from 'react';
import { Plus, Check, AlertCircle, Sparkles, Image, MapPin, Building2, HelpCircle } from 'lucide-react';
import { Region, City, Mutirao } from '../types';

interface AddCityRegionFormProps {
  regions: Region[];
  onAddCity: (cityData: Omit<City, 'id'>) => string; // returns generated cityId
  onAddMutirao: (mutiraoData: Omit<Mutirao, 'id'>) => void;
  onSuccessNotification: (message: string) => void;
}

const IMAGE_PRESETS = [
  {
    url: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=600&q=80',
    label: 'Natureza & Reflorestamento'
  },
  {
    url: 'https://images.unsplash.com/photo-1516156008625-3a9d6067ffd5?auto=format&fit=crop&w=600&q=80',
    label: 'Área Urbana Comunidade'
  },
  {
    url: 'https://images.unsplash.com/photo-1543087903-1ac2ec7aa8c5?auto=format&fit=crop&w=600&q=80',
    label: 'Centro Urbano Movimentado'
  },
  {
    url: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1141?auto=format&fit=crop&w=600&q=80',
    label: 'Horta & Cozinha Solidária'
  },
  {
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
    label: 'Espaço Público & Educação'
  }
];

export default function AddCityRegionForm({
  regions,
  onAddCity,
  onAddMutirao,
  onSuccessNotification
}: AddCityRegionFormProps) {
  // City Form States
  const [selectedRegion, setSelectedRegion] = useState(regions[0]?.id || 'south-america');
  const [cityName, setCityName] = useState('');
  const [countryName, setCountryName] = useState('');
  const [cityDescription, setCityDescription] = useState('');
  const [selectedImage, setSelectedImage] = useState(IMAGE_PRESETS[0].url);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [isCustomImage, setIsCustomImage] = useState(false);

  // Initial Mobilization/Mutirao States (optional but highly recommended to pair with city setup)
  const [hasInitialMutirao, setHasInitialMutirao] = useState(true);
  const [mutiraoTitle, setMutiraoTitle] = useState('');
  const [mutiraoDescription, setMutiraoDescription] = useState('');
  const [mutiraoCategory, setMutiraoCategory] = useState<Mutirao['category']>('Environment');
  const [mutiraoDate, setMutiraoDate] = useState('2026-06-15');
  const [mutiraoTime, setMutiraoTime] = useState('09:00');
  const [mutiraoLocation, setMutiraoLocation] = useState('');
  const [mutiraoOrganizer, setMutiraoOrganizer] = useState('');
  const [mutiraoContact, setMutiraoContact] = useState('');

  // General States
  const [formError, setFormError] = useState('');

  const resetForm = () => {
    setCityName('');
    setCountryName('');
    setCityDescription('');
    setMutiraoTitle('');
    setMutiraoDescription('');
    setMutiraoLocation('');
    setMutiraoOrganizer('');
    setMutiraoContact('');
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!cityName.trim()) {
      setFormError('Por favor, informe o nome da cidade.');
      return;
    }
    if (!countryName.trim()) {
      setFormError('Por favor, informe o país.');
      return;
    }
    if (!cityDescription.trim()) {
      setFormError('Insira uma breve descrição ou contexto sobre as necessidades da cidade.');
      return;
    }

    if (hasInitialMutirao) {
      if (!mutiraoTitle.trim() || !mutiraoDescription.trim() || !mutiraoLocation.trim()) {
        setFormError('Como você marcou para criar um mutirão inicial, preencha o Título, Descrição e Local do mutirão.');
        return;
      }
    }

    // Determine target banner
    const finalImageUrl = isCustomImage ? (customImageUrl || IMAGE_PRESETS[0].url) : selectedImage;

    // 1. Add City
    const newCityId = onAddCity({
      regionId: selectedRegion,
      name: cityName.trim(),
      country: countryName.trim(),
      description: cityDescription.trim(),
      imageUrl: finalImageUrl
    });

    // 2. Add Mutirao if applicable
    if (hasInitialMutirao) {
      onAddMutirao({
        cityId: newCityId,
        title: mutiraoTitle.trim(),
        description: mutiraoDescription.trim(),
        category: mutiraoCategory,
        date: mutiraoDate || '2026-06-30',
        time: mutiraoTime || '09:00',
        locationName: mutiraoLocation.trim(),
        organizer: mutiraoOrganizer.trim() || 'Coletivo Cidadão de Apoio',
        contact: mutiraoContact.trim() || 'contato@ex.tv.br',
        participantsCount: 1 // Starts with the creator
      });
    }

    onSuccessNotification(`Cidade de ${cityName.trim()} (${countryName.trim()}) adicionada com sucesso à região!`);
    resetForm();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8 max-w-4xl mx-auto">
      <div className="mb-6 pb-6 border-b border-slate-150">
        <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" /> Formulário de Descentralização
        </span>
        <h2 className="text-2xl font-display font-semibold text-slate-900 mt-2">
          Cadastrar Nova Cidade em uma Região
        </h2>
        <p className="text-slate-500 text-xs mt-1 leading-relaxed">
          Tem algum movimento ou mutirão acontecendo em sua cidade e quer cadastrá-lo? Escolha a região geográfica, preencha as informações básicas e apoie nosso ecossistema descentralizado conectado ao portal <strong>ex.tv.br</strong>.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8" id="add-city-form">
        
        {formError && (
          <div className="p-4 bg-rose-50 text-rose-700 rounded-xl flex items-start gap-2.5 text-sm" id="form-error-banner">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Erro no preenchimento:</span> {formError}
            </div>
          </div>
        )}

        {/* SECTION 1: REGION SELECT & MAIN INFO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-display font-medium text-slate-800 text-sm flex items-center gap-1.5 border-b border-slate-50 pb-2">
              <span className="w-1.5 h-4 bg-emerald-500 rounded-full inline-block" />
              1. Escolher Região Geográfica
            </h3>
            
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">Região</label>
              <select
                id="select-region"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3.5 text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
              >
                {regions.map((reg) => (
                  <option key={reg.id} value={reg.id}>
                    {reg.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">Cidade *</label>
                <input
                  id="input-city-name"
                  type="text"
                  placeholder="Ex: Curitiba"
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">País *</label>
                <input
                  id="input-country-name"
                  type="text"
                  placeholder="Ex: Brasil"
                  value={countryName}
                  onChange={(e) => setCountryName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">Descrição da Cidade *</label>
              <textarea
                id="input-city-description"
                placeholder="Descreva as principais causas socioambientais da cidade ou o propósito de trazê-la para o portal..."
                rows={3}
                value={cityDescription}
                onChange={(e) => setCityDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 resize-none"
              />
            </div>
          </div>

          {/* CHOOSE PRESET IMAGE PANEL */}
          <div className="space-y-4">
            <h3 className="font-display font-medium text-slate-800 text-sm flex items-center gap-1.5 border-b border-slate-50 pb-2">
              <span className="w-1.5 h-4 bg-emerald-500 rounded-full inline-block" />
              2. Foto de Destaque da Cidade
            </h3>

            <div className="space-y-3">
              <span className="text-xs text-slate-500 block">Selecione uma imagem representativa para ilustrar o banner da cidade:</span>
              
              <div className="grid grid-cols-2 gap-2">
                {IMAGE_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedImage(preset.url);
                      setIsCustomImage(false);
                    }}
                    className={`p-2 rounded-lg border text-left flex items-start gap-2 transition ${
                      !isCustomImage && selectedImage === preset.url
                        ? 'border-emerald-500 bg-emerald-50/25 ring-2 ring-emerald-500/15'
                        : 'border-slate-150 hover:border-slate-300'
                    }`}
                  >
                    <img 
                      src={preset.url} 
                      alt={preset.label} 
                      className="w-10 h-10 rounded-md object-cover flex-shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <span className="text-[10px] font-medium text-slate-600 line-clamp-2 leading-tight">
                      {preset.label}
                    </span>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setIsCustomImage(true)}
                  className={`p-2 rounded-lg border text-left flex items-center justify-center gap-2 transition ${
                    isCustomImage
                      ? 'border-emerald-500 bg-emerald-50/25 ring-2 ring-emerald-500/15'
                      : 'border-slate-150 hover:border-slate-300'
                  }`}
                >
                  <Image className="w-4 h-4 text-slate-500" />
                  <span className="text-[10px] font-medium text-slate-600">Personalizar URL</span>
                </button>
              </div>

              {isCustomImage && (
                <div className="mt-2 text-xs">
                  <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1">URL da Imagem da Web</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={customImageUrl}
                    onChange={(e) => setCustomImageUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 2: EMBED AN INITIAL MOBILIZATION / MUTIRÃO */}
        <div className="p-5 bg-slate-50 rounded-xl border border-slate-150 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-2.5">
              <input
                id="checkbox-has-mutirao"
                type="checkbox"
                checked={hasInitialMutirao}
                onChange={(e) => setHasInitialMutirao(e.target.checked)}
                className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded-xs"
              />
              <div>
                <label htmlFor="checkbox-has-mutirao" className="font-display font-semibold text-slate-800 text-sm block cursor-pointer select-none">
                  Lançar Primeiro Mutirão na Cidade Imediatamente
                </label>
                <span className="text-xs text-slate-400 block">Além de adicionar a cidade à região, já queremos inaugurá-la com um convite a voluntários.</span>
              </div>
            </div>
            
            <span className="bg-amber-100 text-amber-800 font-mono text-[9px] font-medium px-1.5 py-0.5 rounded-sm">RECOMENDADO</span>
          </div>

          {hasInitialMutirao && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200/50">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Título do Mutirão *</label>
                <input
                  id="input-mutirao-title"
                  type="text"
                  placeholder="EX: Limpeza e Coleta Seletiva do Ribeirão, Arborização do Centro"
                  value={mutiraoTitle}
                  onChange={(e) => setMutiraoTitle(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Descrição Detalhada do Trabalho *</label>
                <textarea
                  id="input-mutirao-desc"
                  placeholder="Explique o que os voluntários farão, o que precisam levar, dinâmica do lanche solidário, etc..."
                  rows={2}
                  value={mutiraoDescription}
                  onChange={(e) => setMutiraoDescription(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:outline-hidden focus:ring-1 focus:ring-emerald-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Categoria de Trabalho</label>
                <select
                  id="select-mutirao-cat"
                  value={mutiraoCategory}
                  onChange={(e) => setMutiraoCategory(e.target.value as Mutirao['category'])}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Environment">Eco / Meio Ambiente</option>
                  <option value="Solidarity">Apoio Social & Alimentação</option>
                  <option value="Urban">Zeladoria / Pintura de Praça</option>
                  <option value="Education">Oficinas / Educação</option>
                  <option value="Other">Outras Causas</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Ponto de Encontro exato *</label>
                <input
                  id="input-mutirao-field"
                  type="text"
                  placeholder="Local exato de encontro"
                  value={mutiraoLocation}
                  onChange={(e) => setMutiraoLocation(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Data</label>
                  <input
                    type="date"
                    value={mutiraoDate}
                    onChange={(e) => setMutiraoDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1 px-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Horário de Início</label>
                  <input
                    type="time"
                    value={mutiraoTime}
                    onChange={(e) => setMutiraoTime(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1 px-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Quem Organiza (Coletivo/Pessoa)</label>
                  <input
                    id="input-mutirao-org"
                    type="text"
                    placeholder="Nome do Coletivo"
                    value={mutiraoOrganizer}
                    onChange={(e) => setMutiraoOrganizer(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1 px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Informações de Contato / Email</label>
                  <input
                    id="input-mutirao-contact"
                    type="text"
                    placeholder="Insta @ ou email"
                    value={mutiraoContact}
                    onChange={(e) => setMutiraoContact(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1 px-3 text-xs"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SUBMIT SECTION BUTTONS */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            id="btn-clear-form"
            type="button"
            onClick={resetForm}
            className="px-5 py-2.5 rounded-lg text-sm text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium transition"
          >
            Limpar Campos
          </button>
          
          <button
            id="btn-submit-city"
            type="submit"
            className="px-6 py-2.5 rounded-lg text-sm bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-medium hover:from-emerald-700 hover:to-teal-600 transition shadow-md shadow-emerald-50 inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 cursor-pointer" /> Confirmar e Registrar Unidade
          </button>
        </div>

      </form>
    </div>
  );
}
