import React, { useState, useEffect } from 'react';
import { X, ShieldAlert, Award, Star, TrendingUp, DollarSign, Calendar, MessageSquare, Flame, CheckCircle, ArrowRight, UserCheck, Zap, Eye } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Auction, Bid } from '../types';
import { getRarityStyles } from './SkinCard';

interface AuctionDetailsModalProps {
  auction: Auction;
  onClose: () => void;
  userBalance: number;
  onPlaceBid: (auctionId: string, amount: number, isProxy: boolean, proxyMax?: number) => void;
  onInstantBuy: (auctionId: string) => void;
  isSteamConnected: boolean;
}

export default function AuctionDetailsModal({
  auction,
  onClose,
  userBalance,
  onPlaceBid,
  onInstantBuy,
  isSteamConnected
}: AuctionDetailsModalProps) {
  const { item, currentBid, buyNowPrice, bids, endTime, isFlash, seller, watchlistCount } = auction;
  const rarityStyles = getRarityStyles(item.rarity);

  const [bidAmount, setBidAmount] = useState<number>(currentBid + 50);
  const [isProxyActive, setIsProxyActive] = useState(false);
  const [proxyLimit, setProxyLimit] = useState<number>(currentBid + 500);
  const [buyStatus, setBuyStatus] = useState<'idle' | 'processing' | 'done'>('idle');
  const [activeStep, setActiveStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [timeLeft, setTimeLeft] = useState('');

  // Auto-update countdown timer
  useEffect(() => {
    const calculateTimeLeft = () => {
      const diff = new Date(endTime).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('Finalizado');
        return;
      }
      const totalSeconds = Math.floor(diff / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      if (hours > 24) {
        const days = Math.floor(hours / 24);
        setTimeLeft(`${days}d ${hours % 24}h`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  // Adjust suggested bid if current bid changes
  useEffect(() => {
    setBidAmount(currentBid + 100);
    setProxyLimit(currentBid + 1000);
  }, [currentBid]);

  const handlePlaceBidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (bidAmount <= currentBid) {
      setErrorMsg(`O lance deve ser maior que o lance atual de R$ ${currentBid.toLocaleString('pt-BR')}`);
      return;
    }

    if (bidAmount > userBalance) {
      setErrorMsg('Saldo insuficiente. Adicione fundos à sua carteira Steam simulated para continuar.');
      return;
    }

    if (isProxyActive) {
      if (proxyLimit <= bidAmount) {
        setErrorMsg('O limite do lance automático deve ser maior que o lance inicial.');
        return;
      }
      onPlaceBid(auction.id, bidAmount, true, proxyLimit);
    } else {
      onPlaceBid(auction.id, bidAmount, false);
    }
  };

  const handleInstantBuyClick = () => {
    setErrorMsg('');
    if (buyNowPrice > userBalance) {
      setErrorMsg('Saldo insuficiente para Compra Imediata. Adicione saldo à sua carteira.');
      return;
    }

    setBuyStatus('processing');
    setActiveStep(1);

    // Simulated escrow flow steps
    setTimeout(() => {
      setActiveStep(2);
      setTimeout(() => {
        setActiveStep(3);
        setTimeout(() => {
          onInstantBuy(auction.id);
          setBuyStatus('done');
        }, 1500);
      }, 1500);
    }, 1500);
  };

  const incrementBid = (amount: number) => {
    setBidAmount((prev) => prev + amount);
  };

  // Wear categories helpers
  const floatPercent = item.floatValue * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0e14]/85 backdrop-blur-xl p-4 overflow-y-auto">
      <div className="bg-[#1a1f2e] border border-white/10 rounded-2xl w-full max-w-5xl my-8 relative shadow-2xl overflow-hidden text-slate-100 max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="p-4 bg-[#0b0e14]/90 border-b border-white/10 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <span className="bg-white/5 border border-white/10 text-slate-400 font-mono text-[10px] px-2 py-0.5 rounded">
              ID: {auction.id}
            </span>
            <span className="text-slate-500 font-mono text-xs">|</span>
            <span className="flex items-center gap-1 text-slate-400 text-xs font-medium">
              <ShieldAlert className="w-3.5 h-3.5 text-green-400" />
              Depósito via Bot Verificado (Safe Trade)
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content - Scrollable */}
        <div className="overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left Column: Image, Price Chart, Wear Statistics */}
          <div className="lg:col-span-7 p-6 border-b lg:border-b-0 lg:border-r border-white/10 space-y-6">
            
            {/* Visual Item Card Header */}
            <div className={`p-4 bg-gradient-to-r ${rarityStyles.bg} rounded-2xl border ${rarityStyles.border} relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl`}>
              <div className="space-y-2 text-center md:text-left z-10">
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${rarityStyles.text}`}>
                  {rarityStyles.label}
                </span>
                <h2 className="text-xl font-bold font-sans text-white">{item.name}</h2>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  <span className="bg-[#0b0e14]/80 border border-white/10 text-slate-300 font-mono text-[10px] px-2.5 py-0.5 rounded-lg font-bold">
                    {item.exterior}
                  </span>
                  <span className="bg-[#0b0e14]/80 border border-white/10 text-slate-400 font-mono text-[10px] px-2.5 py-0.5 rounded-lg">
                    Paint Index: {item.paintIndex ?? 0}
                  </span>
                  <span className="bg-[#0b0e14]/80 border border-white/10 text-slate-400 font-mono text-[10px] px-2.5 py-0.5 rounded-lg">
                    Seed: {item.paintSeed ?? 'N/A'}
                  </span>
                </div>
              </div>
              <div className="relative z-10 flex flex-col items-center gap-2">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-44 h-32 object-contain drop-shadow-[0_15px_15px_rgba(0,0,0,0.7)]"
                  referrerPolicy="no-referrer"
                />
                <a
                  href={`steam://rungame/730/76561202255233023/+csgo_econ_action_preview%20S76561198082857351A25501869894D7423984185794713735`}
                  className="bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer w-full justify-center"
                >
                  <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  Inspecionar in-game
                </a>
              </div>
            </div>

            {/* Float Wear Value Metric Slider */}
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-3">
              <div className="flex justify-between text-xs text-slate-400">
                <span className="font-semibold">Métrica de Desgaste (Float)</span>
                <span className="font-mono font-bold text-white">{item.floatValue.toFixed(6)}</span>
              </div>
              
              {/* Wear Visual slider timeline */}
              <div className="relative pt-4">
                {/* Visual Condition Segments */}
                <div className="h-2 w-full rounded-full flex overflow-hidden text-[8px] font-mono text-slate-400">
                  <div className="w-[7%] bg-cyan-400 h-full flex items-center justify-center" title="Factory New (0 - 0.07)"></div>
                  <div className="w-[8%] bg-teal-400 h-full flex items-center justify-center" title="Minimal Wear (0.07 - 0.15)"></div>
                  <div className="w-[23%] bg-emerald-500 h-full flex items-center justify-center" title="Field-Tested (0.15 - 0.38)"></div>
                  <div className="w-[7%] bg-yellow-500 h-full flex items-center justify-center" title="Well-Worn (0.38 - 0.45)"></div>
                  <div className="w-[55%] bg-red-500 h-full flex items-center justify-center" title="Battle-Scarred (0.45 - 1.0)"></div>
                </div>

                {/* Float Pointer */}
                <div
                  className="absolute top-2 transition-all duration-300 flex flex-col items-center"
                  style={{ left: `${floatPercent}%`, transform: 'translateX(-50%)' }}
                >
                  <span className="text-[9px] font-bold font-mono bg-cyan-500 text-black px-1 py-0.5 rounded shadow">
                    ▲
                  </span>
                </div>
              </div>

              {/* Slider Labels */}
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>0.00 (FN)</span>
                <span>0.07 (MW)</span>
                <span>0.15 (FT)</span>
                <span>0.38 (WW)</span>
                <span>0.45 (BS)</span>
                <span>1.00</span>
              </div>
            </div>

            {/* Stickers Area (if exists) */}
            {item.stickers && item.stickers.length > 0 && (
              <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                <h4 className="text-xs font-semibold text-slate-400 mb-2">Adesivos Aplicados</h4>
                <div className="grid grid-cols-2 gap-2">
                  {item.stickers.map((st, idx) => (
                    <div key={idx} className="bg-[#0b0e14]/50 border border-white/10 p-2 rounded-lg flex items-center gap-2">
                      <img src={st.image} alt={st.name} className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
                      <div>
                        <div className="text-[10px] font-semibold text-slate-300 truncate w-32" title={st.name}>
                          {st.name}
                        </div>
                        <div className="text-[9px] font-mono text-green-400 font-bold">
                          + R$ {st.price.toLocaleString('pt-BR')} (Valoriza)
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recharts Price History Graph */}
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-white">Histórico de Preços (30 dias)</span>
                </div>
                <span className={`text-[11px] font-mono font-bold flex items-center gap-0.5 ${item.valuationTrend > 0 ? 'text-green-400' : 'text-rose-400'}`}>
                  {item.valuationTrend > 0 ? '+' : ''}{item.valuationTrend}% nesta semana
                </span>
              </div>

              <div className="h-40 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={item.priceHistory}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={9}
                      tickLine={false}
                      domain={['auto', 'auto']}
                      tickFormatter={(v) => `R$ ${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0b0e14', borderColor: '#ffffff1a', borderRadius: '8px' }}
                      labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                      itemStyle={{ color: '#22d3ee', fontSize: '11px', fontWeight: 'bold' }}
                      formatter={(v) => [`R$ ${Number(v).toLocaleString('pt-BR')}`, 'Preço Médio']}
                    />
                    <Area type="monotone" dataKey="price" stroke="#22d3ee" strokeWidth={1.5} fillOpacity={1} fill="url(#colorPrice)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Platform Secure Bot escrow explanation */}
            <div className="bg-cyan-500/5 border border-cyan-500/20 p-4 rounded-xl flex gap-3">
              <ShieldAlert className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <h5 className="font-bold text-slate-200">Como funciona a transação garantida por Bot?</h5>
                <p className="text-slate-400 leading-relaxed">
                  Para evitar golpes de API Steam, o item anunciado já está custodiado na conta do Bot Oficial #104.
                  Ao fechar o leilão ou comprar imediatamente, o item será transferido instantaneamente pelo bot direto para o inventário do comprador de forma 100% automática e transparente.
                </p>
              </div>
            </div>

          </div>

          {/* Right Column: Bid controls, Active Auction details, Live logs */}
          <div className="lg:col-span-5 p-6 space-y-5 flex flex-col justify-between">
            
            {/* Active Auction details info */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono text-slate-500 uppercase tracking-widest font-semibold">Status do Leilão</span>
                {isFlash ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-amber-400 font-mono bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-full">
                    <Flame className="w-3.5 h-3.5" />
                    RELÂMPAGO
                  </span>
                ) : (
                  <span className="text-xs font-mono font-bold text-slate-300">LEILÃO PADRÃO</span>
                )}
              </div>

              {/* Big Auction Numbers */}
              <div className="grid grid-cols-2 gap-3 bg-[#0b0e14] p-4 rounded-xl border border-white/10 text-center relative">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Lance Atual</span>
                  <div className="text-lg font-black text-white font-mono mt-1">
                    R$ {currentBid.toLocaleString('pt-BR')}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Compra Imediata</span>
                  <div className="text-lg font-black text-green-400 font-mono mt-1">
                    R$ {buyNowPrice.toLocaleString('pt-BR')}
                  </div>
                </div>

                <div className="col-span-2 border-t border-white/10 pt-3 mt-1.5">
                  <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Tempo Restante</span>
                  <div className={`text-sm font-bold font-mono mt-0.5 ${isFlash ? 'text-amber-400' : 'text-slate-200'}`}>
                    {timeLeft}
                  </div>
                </div>
              </div>

              {/* Seller Information */}
              <div className="bg-[#0b0e14]/60 p-3 rounded-xl border border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <img
                    src={seller.avatar}
                    alt={seller.username}
                    className="w-8 h-8 rounded-lg object-cover border border-white/10"
                  />
                  <div>
                    <span className="text-[9px] font-mono text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded uppercase font-bold">
                      {seller.reputationBadge}
                    </span>
                    <div className="font-bold text-white mt-0.5">{seller.username}</div>
                  </div>
                </div>
                <div className="text-right text-slate-400">
                  <div className="flex items-center gap-1 font-semibold justify-end">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                    <span>{seller.rating.toFixed(1)}</span>
                  </div>
                  <div className="text-[9px] font-mono text-slate-500">
                    {seller.tradesCompleted} trocas bem-sucedidas
                  </div>
                </div>
              </div>

              {/* Interactive Bidding Form */}
              {!isSteamConnected ? (
                <div className="bg-yellow-500/5 border border-yellow-500/20 p-5 rounded-xl text-center space-y-3.5 my-2">
                  <ShieldAlert className="w-8 h-8 text-yellow-400 mx-auto animate-pulse" />
                  <div>
                    <h4 className="text-xs font-bold text-yellow-400">Autenticação Necessária</h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
                      Conecte sua conta Steam para poder enviar lances ou realizar compras imediatas de forma segura.
                    </p>
                  </div>
                </div>
              ) : (
                buyStatus === 'idle' && (
                  <form onSubmit={handlePlaceBidSubmit} className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-4">
                    <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-cyan-400" />
                      Adicionar Novo Lance
                    </h4>

                    {/* Suggestion Increment buttons */}
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => incrementBid(50)}
                        className="flex-1 bg-white/5 hover:bg-white/10 text-slate-200 text-xs py-1.5 rounded-lg border border-white/10"
                      >
                        + R$ 50
                      </button>
                      <button
                        type="button"
                        onClick={() => incrementBid(200)}
                        className="flex-1 bg-white/5 hover:bg-white/10 text-slate-200 text-xs py-1.5 rounded-lg border border-white/10"
                      >
                        + R$ 200
                      </button>
                      <button
                        type="button"
                        onClick={() => incrementBid(1000)}
                        className="flex-1 bg-white/5 hover:bg-white/10 text-slate-200 text-xs py-1.5 rounded-lg border border-white/10"
                      >
                        + R$ 1.000
                      </button>
                    </div>

                    {/* Numeric Bid Input */}
                    <div className="space-y-1">
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 font-bold text-sm text-slate-400">R$</span>
                        <input
                          type="number"
                          min={currentBid + 1}
                          value={bidAmount}
                          onChange={(e) => setBidAmount(parseInt(e.target.value) || 0)}
                          className="w-full bg-[#0b0e14] border border-white/10 hover:border-white/20 focus:border-cyan-500 rounded-xl py-2 pl-9 pr-4 font-mono text-sm text-white font-bold outline-none"
                        />
                      </div>
                      <div className="text-[10px] text-slate-500 flex justify-between px-1">
                        <span>Mínimo sugerido: R$ {(currentBid + 50).toLocaleString('pt-BR')}</span>
                        <span className="text-green-400">Seu Saldo: R$ {userBalance.toLocaleString('pt-BR')}</span>
                      </div>
                    </div>

                    {/* Proxy Bidding Toggle Panel (Lance Automático) */}
                    <div className="border border-white/10 bg-[#0b0e14]/60 p-3 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-slate-200 flex items-center gap-1">
                            <Zap className="w-4 h-4 text-cyan-400" /> Lance Automático (Proxy)
                          </span>
                          <p className="text-[9px] text-slate-500">
                            Cobrir automaticamente lances de terceiros até seu limite.
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={isProxyActive}
                          onChange={() => setIsProxyActive(!isProxyActive)}
                          className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500 accent-cyan-500 cursor-pointer"
                        />
                      </div>

                      {isProxyActive && (
                        <div className="pt-2 border-t border-white/10">
                          <label className="block text-[9px] uppercase font-mono text-slate-400 font-bold mb-1">
                            Limite máximo do lance automático
                          </label>
                          <div className="relative">
                            <span className="absolute left-3 top-2 font-bold text-xs text-slate-400">R$</span>
                            <input
                              type="number"
                              min={bidAmount + 10}
                              value={proxyLimit}
                              onChange={(e) => setProxyLimit(parseInt(e.target.value) || 0)}
                              className="w-full bg-[#0b0e14] border border-white/10 rounded-lg py-1.5 pl-8 pr-3 font-mono text-xs text-white focus:border-cyan-500 outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {errorMsg && (
                      <div className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs font-semibold text-center">
                        {errorMsg}
                      </div>
                    )}

                    {/* Action submit button */}
                    <button
                      type="submit"
                      className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold py-3 rounded-xl text-xs transition-all tracking-wider uppercase cursor-pointer shadow-lg shadow-cyan-500/20"
                    >
                      Confirmar Novo Lance
                    </button>
                  </form>
                )
              )}

              {/* Escrow processing view (When purchasing) */}
              {buyStatus === 'processing' && (
                <div className="bg-[#0b0e14] border border-white/10 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-cyan-400 flex items-center gap-1.5 animate-pulse">
                      <Flame className="w-4 h-4 text-cyan-500" />
                      PROCESSANDO COMPRA IMEDIATA
                    </h4>
                    <span className="text-[10px] text-slate-500 font-mono">Etapa {activeStep}/3</span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-xs">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${activeStep >= 1 ? 'bg-green-500 text-black' : 'bg-white/10 text-slate-500'}`}>
                        {activeStep > 1 ? <CheckCircle className="w-3.5 h-3.5" /> : '1'}
                      </div>
                      <span className={activeStep >= 1 ? 'text-white font-semibold' : 'text-slate-500'}>
                        Retirando saldo da carteira (R$ {buyNowPrice.toLocaleString('pt-BR')})
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${activeStep >= 2 ? 'bg-green-500 text-black' : 'bg-white/10 text-slate-500'}`}>
                        {activeStep > 2 ? <CheckCircle className="w-3.5 h-3.5" /> : '2'}
                      </div>
                      <span className={activeStep >= 2 ? 'text-white font-semibold' : 'text-slate-500'}>
                        Acionando Bot do Escrow #104 verificado
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${activeStep >= 3 ? 'bg-green-500 text-black' : 'bg-white/10 text-slate-500'}`}>
                        {activeStep > 3 ? <CheckCircle className="w-3.5 h-3.5" /> : '3'}
                      </div>
                      <span className={activeStep >= 3 ? 'text-white font-semibold' : 'text-slate-500'}>
                        Enviando proposta de troca automatizada Steam
                      </span>
                    </div>
                  </div>

                  <div className="h-1 bg-white/10 rounded-full w-full overflow-hidden">
                    <div className="h-full bg-green-500 transition-all duration-1000" style={{ width: `${(activeStep / 3) * 100}%` }}></div>
                  </div>
                </div>
              )}

              {/* Purchase finished successfully feedback */}
              {buyStatus === 'done' && (
                <div className="bg-green-500/10 border border-green-500/25 p-5 rounded-xl text-center space-y-3">
                  <CheckCircle className="w-10 h-10 text-green-400 mx-auto" />
                  <div>
                    <h4 className="text-sm font-bold text-green-400">Skin Adquirida com Sucesso!</h4>
                    <p className="text-slate-400 text-xs leading-relaxed mt-1">
                      A proposta de troca segura foi enviada à sua conta Steam via Bot #104.
                      Abra seu aplicativo Steam Mobile Authenticator para receber o item sem custo extra!
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="bg-green-500 hover:bg-green-400 text-black font-bold py-2 px-4 rounded-lg text-xs"
                  >
                    Entendido
                  </button>
                </div>
              )}

              {/* Instant Buy button */}
              {isSteamConnected && buyStatus === 'idle' && (
                <button
                  type="button"
                  onClick={handleInstantBuyClick}
                  className="w-full bg-[#0b0e14] hover:bg-[#1a1f2e] border border-white/10 text-green-400 font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all hover:border-green-500/30 cursor-pointer group"
                >
                  <DollarSign className="w-4 h-4 text-green-400" />
                  Comprar Imediatamente por R$ {buyNowPrice.toLocaleString('pt-BR')}
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-1 transition-transform" />
                </button>
              )}
            </div>

            {/* Bids Log Timeline Panel */}
            <div className="space-y-2.5">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold block">
                Histórico Transparente de Lances ({bids.length})
              </span>
              <div className="bg-[#0b0e14]/50 rounded-xl border border-white/10 p-2.5 max-h-40 overflow-y-auto space-y-2">
                {bids.slice().reverse().map((b, idx) => (
                  <div key={b.id || idx} className="flex justify-between items-center text-xs p-1.5 rounded hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-2">
                      <img src={b.bidderAvatar} alt={b.bidderName} className="w-5 h-5 rounded-md object-cover border border-white/10" />
                      <div>
                        <div className="font-semibold text-slate-200 flex items-center gap-1">
                          {b.bidderName}
                          {b.isProxy && (
                            <span className="text-[8px] bg-cyan-500/15 text-cyan-400 px-1 rounded uppercase font-bold tracking-wider font-mono">
                              Proxy
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono">
                          {new Date(b.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-cyan-400">
                      R$ {b.amount.toLocaleString('pt-BR')}
                    </span>
                  </div>
                ))}
                {bids.length === 0 && (
                  <div className="text-slate-500 text-center py-4 text-xs">
                    Nenhum lance efetuado ainda. Seja o primeiro!
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
