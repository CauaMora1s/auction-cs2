import React, { useState } from 'react';
import { Gavel, ShieldCheck, HelpCircle, Flame, User, LogIn, PlusCircle, ArrowUpRight, DollarSign } from 'lucide-react';
import { platformStats } from '../data';

interface HeaderProps {
  isSteamConnected: boolean;
  onConnectSteam: () => void;
  onDisconnectSteam: () => void;
  userBalance: number;
  onAddBalance: (amount: number) => void;
  onWithdrawBalance: (amount: number) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  steamUsername?: string;
  steamAvatar?: string;
}

export default function Header({
  isSteamConnected,
  onConnectSteam,
  onDisconnectSteam,
  userBalance,
  onAddBalance,
  onWithdrawBalance,
  activeTab,
  setActiveTab,
  steamUsername,
  steamAvatar
}: HeaderProps) {
  const [showBalanceDropdown, setShowBalanceDropdown] = useState(false);
  const [addAmount, setAddAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(addAmount);
    if (!isNaN(val) && val > 0) {
      onAddBalance(val);
      setAddAmount('');
      setShowAddModal(false);
    }
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(withdrawAmount);
    if (!isNaN(val) && val > 0 && val <= userBalance) {
      onWithdrawBalance(val);
      setWithdrawAmount('');
      setShowWithdrawModal(false);
    }
  };

  return (
    <header className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-40 text-slate-100">
      {/* Top Stats Ticker */}
      <div className="bg-white/5 border-b border-white/10 py-1.5 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-xs text-slate-400 font-mono">
          <div className="flex gap-6">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              LEILÕES ATIVOS: <strong className="text-white">{platformStats.totalListings}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              USUÁRIOS ONLINE: <strong className="text-white">{platformStats.activeBidders.toLocaleString()}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              VOLUME (24H): <strong className="text-green-400">R$ {platformStats.volume24h.toLocaleString('pt-BR')}</strong>
            </span>
          </div>
          <div className="flex items-center gap-4 text-cyan-400 font-semibold text-[11px]">
            <span className="flex items-center gap-1 animate-bounce">
              <Flame className="w-3.5 h-3.5" />
              LEILÕES RELÂMPAGO ATIVOS AGORA
            </span>
          </div>
        </div>
      </div>

      {/* Main Nav Header */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('auctions')}>
          <div className="w-10 h-10 bg-cyan-500 rounded flex items-center justify-center font-bold italic text-black shadow-lg shadow-cyan-500/20">
            CS
          </div>
          <div>
            <h1 className="text-xl font-bold font-sans tracking-tight text-white uppercase">
              Auction.Net
            </h1>
            <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Plataforma Segura de Leilões</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap items-center justify-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
          <button
            onClick={() => setActiveTab('auctions')}
            className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg transition-all ${
              activeTab === 'auctions'
                ? 'bg-cyan-500 text-black font-semibold shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            Leilões Ativos
          </button>
          <button
            onClick={() => setActiveTab('sell')}
            className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg transition-all ${
              activeTab === 'sell'
                ? 'bg-cyan-500 text-black font-semibold shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            Vender Skins
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'security'
                ? 'bg-cyan-500 text-black font-semibold shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Bot Escrow Seguro
          </button>
          <button
            onClick={() => setActiveTab('monetization')}
            className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg transition-all ${
              activeTab === 'monetization'
                ? 'bg-cyan-500 text-black font-semibold shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            Monetização & Viral
          </button>
        </nav>

        {/* Steam Authenticator Integration Area */}
        <div className="flex items-center gap-3">
          {isSteamConnected ? (
            <div className="flex items-center gap-3">
              {/* Wallet Info */}
              <div className="relative">
                <button
                  onClick={() => setShowBalanceDropdown(!showBalanceDropdown)}
                  className="bg-white/5 border border-white/10 hover:bg-[#2a2e38] rounded-xl px-3.5 py-1.5 flex items-center gap-2 text-sm transition-all shadow-inner cursor-pointer"
                >
                  <DollarSign className="w-4 h-4 text-green-400" />
                  <div className="text-left">
                    <div className="text-[9px] text-slate-500 uppercase font-mono">Carteira</div>
                    <div className="text-xs font-bold text-white">
                      R$ {userBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <PlusCircle className="w-4 h-4 text-cyan-400 ml-1.5 hover:text-cyan-300 transition-colors" />
                </button>

                {/* Wallet Balance Dropdown Menu */}
                {showBalanceDropdown && (
                  <div className="absolute right-0 mt-2 w-56 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl p-3 z-50 text-xs animate-fade-in">
                    <p className="text-slate-400 mb-3 font-semibold text-center border-b border-white/10 pb-2">Gerenciar Saldo</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          setShowAddModal(true);
                          setShowBalanceDropdown(false);
                        }}
                        className="bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/30 font-medium py-2 px-3 rounded-lg text-center transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        Depositar
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => {
                          setShowWithdrawModal(true);
                          setShowBalanceDropdown(false);
                        }}
                        className="bg-[#171a21] hover:bg-[#2a2e38] text-slate-200 font-medium py-2 px-3 rounded-lg text-center transition-all cursor-pointer border border-white/10"
                      >
                        Sacar
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Info */}
              <div 
                onClick={onDisconnectSteam}
                className="flex items-center gap-2.5 bg-white/5 border border-white/10 py-1.5 pl-2.5 pr-3.5 rounded-xl cursor-pointer hover:bg-red-500/10 hover:border-red-500/30 transition-all group"
                title="Clique para Desconectar"
              >
                <img
                  src={steamAvatar || "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=80&auto=format&fit=crop&q=80"}
                  alt="Steam User Avatar"
                  className="w-8 h-8 rounded-lg border border-cyan-500/30 object-cover group-hover:border-red-500/50"
                />
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-bold text-white group-hover:text-red-400 transition-colors">
                    {steamUsername || "Gaules_Classic"}
                  </div>
                  <div className="text-[9px] text-green-400 font-mono flex items-center gap-1 group-hover:hidden">
                    <span className="w-1 h-1 rounded-full bg-green-400 animate-ping"></span>
                    Steam Conectado
                  </div>
                  <div className="text-[9px] text-red-400 font-mono items-center gap-1 hidden group-hover:flex">
                    Desconectar
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={onConnectSteam}
              className="bg-cyan-500 hover:bg-cyan-400 text-black transition-all duration-300 font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-cyan-500/20 flex items-center gap-2 cursor-pointer border border-cyan-400/30 text-sm transform active:scale-95"
            >
              <LogIn className="w-4 h-4 stroke-[2.5]" />
              Conectar conta Steam
            </button>
          )}
        </div>
      </div>

      {/* Add Balance Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0e14]/80 backdrop-blur-sm p-4">
          <div className="bg-[#1a1f2e] border border-white/10 rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <DollarSign className="text-green-400 w-5 h-5" />
              Adicionar Saldo (Simulado)
            </h3>
            <p className="text-slate-400 text-xs mb-4">
              Simule a adição de saldo fictício para dar lances ou usar a opção de Compra Imediata no leilão.
            </p>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-400 text-[11px] uppercase font-mono mb-1">Valor (R$)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 font-bold text-sm">R$</span>
                  <input
                    type="number"
                    min="1"
                    placeholder="100,00"
                    value={addAmount}
                    onChange={(e) => setAddAmount(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-white font-mono focus:border-cyan-500 outline-none text-sm"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-white/5 hover:bg-[#2a2e38] border border-white/10 text-slate-300 py-2.5 rounded-lg text-xs font-semibold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-green-500 hover:bg-green-400 text-black py-2.5 rounded-lg text-xs font-bold transition-all"
                >
                  Confirmar Depósito
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Withdraw Balance Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0e14]/80 backdrop-blur-sm p-4">
          <div className="bg-[#1a1f2e] border border-white/10 rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <ArrowUpRight className="text-cyan-400 w-5 h-5" />
              Sacar Saldo (Simulado)
            </h3>
            <p className="text-slate-400 text-xs mb-4">
              Simule o resgate do seu saldo disponível acumulado por vendas ou depósito.
            </p>
            <div className="bg-[#0b0e14] p-3 rounded-lg border border-white/10 text-center mb-4">
              <span className="text-slate-500 text-xs block font-mono">SALDO DISPONÍVEL</span>
              <span className="text-green-400 font-mono font-bold text-lg">
                R$ {userBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-400 text-[11px] uppercase font-mono mb-1 font-semibold">Valor a Sacar (R$)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 font-bold text-sm">R$</span>
                  <input
                    type="number"
                    min="1"
                    max={userBalance}
                    placeholder="100,00"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-white font-mono focus:border-cyan-500 outline-none text-sm"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="flex-1 bg-white/5 border border-white/10 hover:bg-[#2a2e38] text-slate-300 py-2.5 rounded-lg text-xs font-semibold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black py-2.5 rounded-lg text-xs font-bold transition-all"
                >
                  Confirmar Saque (PIX)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
