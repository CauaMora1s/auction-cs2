import React, { useState } from 'react';
import { DollarSign, Percent, Award, Sparkles, Smartphone, Chrome, ShieldAlert, BadgePercent, Star, ArrowUpRight, CheckCircle2, Heart, Megaphone } from 'lucide-react';
import { sellers } from '../data';

export default function MonetizationAndViral() {
  const [activeExtCondition, setActiveExtCondition] = useState<'buff' | 'steam'>('buff');
  const [activeTab, setActiveTab] = useState<'monetization' | 'viral'>('monetization');

  const plans = [
    {
      name: 'Vendedor Iniciante',
      price: 'Grátis',
      features: [
        'Comissão de venda: 5%',
        'Suporte padrão por e-mail',
        'Até 3 leilões ativos simultâneos',
        'Bot de custódia padrão'
      ],
      cta: 'Plano Ativo',
      active: true
    },
    {
      name: 'Vendedor Pro',
      price: 'R$ 49,90 / mês',
      features: [
        'Comissão de venda reduzida: 1.5%',
        'Suporte VIP via Discord (Fast-track)',
        'Leilões simultâneos ILIMITADOS',
        '3 destaques grátis todo mês',
        'Gráficos de valorização avançados',
        'Acesso prioritário a Bots rápidos'
      ],
      cta: 'Assinar Plano Pro',
      active: false
    }
  ];

  return (
    <div className="bg-[#1a1f2e] border border-white/10 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-8 backdrop-blur-md">
      {/* Tab Selector */}
      <div className="flex justify-between items-center border-b border-white/10 pb-4 flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-white">Estratégia & Recursos Exclusivos</h2>
          <p className="text-xs text-slate-400 mt-1">
            Descubra as mecânicas de monetização saudável e os fatores virais que elevam a plataforma além de mercados comuns.
          </p>
        </div>
        <div className="flex gap-1 bg-[#0b0e14] p-1 rounded-xl border border-white/10">
          <button
            onClick={() => setActiveTab('monetization')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'monetization' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Formas de Monetização
          </button>
          <button
            onClick={() => setActiveTab('viral')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'viral' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Mecânicas Virais & Gamificação
          </button>
        </div>
      </div>

      {activeTab === 'monetization' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Monetization blocks description */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 font-mono">Como a plataforma lucra de forma sustentável</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* 1. Commissions */}
              <div className="bg-[#0b0e14]/50 border border-white/10 p-4 rounded-xl space-y-2 text-left">
                <div className="bg-green-500/10 border border-green-500/20 p-2 rounded-lg w-max">
                  <Percent className="w-5 h-5 text-green-400" />
                </div>
                <h4 className="text-xs font-bold text-white">Comissão Reduzida e de Nome</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Cobramos uma comissão padrão de <strong className="text-white">5%</strong> por venda bem-sucedida. Caso o vendedor use o sufixo da marca no nome da sua Steam (ex: <code>Gaules_Classic cs2lances.com.br</code>), a comissão cai para <strong className="text-white">3%</strong>, gerando publicidade passiva gigante na Steam.
                </p>
              </div>

              {/* 2. Highlights */}
              <div className="bg-[#0b0e14]/50 border border-white/10 p-4 rounded-xl space-y-2 text-left">
                <div className="bg-amber-500/10 border border-amber-500/20 p-2 rounded-lg w-max">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </div>
                <h4 className="text-xs font-bold text-white">Taxa de Destaque de Anúncios</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Os vendedores podem pagar uma taxa fixa de <strong className="text-white">R$ 10,00</strong> para dar destaque especial aos seus leilões, gerando maior retenção, cards iluminados de ouro e listagem no topo das pesquisas da plataforma.
                </p>
              </div>

              {/* 3. Partner Affiliate Programs */}
              <div className="bg-[#0b0e14]/50 border border-white/10 p-4 rounded-xl space-y-2 text-left">
                <div className="bg-purple-500/10 border border-purple-500/20 p-2 rounded-lg w-max">
                  <BadgePercent className="w-5 h-5 text-purple-400" />
                </div>
                <h4 className="text-xs font-bold text-white">Programa de Afiliados para Criadores</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Streamers de CS2 e influenciadores criam códigos de cashback. O comprador ganha 1% de volta em créditos na carteira, e o criador ganha 1.5% do valor total das taxas do leilão, estimulando publicidade contínua e natural em lives.
                </p>
              </div>

              {/* 4. Instant Deposits & Ads */}
              <div className="bg-[#0b0e14]/50 border border-white/10 p-4 rounded-xl space-y-2 text-left">
                <div className="bg-blue-500/10 border border-blue-500/20 p-2 rounded-lg w-max">
                  <Megaphone className="w-5 h-5 text-blue-400" />
                </div>
                <h4 className="text-xs font-bold text-white">Parcerias e Patrocínios</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Espaços publicitários discretos para times profissionais de esports locais, marcas de hardware e patrocinadores de torneios amadores integrados à nossa comunidade ativa.
                </p>
              </div>

            </div>
          </div>

          {/* Pricing tier subscription mockup */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 font-mono text-center lg:text-left">Assinatura Premium Profissional</h3>
            <div className="flex flex-col gap-4">
              {plans.map((p, idx) => (
                <div
                  key={idx}
                  className={`border rounded-2xl p-4 text-left relative overflow-hidden transition-all ${
                    p.active
                      ? 'bg-[#0b0e14] border-cyan-500/50 shadow-lg shadow-cyan-500/10'
                      : 'bg-[#0b0e14]/40 border-white/10 hover:border-white/20'
                  }`}
                >
                  {p.active && (
                    <span className="absolute top-3 right-3 bg-cyan-500 text-black font-bold text-[8px] px-2 py-0.5 rounded-full uppercase font-mono">
                      Gratuito Ativo
                    </span>
                  )}
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-white">{p.name}</h4>
                    <div className="text-lg font-black text-cyan-400 font-mono">{p.price}</div>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-[11px] text-slate-400 border-t border-white/10 pt-3">
                    {p.features.map((f, fIdx) => (
                      <li key={fIdx} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  {!p.active && (
                    <button className="w-full mt-4 bg-cyan-500 hover:bg-cyan-400 text-black text-xs py-2 rounded-xl font-bold transition-all cursor-pointer shadow-lg shadow-cyan-500/20">
                      {p.cta}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Gamification and accomplishments */}
            <div className="bg-[#0b0e14]/50 border border-white/10 p-5 rounded-2xl space-y-4 text-left">
              <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 font-mono flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                Sistemas de Conquistas e Reputação
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Nossos rankings gamificam a negociação de skins. Vendedores com alta reputação ganham medalhas exclusivas no perfil (Iniciante, Confiável, Veterano e Soberano) e lances automáticos seguros, aumentando suas chances de fechamento em até 80%!
              </p>

              {/* Leaderboard sample */}
              <div className="space-y-2 border-t border-white/10 pt-3">
                <span className="text-[10px] uppercase font-mono font-bold text-slate-500 block">Líderes de Vendas Semanais</span>
                <div className="space-y-1.5">
                  {sellers.slice(0, 3).map((s, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs bg-[#0b0e14] p-2 rounded-lg border border-white/10">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-500">#{idx + 1}</span>
                        <img src={s.avatar} alt={s.username} className="w-6 h-6 rounded-md object-cover border border-white/10" />
                        <div>
                          <div className="font-bold text-slate-200">{s.username}</div>
                          <span className="text-[9px] font-mono text-slate-500">{s.tradesCompleted} trocas</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-amber-400 font-bold">
                        <Star className="w-3 h-3 fill-current" />
                        <span>{s.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Browser Extension widget simulation */}
            <div className="bg-[#0b0e14]/50 border border-white/10 p-5 rounded-2xl space-y-4 text-left flex flex-col justify-between">
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 font-mono flex items-center gap-1.5">
                  <Chrome className="w-4 h-4 text-cyan-400" />
                  Extensão para Navegador (Comparador)
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  A nossa extensão lê sites de venda como <strong>Steam Community Market</strong> e <strong>BUFF163</strong> e avisa os colecionadores se o mesmo item possui leilões relâmpago mais baratos em andamento no nosso site!
                </p>

                {/* Simulated widget window */}
                <div className="bg-[#1a1f2e] border border-white/10 rounded-xl p-3.5 space-y-2.5 font-sans relative">
                  <div className="flex justify-between items-center text-[10px] text-slate-500 border-b border-white/10 pb-2">
                    <span className="flex items-center gap-1">
                      <Chrome className="w-3.5 h-3.5 text-blue-400" />
                      Extensão Ativa
                    </span>
                    <span>Análise em tempo real</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-xs font-bold text-slate-200 truncate w-32">M4A4 | Printstream (FN)</div>
                      <div className="text-[10px] font-mono text-slate-500">Preço atual na Steam: R$ 2.400</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-full inline-block animate-pulse">
                        Economize R$ 500!
                      </div>
                      <div className="text-xs font-bold text-cyan-400 font-mono mt-0.5">R$ 1.900 no Leilão</div>
                    </div>
                  </div>

                  <button className="w-full bg-cyan-500 text-black text-[10px] py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 shadow-lg shadow-cyan-500/20">
                    Ver Leilão Relâmpago Ativo
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="bg-cyan-500/5 p-3 rounded-xl border border-cyan-500/10 text-[10px] text-cyan-400 flex gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Esse recurso eleva exponencialmente o tráfego de compradores caçadores de pechinchas.</span>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
