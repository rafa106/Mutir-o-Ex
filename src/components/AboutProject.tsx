import React from 'react';
import { ExternalLink, CheckCircle, Globe2, MessageSquare, Compass, ShieldCheck } from 'lucide-react';

export default function AboutProject() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Editorial Header */}
      <div className="bg-white p-6 sm:p-10 rounded-2xl border border-slate-100 shadow-xs space-y-6">
        <div>
          <span className="bg-emerald-50 text-emerald-700 text-xs font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full">
            Propósito Comunitário
          </span>
          <h2 className="text-3xl font-display font-medium text-slate-900 mt-3 tracking-tight">
            Por que conectar o portal EX aos canais de Mutirões Globais?
          </h2>
          <p className="text-slate-500 text-sm mt-2 leading-relaxed">
            O site <a href="https://www.ex.tv.br" target="_blank" rel="noopener noreferrer" className="text-emerald-600 font-bold hover:underline inline-flex items-center gap-0.5">ex.tv.br <ExternalLink className="w-3 h-3" /></a> atua como um holofote de conscientização para projetos independentes, alternativos e de profundo significado local. Com esta plataforma de <strong>Mutirão Global</strong>, transformamos leitores passivos em agentes ativos de transformação.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
          <div className="space-y-2">
            <h4 className="font-display font-semibold text-slate-800 text-sm flex items-center gap-1.5">
              <Globe2 className="w-4 h-4 text-emerald-500" /> Descentralização Total
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Sem burocracias ou silos corporativos. Qualquer cidadão de qualquer continente pode cadastrar sua cidade em sua região e levantar o ponto de encontro de apoio mútuo.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-display font-semibold text-slate-800 text-sm flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-teal-500" /> Ação Concreta Conectada
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Seja plantando uma árvore na periferia de São Paulo, cozinhando uma refeição com os movimentos comunitários em Nova York, ou limpando praias no Rio de Janeiro.
            </p>
          </div>
        </div>
      </div>

      {/* Graphic Step card */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-6">
          <h3 className="font-display font-medium text-xl text-emerald-300">Como funciona o Fluxo do Voluntário?</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <span className="font-mono text-3xl font-bold text-emerald-400 block">01</span>
              <h5 className="font-semibold text-sm">Escolha ou Adicione</h5>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Navegue pelas praças de cidades ativas por região ou use nosso cadastro simples para registrar um novo polo urbano.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <span className="font-mono text-3xl font-bold text-teal-400 block">02</span>
              <h5 className="font-semibold text-sm">Inscreva-se Gratuitamente</h5>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Clique em "Participar do Mutirão" para manifestar seu apoio e ver o cronógrafo de participantes agitar de forma instantânea.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <span className="font-mono text-3xl font-bold text-sky-400 block">03</span>
              <h5 className="font-semibold text-sm">Conecte-se e Compareça</h5>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Utilize os dados de contato descritos ou o canal do organizor local para alinhar logística do lanche comum e ir a campo!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Manifesto Callout */}
      <div className="bg-emerald-500/10 border-2 border-emerald-500/20 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-center">
        <div className="h-16 w-16 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/25">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h4 className="font-display font-bold text-slate-900 text-base">Nossos Compromissos de Transparência</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Iniciativas listadas no EX Mutirão devem respeitar valores fundamentais: pluralidade de corpos e vozes, preservação ativa de recursos ecológicos locais, dignidade humana irrevogável e cooperação comunitária sem intuitos partidários nocivos ou exploração financeira.
          </p>
        </div>
      </div>
    </div>
  );
}
