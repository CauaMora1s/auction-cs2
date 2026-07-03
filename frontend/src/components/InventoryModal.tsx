import React, { useState } from 'react';
import { RefreshCw, DollarSign, Clock, Star, Flame, Shield, HelpCircle, CheckCircle, Smartphone, AlertCircle, ArrowRight, Zap, Check } from 'lucide-react';
import { SteamInventoryItem, Auction } from '../types';
import { steamInventory } from '../data';

interface InventoryModalProps {
  isSteamConnected: boolean;
  onConnectSteam: () => void;
  onAddAuction: (newAuction: Auction) => void;
  userBalance: number;
  onDeductBalance: (amount: number) => void;
  userInventory: SteamInventoryItem[];
  isLoadingInventory: boolean;
}

export default function InventoryModal({
  isSteamConnected,
  onConnectSteam,
  onAddAuction,
  userBalance,
  onDeductBalance,
  userInventory,
  isLoadingInventory
}: InventoryModalProps) {
  const [selectedItem, setSelectedItem] = useState<SteamInventoryItem | null>(null);
  const [startingPrice, setStartingPrice] = useState('');
  const [buyNowPrice, setBuyNowPrice] = useState('');
  const [duration, setDuration] = useState('12h');
  const [highlight, setHighlight] = useState(false);
  
  // Deposit flow state
  const [depositStep, setDepositStep] = useState<'idle' | 'steam_api' | 'bot_offer' | 'mobile_auth' | 'success'>('idle');
  const [progressLog, setProgressLog] = useState<string[]>([]);
  const [mobileAuthorized, setMobileAuthorized] = useState(false);

  const handleSelectSkin = (skin: SteamInventoryItem) => {
    setSelectedItem(skin);
    setStartingPrice(Math.round(skin.suggestedPrice * 0.85).toString());
    setBuyNowPrice(Math.round(skin.suggestedPrice * 1.15).toString());
    setHighlight(false);
  };

  const startDepositFlow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setDepositStep('steam_api');
    setProgressLog(['[SYSTEM] Inicializando API de Comunicação Steam...']);

    // Step 1: Steam API
    setTimeout(() => {
      setProgressLog((prev) => [...prev, '[SUCCESS] Inventário verificado. Metadados e hash do item válidos.']);
      setDepositStep('bot_offer');
      setProgressLog((prev) => [...prev, '[SYSTEM] Criando Proposta de Troca segura com Bot Oficial do Leilão #104...']);
      
      // Step 2: Bot Trade Offer
      setTimeout(() => {
        setProgressLog((prev) => [...prev, '[SUCCESS] Proposta de Troca criada. Token seguro de Autenticação associado.']);
        setDepositStep('mobile_auth');
        setProgressLog((prev) => [...prev, '[PENDING] Aguardando confirmação manual no seu Authenticator (Steam Guard/SDA)...']);
      }, 1500);
    }, 1500);
  };

  const handleMobileApprove = () => {
    if (depositStep !== 'mobile_auth' || !selectedItem) return;

    setMobileAuthorized(true);
    setProgressLog((prev) => [...prev, '[SUCCESS] Usuário confirmou troca no aplicativo Steam Guard Mobile.']);
    setProgressLog((prev) => [...prev, '[SYSTEM] Bot recebendo e custodiando o item em depósito seguro...']);

    setTimeout(() => {
      // Calculate Highlight fee
      const fee = highlight ? 10 : 0;
      if (fee > 0) {
        onDeductBalance(fee);
      }

      // Build active auction item
      const isFlash = duration === '5m' || duration === '10m';
      const durationMin = duration === '5m' ? 5 : duration === '10m' ? 10 : undefined;
      const hours = duration === '12h' ? 12 : duration === '24h' ? 24 : duration === '3d' ? 72 : 0;
      
      const newAuction: Auction = {
        id: `auc-new-${Date.now()}`,
        item: {
          id: selectedItem.id,
          name: selectedItem.name,
          type: selectedItem.type,
          rarity: selectedItem.rarity,
          exterior: selectedItem.exterior,
          floatValue: selectedItem.floatValue,
          imageUrl: selectedItem.imageUrl,
          stickers: selectedItem.stickers,
          valuationTrend: 1.2,
          priceHistory: [
            { date: '15/06', price: selectedItem.suggestedPrice - 200 },
            { date: '20/06', price: selectedItem.suggestedPrice - 100 },
            { date: '25/06', price: selectedItem.suggestedPrice },
          ]
        },
        seller: {
          username: 'Gaules_Classic',
          avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=80',
          tradesCompleted: 42,
          rating: 4.9,
          reputationBadge: 'Confiável'
        },
        startingPrice: parseFloat(startingPrice),
        buyNowPrice: parseFloat(buyNowPrice),
        currentBid: parseFloat(startingPrice),
        bids: [],
        endTime: new Date(Date.now() + (isFlash ? (durationMin || 5) * 60 * 1000 : hours * 60 * 60 * 1000)).toISOString(),
        isFlash,
        flashDurationMinutes: durationMin,
        isHighlighted: highlight,
        status: 'active',
        watchlistCount: 1
      };

      onAddAuction(newAuction);
      setDepositStep('success');
      setProgressLog((prev) => [...prev, '[SUCCESS] Custódia validada pelo Bot. Leilão publicado com sucesso!']);
    }, 2000);
  };

  const handleReset = () => {
    setSelectedItem(null);
    setDepositStep('idle');
    setMobileAuthorized(false);
    setProgressLog([]);
  };

  return (
    <div className="bg-[#1a1f2e] border border-white/10 rounded-2xl p-6 text-slate-100 shadow-2xl backdrop-blur-md">
      <div className="border-b border-white/10 pb-4 mb-6 flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-white">Vender Skins do seu Inventário</h2>
          <p className="text-xs text-slate-400 mt-1">
            Simule o carregamento do seu inventário Steam e anuncie skins em leilões relâmpago ou padrão de forma 100% segura.
          </p>
        </div>
        <button
          onClick={handleReset}
          className="bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Atualizar Inventário
        </button>
      </div>

      {!isSteamConnected ? (
        <div className="py-12 text-center max-w-md mx-auto space-y-4">
          <div className="bg-cyan-500/10 p-4 rounded-full w-14 h-14 flex items-center justify-center mx-auto border border-cyan-500/20">
            <Smartphone className="w-6 h-6 text-cyan-500" />
          </div>
          <h3 className="text-base font-bold text-white">Conecte sua conta Steam</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Para ler seu inventário, sugerir preços e realizar os leilões em ambiente seguro (Anti-Scam), conecte sua conta Steam com um clique.
          </p>
          <button
            onClick={onConnectSteam}
            className="bg-gradient-to-r from-cyan-400 to-teal-400 text-black font-bold px-6 py-2.5 rounded-xl text-xs shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            Conectar com a Steam
          </button>
        </div>
      ) : depositStep === 'idle' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Inventory Grid List */}
          <div className="lg:col-span-7 space-y-3">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold block">
              Seu Inventário Steam ({userInventory.length} itens)
            </span>
            
            {isLoadingInventory ? (
              <div className="py-20 text-center space-y-3">
                <RefreshCw className="w-8 h-8 text-cyan-500 mx-auto animate-spin" />
                <p className="text-xs text-slate-400 font-medium">Buscando inventário em tempo real na Steam...</p>
              </div>
            ) : userInventory.length === 0 ? (
              <div className="py-20 text-center border border-white/5 bg-[#0b0e14]/50 rounded-xl space-y-3">
                <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-xs text-slate-400 font-medium">Nenhuma skin comercializável encontrada no seu inventário.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[460px] overflow-y-auto pr-1">
                {userInventory.map((skin) => (
                  <div
                    key={skin.id}
                    onClick={() => handleSelectSkin(skin)}
                    className={`bg-[#0b0e14]/50 hover:bg-[#0b0e14]/80 border p-3 rounded-xl cursor-pointer transition-all flex flex-col justify-between gap-2.5 ${
                      selectedItem?.id === skin.id
                        ? 'border-cyan-500 bg-cyan-500/5 shadow-inner'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex justify-between items-start text-[9px] font-mono">
                      <span className="bg-[#0b0e14] px-1.5 py-0.5 rounded text-slate-300 font-bold border border-white/5">{skin.exterior}</span>
                      <span className="text-slate-500 font-semibold">{skin.floatValue.toFixed(4)}</span>
                    </div>

                    <img
                      src={skin.imageUrl}
                      alt={skin.name}
                      className="h-16 w-full object-contain drop-shadow-[0_8px_8px_rgba(0,0,0,0.5)] my-1 relative z-10"
                      referrerPolicy="no-referrer"
                    />

                    <div className="text-left space-y-1">
                      <div className="text-[10px] font-bold text-slate-200 truncate">{skin.name}</div>
                      <div className="text-[9px] font-mono text-slate-400">R$ {skin.suggestedPrice.toLocaleString('pt-BR')}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Listing Creation Form */}
          <div className="lg:col-span-5 bg-[#0b0e14]/50 border border-white/10 p-5 rounded-2xl backdrop-blur-sm">
            {selectedItem ? (
              <form onSubmit={startDepositFlow} className="space-y-4">
                <div className="border-b border-white/10 pb-3 mb-3 flex items-center gap-3">
                  <img
                    src={selectedItem.imageUrl}
                    alt={selectedItem.name}
                    className="w-12 h-10 object-contain drop-shadow"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h3 className="text-xs font-bold text-white">{selectedItem.name}</h3>
                    <p className="text-[10px] font-mono text-slate-400">
                      Preço Sugerido: <strong className="text-green-400">R$ {selectedItem.suggestedPrice.toLocaleString('pt-BR')}</strong>
                    </p>
                  </div>
                </div>

                {/* Base Starting Price input */}
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-400 font-bold mb-1">
                    Preço Inicial do Leilão (R$)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-bold">R$</span>
                    <input
                      type="number"
                      required
                      value={startingPrice}
                      onChange={(e) => setStartingPrice(e.target.value)}
                      className="w-full bg-[#0b0e14] border border-white/10 focus:border-cyan-500 rounded-lg py-2 pl-8 pr-3 text-xs font-mono font-bold text-white outline-none"
                    />
                  </div>
                  <p className="text-[9px] text-slate-500 mt-1">Geralmente, 80-90% do valor de mercado para atrair mais lances.</p>
                </div>

                {/* Buy Now instant price input */}
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-400 font-bold mb-1">
                    Preço de Compra Imediata (R$)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-bold">R$</span>
                    <input
                      type="number"
                      required
                      value={buyNowPrice}
                      onChange={(e) => setBuyNowPrice(e.target.value)}
                      className="w-full bg-[#0b0e14] border border-white/10 focus:border-cyan-500 rounded-lg py-2 pl-8 pr-3 text-xs font-mono font-bold text-white outline-none"
                    />
                  </div>
                  <p className="text-[9px] text-slate-500 mt-1">Encerra o leilão instantaneamente se alguém atingir este valor.</p>
                </div>

                {/* Auction Duration Choice */}
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-400 font-bold mb-1">
                    Duração do Leilão
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[
                      { val: '5m', tag: '5m', icon: Zap },
                      { val: '10m', tag: '10m', icon: Zap },
                      { val: '12h', tag: '12 Horas' },
                      { val: '24h', tag: '24 Horas' },
                      { val: '3d', tag: '3 Dias' }
                    ].map((d) => (
                      <button
                        type="button"
                        key={d.val}
                        onClick={() => setDuration(d.val)}
                        className={`text-[10px] py-2 rounded-lg font-bold border flex items-center justify-center gap-1 transition-all text-center cursor-pointer ${
                          duration === d.val
                            ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400'
                            : 'bg-[#0b0e14] border-white/10 text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {d.icon && <d.icon className="w-3.5 h-3.5 text-cyan-400" />}
                        {d.tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Monetization: Highlight listing check */}
                <div className="border border-white/10 bg-[#0b0e14]/50 p-3 rounded-lg space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> Destacar Leilão (+ R$ 10,00)
                    </label>
                    <input
                      type="checkbox"
                      checked={highlight}
                      onChange={() => setHighlight(!highlight)}
                      className="w-4 h-4 text-cyan-500 focus:ring-cyan-500 accent-cyan-500 cursor-pointer"
                    />
                  </div>
                  <p className="text-[9px] text-slate-500">
                    Sua skin ganhará destaque visual dourado e ficará no topo da listagem para atrair até 3x mais lances.
                  </p>
                </div>

                {/* Fee estimation */}
                <div className="bg-[#0b0e14] p-3 rounded-lg border border-white/10 space-y-1 text-[11px] text-slate-400 font-mono">
                  <div className="flex justify-between">
                    <span>Taxa de destaque:</span>
                    <span className={highlight ? 'text-amber-400 font-bold' : ''}>R$ {highlight ? '10,00' : '0,00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Comissão da plataforma (SÓ se vender):</span>
                    <span className="text-green-400">5%</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-white/10 font-bold text-slate-200">
                    <span>Seu Saldo atual:</span>
                    <span>R$ {userBalance.toLocaleString('pt-BR')}</span>
                  </div>
                </div>

                {highlight && userBalance < 10 && (
                  <div className="p-2 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-[10px] font-semibold text-center">
                    Saldo insuficiente para pagar a taxa de destaque de R$ 10,00.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={highlight && userBalance < 10}
                  className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/20"
                >
                  Continuar com Depósito Seguro
                </button>
              </form>
            ) : (
              <div className="py-20 text-center text-slate-500 text-xs">
                Selecione uma skin do seu inventário ao lado para começar o anúncio.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* BOT DEPOSIT WORKFLOW STEPS INTERACTIVE SIMULATION */
        <div className="max-w-xl mx-auto bg-[#1a1f2e] border border-white/10 p-6 rounded-2xl space-y-6">
          <div className="text-center space-y-2 border-b border-white/10 pb-4">
            <h3 className="text-lg font-bold text-cyan-400 flex items-center justify-center gap-2">
              <Shield className="w-5 h-5 text-cyan-400" />
              Depósito de Custódia via Escrow Bot
            </h3>
            <p className="text-xs text-slate-400">
              Para evitar fraude e golpes API Steam, os itens ficam sob custódia do Bot Oficial durante o leilão.
            </p>
          </div>

          {/* Interactive Steps display */}
          <div className="space-y-4">
            {/* Step 1 */}
            <div className={`flex items-center gap-3 p-3 rounded-xl border text-xs ${
              depositStep === 'steam_api' ? 'border-cyan-500/30 bg-cyan-500/5 text-white' : 'border-white/10 bg-[#0b0e14]/20 text-slate-400'
            }`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono ${
                depositStep !== 'steam_api' && depositStep !== 'idle' ? 'bg-green-500 text-black' : 'bg-cyan-500/20 text-cyan-400'
              }`}>
                {depositStep !== 'steam_api' && depositStep !== 'idle' ? <Check className="w-3.5 h-3.5" /> : '1'}
              </div>
              <div className="flex-1">
                <span className="font-bold">Comunicação e validação Steam API</span>
                <p className="text-[10px] text-slate-500">Lendo metadados do item e confirmando segurança da conta.</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className={`flex items-center gap-3 p-3 rounded-xl border text-xs ${
              depositStep === 'bot_offer' ? 'border-cyan-500/30 bg-cyan-500/5 text-white' : 'border-white/10 bg-[#0b0e14]/20 text-slate-400'
            }`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono ${
                depositStep !== 'steam_api' && depositStep !== 'bot_offer' && depositStep !== 'idle' ? 'bg-green-500 text-black' : 'bg-white/5 text-slate-400'
              }`}>
                {depositStep !== 'steam_api' && depositStep !== 'bot_offer' && depositStep !== 'idle' ? <Check className="w-3.5 h-3.5" /> : '2'}
              </div>
              <div className="flex-1">
                <span className="font-bold">Criando Trade Offer com Bot #104 (Verificado)</span>
                <p className="text-[10px] text-slate-500">Enviando proposta de custódia transparente do item.</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className={`flex items-center gap-3 p-3 rounded-xl border text-xs ${
              depositStep === 'mobile_auth' ? 'border-cyan-500/30 bg-cyan-500/5 text-white' : 'border-white/10 bg-[#0b0e14]/20 text-slate-400'
            }`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono ${
                mobileAuthorized ? 'bg-green-500 text-black' : 'bg-white/5 text-slate-400'
              }`}>
                {mobileAuthorized ? <Check className="w-3.5 h-3.5" /> : '3'}
              </div>
              <div className="flex-1">
                <span className="font-bold">Confirmação no Mobile Authenticator (Ação Necessária)</span>
                <p className="text-[10px] text-slate-500">Aprove a proposta enviada para o seu celular com segurança.</p>
              </div>
            </div>
          </div>

          {/* System Console Logs Box */}
          <div className="bg-[#0b0e14] border border-white/10 p-3 rounded-xl font-mono text-[10px] text-slate-400 space-y-1 h-32 overflow-y-auto">
            {progressLog.map((log, idx) => (
              <div key={idx} className={log.includes('[SUCCESS]') ? 'text-green-400' : log.includes('[PENDING]') ? 'text-amber-400' : 'text-slate-500'}>
                {log}
              </div>
            ))}
          </div>

          {/* User Confirmation action emulator */}
          {depositStep === 'mobile_auth' && !mobileAuthorized && (
            <div className="bg-cyan-500/10 border border-cyan-500/20 p-4 rounded-xl flex flex-col sm:flex-row items-center gap-4 justify-between animate-fade-in">
              <div className="flex gap-2 items-center">
                <Smartphone className="w-8 h-8 text-cyan-400 shrink-0" />
                <div className="text-left text-xs">
                  <span className="font-bold text-white">Aprovação Simulado Steam Guard</span>
                  <p className="text-slate-400">Clique para aprovar a troca no aplicativo móvel fictício.</p>
                </div>
              </div>
              <button
                onClick={handleMobileApprove}
                className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-2.5 px-4 rounded-xl text-xs shadow-lg shadow-cyan-500/20 cursor-pointer whitespace-nowrap flex items-center gap-1"
              >
                Aprovar no Celular (SDA)
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Success screen */}
          {depositStep === 'success' && (
            <div className="bg-green-500/10 border border-green-500/20 p-5 rounded-xl text-center space-y-4 animate-fade-in">
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto" />
              <div>
                <h4 className="text-sm font-bold text-green-400">Leilão Criado com Sucesso!</h4>
                <p className="text-slate-400 text-xs leading-relaxed mt-1">
                  Seu item foi validado pelo Bot Oficial #104 e já está listado para leilão na página principal. Boa venda!
                </p>
              </div>
              <button
                onClick={handleReset}
                className="bg-green-500 hover:bg-green-400 text-black font-bold py-2 px-6 rounded-xl text-xs cursor-pointer"
              >
                Anunciar Outro Item
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
