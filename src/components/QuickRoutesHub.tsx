import React, { useState } from 'react';
import { 
  Route, MapPin, Compass, Navigation, ArrowRight, 
  Copy, Check, ExternalLink, Download, Clock, Info, 
  Car, Bike, Footprints, Train
} from 'lucide-react';
import { Mutirao, City } from '../types';

interface QuickRoutesHubProps {
  mutiroes: Mutirao[];
  cities: City[];
  onSuccessNotification: (msg: string) => void;
}

type TravelType = 'foot' | 'bicycle' | 'transit' | 'car';

export default function QuickRoutesHub({
  mutiroes,
  cities,
  onSuccessNotification
}: QuickRoutesHubProps) {
  // Navigation states
  const [selectedMutiraoId, setSelectedMutiraoId] = useState<string>(
    mutiroes[0]?.id || ''
  );
  const [startingPoint, setStartingPoint] = useState<string>('Estação Central ou Terminal Principal');
  const [travelType, setTravelType] = useState<TravelType>('foot');
  const [copiedState, setCopiedState] = useState(false);

  const activeMutirao = mutiroes.find(m => m.id === selectedMutiraoId);
  const activeCity = activeMutirao ? cities.find(c => c.id === activeMutirao.cityId) : null;

  // Calculate simulated distances and steps
  const getTravelEstimates = (m: Mutirao, type: TravelType) => {
    // Arbitrary consistent hashes based on ID lengths to make the values stable and realistic
    const num = m.title.length + m.locationName.length;
    let baseDist = (num % 5) + 1.8; // 1.8km to 6.8km
    
    switch (type) {
      case 'foot':
        return {
          distance: `${baseDist.toFixed(1)} km`,
          duration: `${Math.round(baseDist * 12)} min`,
          calories: `${Math.round(baseDist * 65)} kcal`,
          co2Saved: `${(baseDist * 0.18).toFixed(2)} kg`,
        };
      case 'bicycle':
        return {
          distance: `${(baseDist * 1.1).toFixed(1)} km`,
          duration: `${Math.round(baseDist * 3.5)} min`,
          calories: `${Math.round(baseDist * 35)} kcal`,
          co2Saved: `${(baseDist * 1.1 * 0.18).toFixed(2)} kg`,
        };
      case 'transit':
        return {
          distance: `${(baseDist * 1.4).toFixed(1)} km`,
          duration: `${Math.round(baseDist * 4) + 10} min`,
          calories: '15 kcal',
          co2Saved: `${(baseDist * 1.4 * 0.12).toFixed(2)} kg`,
        };
      case 'car':
        return {
          distance: `${Math.round(baseDist * 1.2)} km`,
          duration: `${Math.round(baseDist * 2.2) + 2} min`,
          calories: '0 kcal',
          co2Saved: '0.00 kg (Emissão Direta)',
        };
    }
  };

  const getStepByStepDirections = (m: Mutirao, c: City, type: TravelType, start: string) => {
    const meetLoc = m.locationName.split(',')[0] || m.locationName;
    const isGreen = m.category === 'Environment';

    const defaultSteps = [
      { text: `Ponto de Partida: Saindo de "${start}" com rumo ao mutirão em ${c.name}.`, detail: 'Ajuste sua altimetria e calçados confortáveis.' },
    ];

    if (type === 'foot' || type === 'bicycle') {
      defaultSteps.push(
        { text: `Siga em direção à ciclofaixa sustentável da avenida principal por 800 metros.`, detail: 'Área com ampla arborização comunitária.' },
        { text: `Vire à direita ao avistar a placa indicadora ecológica do bairro "${c.name}".`, detail: 'Mantenha-se atento aos pedestres e voluntários.' },
        { text: `Siga reto por mais 600m até o ponto turístico histórico próximo a ${meetLoc}.`, detail: 'Encontro sinalizado com fitas verdes biodegradáveis.' },
        { text: `Chegada ao local de destino: ${m.locationName}.`, detail: 'Procure pelo coordenador EX portando jaleco verde do coletivo.' }
      );
    } else if (type === 'transit') {
      defaultSteps.push(
        { text: `Pegue a linha de ônibus circular verde (Integração Sustentável) sentido Leste.`, detail: 'Tempo de espera estimado: 6 a 8 minutos.' },
        { text: `Desça na estação mais próxima do Parque / Espaço Ecológico Coletivo.`, detail: 'Anúncio de desembarque por voz ativo.' },
        { text: `Caminhe por 3 minutos (aproximadamente 250 metros) em direção a ${meetLoc}.`, detail: 'Calçada adaptada e livre de barreiras físicas.' },
        { text: `Chegada ao local oficial do mutirão.`, detail: 'Apresente seu código QR de voluntário ou faça a inscrição na hora!' }
      );
    } else {
      defaultSteps.push(
        { text: `Dirija seguindo as vias compartilhadas em direção à alameda central de ${c.name}.`, detail: 'Velocidade máxima regulamentada em 40km/h.' },
        { text: `Acesse o bolsão de estacionamento livre comunitário integrado ao mutirão.`, detail: 'Vagas preferenciais e bicicletários amplificados.' },
        { text: `Ponto final atingido: ${m.locationName}.`, detail: 'Equipes prontas! Desdesligue o motor e prepare a sua água.' }
      );
    }
    return defaultSteps;
  };

  const activeEstimates = activeMutirao ? getTravelEstimates(activeMutirao, travelType) : null;
  const activeSteps = (activeMutirao && activeCity) 
    ? getStepByStepDirections(activeMutirao, activeCity, travelType, startingPoint) 
    : [];

  const getGoogleMapsUrl = (m: Mutirao, c: City | null) => {
    const coords = m.coordinates ? `${m.coordinates.lat},${m.coordinates.lng}` : '';
    const cityName = c ? c.name : '';
    const query = encodeURIComponent(`${m.title}, ${meetName(m.locationName)}, ${cityName}`);
    return coords 
      ? `https://www.google.com/maps/dir/?api=1&destination=${coords}`
      : `https://www.google.com/maps/search/?api=1&query=${query}`;
  };

  const meetName = (val: string) => val.split(',')[0];

  const handleCopyCoordinates = () => {
    if (!activeMutirao) return;
    const lat = activeMutirao.coordinates?.lat || -23.5505;
    const lng = activeMutirao.coordinates?.lng || -46.6333;
    const textToCopy = `Mutirão EX: ${activeMutirao.title}\nCoordenadas: Lat ${lat}, Lng ${lng}\nDestino: ${activeMutirao.locationName}`;
    
    navigator.clipboard.writeText(textToCopy);
    setCopiedState(true);
    onSuccessNotification('Coordenadas GPX prontas copiadas com sucesso!');
    setTimeout(() => setCopiedState(false), 2000);
  };

  const handleDownloadGPX = () => {
    if (!activeMutirao) return;
    const lat = activeMutirao.coordinates?.lat || -23.5505;
    const lng = activeMutirao.coordinates?.lng || -46.6333;
    
    const gpxContent = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="EX Mutirões" xmlns="http://www.topografix.com/GPX/1/1">
  <wpt lat="${lat}" lon="${lng}">
    <name>${activeMutirao.title}</name>
    <desc>${activeMutirao.locationName}</desc>
  </wpt>
</gpx>`;

    const blob = new Blob([gpxContent], { type: 'application/gpx+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rota-mutirao-${activeMutirao.id}.gpx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onSuccessNotification('Arquivo GPX de Mobilidade baixado! Pronto para importar no seu GPS.');
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-xl overflow-hidden flex flex-col" id="ex-routes-hub">
      
      {/* HEADER SECTION */}
      <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-slate-50 border-b border-slate-100 px-5 py-4 flex gap-3 items-center">
        <div className="p-2 bg-emerald-600 text-white rounded-xl">
          <Route className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-display font-bold text-slate-800 text-sm leading-snug">
            Central de Rotas e GPS Mobilidade
          </h4>
          <p className="text-[11px] text-slate-500">Trace caminhos comuns e pegue carona solidária para os mutirões ativos</p>
        </div>
      </div>

      <div className="p-5 space-y-4">
        
        {/* ACTION / STARTER INPUT PICKERS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold uppercase text-slate-400">
              Passo 1: Escolha o Mutirão de Destino
            </label>
            <select
              value={selectedMutiraoId}
              onChange={(e) => setSelectedMutiraoId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-medium"
            >
              {mutiroes.map((m) => {
                const c = cities.find(ct => ct.id === m.cityId);
                return (
                  <option key={m.id} value={m.id}>
                    {m.title} ({c ? c.name : 'Vários'})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold uppercase text-slate-400">
              Passo 2: Digite seu Local de Saída
            </label>
            <input
              type="text"
              value={startingPoint}
              onChange={(e) => setStartingPoint(e.target.value)}
              placeholder="Digite o metrô, praça ou sua rua..."
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-medium"
            />
          </div>

        </div>

        {/* TRAVEL MODE SWITCHER BAR */}
        <div className="flex bg-slate-50 border border-slate-100 p-1 rounded-xl justify-between">
          <button
            onClick={() => setTravelType('foot')}
            className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2 px-1 text-[10px] sm:text-xs rounded-lg font-medium transition ${
              travelType === 'foot' 
                ? 'bg-emerald-600 text-white shadow-xs' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
          >
            <Footprints className="w-4 h-4" />
            A Pé
          </button>
          
          <button
            onClick={() => setTravelType('bicycle')}
            className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2 px-1 text-[10px] sm:text-xs rounded-lg font-medium transition ${
              travelType === 'bicycle' 
                ? 'bg-emerald-600 text-white shadow-xs' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
          >
            <Bike className="w-4 h-4" />
            Bicicleta
          </button>

          <button
            onClick={() => setTravelType('transit')}
            className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2 px-1 text-[10px] sm:text-xs rounded-lg font-medium transition ${
              travelType === 'transit' 
                ? 'bg-emerald-600 text-white shadow-xs' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
          >
            <Train className="w-4 h-4" />
            Transporte Público
          </button>

          <button
            onClick={() => setTravelType('car')}
            className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2 px-1 text-[10px] sm:text-xs rounded-lg font-medium transition ${
              travelType === 'car' 
                ? 'bg-emerald-600 text-white shadow-xs' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
          >
            <Car className="w-4 h-4" />
            Carro/Solidário
          </button>
        </div>

        {/* METRICS RESULTS CHASSIS */}
        {activeEstimates && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100 divide-y sm:divide-y-0 sm:divide-x divide-slate-150">
            <div className="flex items-center gap-2.5 p-1">
              <Compass className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <div>
                <span className="block text-[8px] font-mono uppercase text-slate-400 font-bold">Distância</span>
                <span className="text-xs font-bold text-slate-800">{activeEstimates.distance}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-1">
              <Clock className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <div>
                <span className="block text-[8px] font-mono uppercase text-slate-400 font-bold">Tempo Estimado</span>
                <span className="text-xs font-bold text-slate-800">{activeEstimates.duration}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-1">
              <Navigation className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <div>
                <span className="block text-[8px] font-mono uppercase text-slate-400 font-bold">Consumo/Queima</span>
                <span className="text-xs font-bold text-slate-800">{activeEstimates.calories}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-1">
              <Compass className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <div>
                <span className="block text-[8px] font-mono uppercase text-slate-400 font-bold">CO₂ Evitado</span>
                <span className="text-xs font-bold text-emerald-600">{activeEstimates.co2Saved}</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP BY STEP DIRECTIONS */}
        {activeMutirao && activeCity && (
          <div className="space-y-3.5">
            <span className="block text-[10px] font-mono font-bold uppercase text-slate-400">
              Direções Passo-a-Passo de Acesso
            </span>
            
            <div className="border border-slate-100 rounded-xl divide-y divide-slate-50 overflow-hidden text-xs max-h-52 overflow-y-auto">
              {activeSteps.map((step, idx) => (
                <div key={idx} className="p-3 hover:bg-slate-50/55 transition flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="space-y-0.5 flex-1">
                    <p className="font-semibold text-slate-800 leading-tight">{step.text}</p>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-normal">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BOTTOM ACTION BUTTONS BAR */}
        {activeMutirao && (
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1.5">
            
            <a
              href={getGoogleMapsUrl(activeMutirao, activeCity)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition inline-flex items-center justify-center gap-2 active:scale-95 text-center"
            >
              <Navigation className="w-3.5 h-3.5 fill-current" />
              Navegar no GPS Real (Google Maps)
              <ExternalLink className="w-3 h-3" />
            </a>

            <div className="flex gap-2">
              <button
                onClick={handleCopyCoordinates}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 rounded-xl p-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95"
                title="Copiar Coordenadas de Localização"
              >
                {copiedState ? <Check className="w-4 h-4 text-emerald-600 animate-scale-up" /> : <Copy className="w-4 h-4" />}
                <span>Copiar</span>
              </button>

              <button
                onClick={handleDownloadGPX}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 rounded-xl p-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95"
                title="Baixar arquivo de rota GPX"
              >
                <Download className="w-4 h-4" />
                <span>Baixar GPX</span>
              </button>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
