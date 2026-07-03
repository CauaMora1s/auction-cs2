import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SidebarFilters from './components/SidebarFilters';
import SkinCard from './components/SkinCard';
import AuctionDetailsModal from './components/AuctionDetailsModal';
import InventoryModal from './components/InventoryModal';
import SecurityFlow from './components/SecurityFlow';
import MonetizationAndViral from './components/MonetizationAndViral';
import { initialAuctions, mockAvatars } from './data';
import { Auction, Bid, SteamInventoryItem } from './types';
import { Flame, Star, ShieldCheck, Heart, TrendingUp, Sparkles, Bell, DollarSign, Zap, CheckCircle, PartyPopper, Rocket, Plug, Wallet, RefreshCw } from 'lucide-react';

export default function App() {
  const [isSteamConnected, setIsSteamConnected] = useState(!!localStorage.getItem('steam_token'));
  const [userBalance, setUserBalance] = useState(4250);
  const [activeTab, setActiveTab] = useState('auctions');
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [selectedAuction, setSelectedAuction] = useState<Auction | null>(null);
  const [watchlist, setWatchlist] = useState<Set<string>>(new Set(['auc-1', 'auc-3']));
  const [isLoading, setIsLoading] = useState(true);

  const fetchAuctions = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/auctions');
      if (response.ok) {
        const data = await response.json();
        setAuctions(data);
        
        // Atualiza o leilão selecionado na modal se estiver aberto
        setSelectedAuction((prev) => {
          if (!prev) return null;
          const updated = data.find((a: Auction) => a.id === prev.id);
          return updated || null;
        });
      }
    } catch (error) {
      console.error("Erro ao carregar leilões do backend:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const [steamUser, setSteamUser] = useState<{ username: string; avatar: string } | null>(() => {
    const cachedName = localStorage.getItem('steam_username');
    const cachedAvatar = localStorage.getItem('steam_avatar');
    return cachedName && cachedAvatar ? { username: cachedName, avatar: cachedAvatar } : null;
  });
  const [userInventory, setUserInventory] = useState<SteamInventoryItem[]>([]);
  const [isLoadingInventory, setIsLoadingInventory] = useState(false);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('steam_token') || ''}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUserBalance(data.balance);
        setSteamUser({ username: data.username, avatar: data.avatar });
        localStorage.setItem('steam_username', data.username);
        localStorage.setItem('steam_avatar', data.avatar);
      } else if (response.status === 401) {
        handleDisconnectSteam();
      }
    } catch (error) {
      console.error("Erro ao carregar perfil do usuário:", error);
    }
  };

  const fetchUserInventory = async () => {
    setIsLoadingInventory(true);
    try {
      const response = await fetch('http://localhost:8080/api/user/inventory', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('steam_token') || ''}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUserInventory(data);
      }
    } catch (error) {
      console.error("Erro ao carregar inventário da Steam:", error);
    } finally {
      setIsLoadingInventory(false);
    }
  };

  const handleDisconnectSteam = () => {
    localStorage.removeItem('steam_token');
    localStorage.removeItem('steam_username');
    localStorage.removeItem('steam_avatar');
    setIsSteamConnected(false);
    setSteamUser(null);
    setUserInventory([]);
    showToast(<span className="flex items-center gap-1.5"><Plug className="w-3.5 h-3.5 text-red-500 shrink-0" /> Conta Steam desconectada.</span>);
    fetchAuctions();
  };

  const handleAddBalance = async (amount: number) => {
    try {
      const response = await fetch('http://localhost:8080/api/user/balance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('steam_token') || ''}`
        },
        body: JSON.stringify({ amount, action: 'deposit' })
      });
      if (response.ok) {
        const data = await response.json();
        setUserBalance(data.balance);
        showToast(<span className="flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5 text-green-500 shrink-0" /> R$ {amount.toLocaleString('pt-BR')} adicionados à sua carteira!</span>);
      }
    } catch (error) {
      console.error("Erro ao adicionar saldo:", error);
    }
  };

  const handleWithdrawBalance = async (amount: number) => {
    try {
      const response = await fetch('http://localhost:8080/api/user/balance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('steam_token') || ''}`
        },
        body: JSON.stringify({ amount, action: 'withdraw' })
      });
      if (response.ok) {
        const data = await response.json();
        setUserBalance(data.balance);
        showToast(<span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-green-400 shrink-0" /> Saque de R$ {amount.toLocaleString('pt-BR')} enviado para processamento PIX!</span>);
      } else {
        const err = await response.json();
        showToast(<span className="text-red-400">Erro ao sacar: {err.error}</span>);
      }
    } catch (error) {
      console.error("Erro ao sacar saldo:", error);
    }
  };

  useEffect(() => {
    // Verificar se há token e perfil vindo do callback de autenticação da Steam
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const username = urlParams.get('username');
    const avatar = urlParams.get('avatar');
    const balance = urlParams.get('balance');

    if (token) {
      localStorage.setItem('steam_token', token);
      setIsSteamConnected(true);
      if (username) localStorage.setItem('steam_username', username);
      if (avatar) localStorage.setItem('steam_avatar', avatar);
      if (username && avatar) {
        setSteamUser({ username, avatar });
      }
      if (balance) {
        setUserBalance(parseFloat(balance));
      }
      
      showToast(<span className="flex items-center gap-1.5"><Plug className="w-3.5 h-3.5 text-green-500 shrink-0" /> Olá, {username || 'Usuário'}! Conectado via Steam com sucesso.</span>);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    
    fetchAuctions();

    if (localStorage.getItem('steam_token') || token) {
      fetchUserProfile();
      fetchUserInventory();
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'sell' && isSteamConnected) {
      fetchUserInventory();
    }
  }, [activeTab, isSteamConnected]);

  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    rarity: 'all',
    exterior: 'all',
    auctionType: 'all',
    sortBy: 'ending-soon'
  });

  // Simple Notification Toast State
  const [toast, setToast] = useState<{ message: React.ReactNode; visible: boolean }>({ message: '', visible: false });

  const showToast = (message: React.ReactNode) => {
    setToast({ message, visible: true });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 5000);
  };

  // O simulador de lances em background foi removido para utilizar lances reais da API do backend.

  // Handle manual bidding from user calling API
  const handlePlaceBid = async (auctionId: string, amount: number, isProxy: boolean) => {
    try {
      const response = await fetch(`http://localhost:8080/api/auctions/${auctionId}/bids`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('steam_token') || ''}`
        },
        body: JSON.stringify({
          bidderName: 'Gaules_Classic',
          bidderAvatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=80',
          amount,
          isProxy
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        showToast(<span className="text-red-400">Erro: {errData.error}</span>);
        return;
      }

      showToast(<span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> Seu lance de R$ {amount.toLocaleString('pt-BR')} foi enviado e validado!</span>);
      await fetchAuctions();
    } catch (error) {
      console.error("Erro ao enviar lance:", error);
      showToast(<span className="text-red-400">Falha ao se conectar com o servidor.</span>);
    }
  };

  // Handle instant buy purchase calling API
  const handleInstantBuy = async (auctionId: string) => {
    const target = auctions.find((a) => a.id === auctionId);
    if (!target) return;

    try {
      const response = await fetch(`http://localhost:8080/api/auctions/${auctionId}/buyout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('steam_token') || ''}`
        }
      });

      if (!response.ok) {
        showToast(<span className="text-red-400">Falha ao comprar item.</span>);
        return;
      }

      setUserBalance((prev) => Math.max(0, prev - target.buyNowPrice));
      showToast(<span className="flex items-center gap-1.5"><PartyPopper className="w-3.5 h-3.5 text-purple-500 shrink-0" /> Parabéns! Você comprou imediatamente a skin {target.item.name}!</span>);
      
      await fetchAuctions();
      setSelectedAuction(null);
    } catch (error) {
      console.error("Erro ao realizar compra imediata:", error);
      showToast(<span className="text-red-400">Erro ao realizar compra imediata.</span>);
    }
  };

  // Toggle watchlist favorites
  const handleToggleWatch = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWatchlist((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast(`Removido da sua lista de observação.`);
      } else {
        next.add(id);
        showToast(`Adicionado à sua lista de observação!`);
      }
      return next;
    });
  };

  // Append newly created auction from selling tab calling API
  const handleAddAuction = async (newAuction: Auction) => {
    try {
      const durationMs = new Date(newAuction.endTime).getTime() - Date.now();
      const durationMinutes = Math.max(5, Math.round(durationMs / 60 / 1000));

      const payload = {
        itemName: newAuction.item.name,
        itemType: newAuction.item.type,
        itemRarity: newAuction.item.rarity,
        itemExterior: newAuction.item.exterior,
        itemFloatValue: newAuction.item.floatValue,
        itemImageUrl: newAuction.item.imageUrl,
        itemPaintSeed: newAuction.item.paintSeed,
        itemPaintIndex: newAuction.item.paintIndex,
        startingPrice: newAuction.startingPrice,
        buyNowPrice: newAuction.buyNowPrice,
        durationMinutes: durationMinutes,
        isFlash: newAuction.isFlash,
        flashDurationMinutes: newAuction.flashDurationMinutes,
        isHighlighted: newAuction.isHighlighted,
        stickers: newAuction.item.stickers || []
      };

      const response = await fetch('http://localhost:8080/api/auctions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('steam_token') || ''}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        showToast(<span className="text-red-400">Erro ao criar leilão no servidor.</span>);
        return;
      }

      showToast(<span className="flex items-center gap-1.5"><Rocket className="w-3.5 h-3.5 text-blue-500 shrink-0" /> Skin depositada e anunciada no leilão com sucesso!</span>);
      await fetchAuctions();
      setActiveTab('auctions');
    } catch (error) {
      console.error("Erro ao criar leilão:", error);
      showToast(<span className="text-red-400">Erro de rede ao criar leilão.</span>);
    }
  };

  // Filtered auctions
  const filteredAuctions = auctions.filter((auc) => {
    if (auc.status !== 'active') return false;

    // Search filter
    if (filters.search) {
      const term = filters.search.toLowerCase();
      const matchesName = auc.item.name.toLowerCase().includes(term);
      const matchesStickers = auc.item.stickers?.some((s) => s.name.toLowerCase().includes(term));
      if (!matchesName && !matchesStickers) return false;
    }

    // Category filter
    if (filters.category !== 'all' && auc.item.type !== filters.category) {
      return false;
    }

    // Rarity filter
    if (filters.rarity !== 'all' && auc.item.rarity !== filters.rarity) {
      return false;
    }

    // Exterior filter
    if (filters.exterior !== 'all' && auc.item.exterior !== filters.exterior) {
      return false;
    }

    // Auction Type filter
    if (filters.auctionType !== 'all') {
      if (filters.auctionType === 'flash' && !auc.isFlash) return false;
      if (filters.auctionType === 'standard' && auc.isFlash) return false;
      if (filters.auctionType === 'highlighted' && !auc.isHighlighted) return false;
    }

    return true;
  });

  // Sorting logic
  const sortedAuctions = [...filteredAuctions].sort((a, b) => {
    if (filters.sortBy === 'ending-soon') {
      return new Date(a.endTime).getTime() - new Date(b.endTime).getTime();
    }
    if (filters.sortBy === 'highest-bid') {
      return b.currentBid - a.currentBid;
    }
    if (filters.sortBy === 'lowest-start') {
      return a.startingPrice - b.startingPrice;
    }
    if (filters.sortBy === 'watchlist') {
      return b.watchlistCount - a.watchlistCount;
    }
    return 0;
  });

  return (
    <div className="min-h-screen bg-[#0b0e14] text-slate-100 font-sans selection:bg-cyan-500 selection:text-black flex flex-col justify-between">
      <div>
        {/* Navigation & Header */}
        <Header
          isSteamConnected={isSteamConnected}
          onConnectSteam={() => {
            // Redireciona o usuário para o fluxo de autenticação da Steam no backend
            window.location.href = 'http://localhost:8080/api/auth/steam';
          }}
          onDisconnectSteam={handleDisconnectSteam}
          userBalance={userBalance}
          onAddBalance={handleAddBalance}
          onWithdrawBalance={handleWithdrawBalance}
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          steamUsername={steamUser?.username}
          steamAvatar={steamUser?.avatar}
        />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 py-6">
          {activeTab === 'auctions' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Sidebar Filters */}
              <div className="lg:col-span-3">
                <SidebarFilters filters={filters} setFilters={setFilters} />

                {/* Micro Help Center info inside Sidebar */}
                <div className="mt-5 bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-xl text-left space-y-3.5">
                  <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-xs">
                    <ShieldCheck className="w-4 h-4 text-green-400" />
                    <span>Plataforma Auditada</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Nossos leilões usam custódia criptográfica exclusiva. Você nunca compartilha sua API Key Steam, eliminando golpes.
                  </p>
                  <div className="border-t border-white/10 pt-3 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                    <span>Taxa: 5% a 10%</span>
                    <span className="text-green-400">Escrow Ativo</span>
                  </div>
                </div>
              </div>

              {/* Skins Grid */}
              <div className="lg:col-span-9 space-y-6">
                
                {/* Visual Banner Promos */}
                <div className="bg-gradient-to-tr from-[#1a1f2e] to-[#0b0e14] border border-white/10 p-5 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-left shadow-lg">
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-black px-2 py-0.5 rounded text-[8px] uppercase tracking-wider">
                      RECURSO EXCLUSIVO
                    </span>
                    <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-cyan-400 animate-pulse" />
                      Lances com Garantia Automatizada (Proxy)
                    </h3>
                    <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                      Defina seu limite máximo e deixe que nosso bot cubra os lances adversários automaticamente no último segundo. Sem estresse, sempre pelo menor preço possível.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('monetization')}
                    className="bg-cyan-500 hover:bg-cyan-400 text-black font-black px-4 py-2.5 rounded-lg text-xs whitespace-nowrap transition-all shadow-xl shadow-cyan-500/20 cursor-pointer uppercase"
                  >
                    Como Monetizar
                  </button>
                </div>

                {/* Main grid layout */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs font-mono px-1 text-slate-400">
                    <span>Exibindo <strong className="text-white">{sortedAuctions.length}</strong> leilões ativos</span>
                    <span>Classificado por tempo restante</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {sortedAuctions.map((auc) => (
                      <SkinCard
                        key={auc.id}
                        auction={auc}
                        onSelect={(a) => setSelectedAuction(a)}
                        isWatching={watchlist.has(auc.id)}
                        onToggleWatch={handleToggleWatch}
                      />
                    ))}
                  </div>

                  {sortedAuctions.length === 0 && (
                    <div className="py-20 text-center bg-white/5 backdrop-blur-md border border-white/10 rounded-xl max-w-md mx-auto space-y-3">
                      <p className="text-slate-400 text-xs font-medium">Nenhum leilão corresponde aos seus filtros atuais.</p>
                      <button
                        onClick={() => {
                          setFilters({
                            search: '',
                            category: 'all',
                            rarity: 'all',
                            exterior: 'all',
                            auctionType: 'all',
                            sortBy: 'ending-soon'
                          });
                        }}
                        className="bg-[#171a21] hover:bg-[#2a2e38] text-slate-300 text-xs py-2 px-4 rounded border border-white/10"
                      >
                        Limpar Todos os Filtros
                      </button>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {activeTab === 'sell' && (
            <div className="max-w-5xl mx-auto">
              <InventoryModal
                isSteamConnected={isSteamConnected}
                onConnectSteam={() => {
                  // Redireciona o usuário para o fluxo de autenticação da Steam no backend
                  window.location.href = 'http://localhost:8080/api/auth/steam';
                }}
                onAddAuction={handleAddAuction}
                userBalance={userBalance}
                onDeductBalance={async (amount) => {
                  try {
                    const response = await fetch('http://localhost:8080/api/user/balance', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('steam_token') || ''}`
                      },
                      body: JSON.stringify({ amount, action: 'withdraw' })
                    });
                    if (response.ok) {
                      const data = await response.json();
                      setUserBalance(data.balance);
                    }
                  } catch (e) {
                    console.error("Erro ao debitar saldo para destaque:", e);
                  }
                }}
                userInventory={userInventory}
                isLoadingInventory={isLoadingInventory}
              />
            </div>
          )}

          {activeTab === 'security' && (
            <div className="max-w-4xl mx-auto">
              <SecurityFlow />
            </div>
          )}

          {activeTab === 'monetization' && (
            <div className="max-w-5xl mx-auto">
              <MonetizationAndViral />
            </div>
          )}
        </main>
      </div>

      {/* Footer Area */}
      <footer className="border-t border-white/10 bg-[#0b0e14] text-slate-500 py-8 px-4 mt-12 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-xs">
          <div className="text-left space-y-1">
            <div className="font-bold text-slate-400">CS2Lances © 2026</div>
            <p className="max-w-md text-[11px] leading-relaxed text-slate-600">
              Esta é uma plataforma demonstrativa de alta fidelidade para leilões automatizados de skins do Counter-Strike 2. Não possui afiliação direta com a Valve Corporation ou com o Steam Community Market.
            </p>
          </div>
          <div className="flex gap-4 text-[11px] font-semibold text-slate-400 font-mono">
            <span className="hover:text-slate-200 cursor-pointer" onClick={() => setActiveTab('security')}>Termos de Serviço</span>
            <span>•</span>
            <span className="hover:text-slate-200 cursor-pointer" onClick={() => setActiveTab('security')}>Suporte ao Cliente</span>
            <span>•</span>
            <span className="hover:text-slate-200 cursor-pointer" onClick={() => setActiveTab('monetization')}>Privacidade</span>
          </div>
        </div>
      </footer>

      {/* Item Details Overlay Modal */}
      {selectedAuction && (
        <AuctionDetailsModal
          auction={selectedAuction}
          onClose={() => setSelectedAuction(null)}
          userBalance={userBalance}
          onPlaceBid={handlePlaceBid}
          onInstantBuy={handleInstantBuy}
          isSteamConnected={isSteamConnected}
        />
      )}

      {/* Background Toast Notifications Banner */}
      {toast.visible && (
        <div className="fixed bottom-5 right-5 z-50 bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl p-4 rounded-xl text-xs flex items-center gap-3 animate-fade-in w-full max-w-sm border-l-4 border-l-cyan-500">
          <Bell className="w-5 h-5 text-cyan-500 shrink-0 animate-bounce" />
          <div className="text-left">
            <span className="font-bold text-white block">Notificação de Atividade</span>
            <p className="text-slate-400 text-[11px] mt-0.5 leading-relaxed">{toast.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}
