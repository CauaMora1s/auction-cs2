import React, { useEffect, useState } from 'react';
import { Eye, Flame, Heart, Star, Award, TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { Auction } from '../types';

export const getRarityStyles = (rarity: string) => {
  switch (rarity) {
    case 'extraordinary':
      return {
        bg: 'from-amber-500/15 via-amber-500/5 to-transparent',
        border: 'border-amber-500/30 hover:border-amber-500/80',
        text: 'text-amber-400',
        glow: 'shadow-amber-500/5',
        badge: 'bg-gradient-to-r from-amber-500 to-yellow-400 text-zinc-950 font-black',
        label: '★ Extraordinário'
      };
    case 'covert':
      return {
        bg: 'from-red-500/15 via-red-500/5 to-transparent',
        border: 'border-red-500/30 hover:border-red-500/80',
        text: 'text-red-400',
        glow: 'shadow-red-500/5',
        badge: 'bg-gradient-to-r from-red-600 to-rose-500 text-zinc-100 font-bold',
        label: 'Secreta (Covert)'
      };
    case 'classified':
      return {
        bg: 'from-fuchsia-500/15 via-fuchsia-500/5 to-transparent',
        border: 'border-fuchsia-500/30 hover:border-fuchsia-500/80',
        text: 'text-fuchsia-400',
        glow: 'shadow-fuchsia-500/5',
        badge: 'bg-gradient-to-r from-fuchsia-600 to-pink-500 text-zinc-100 font-bold',
        label: 'Confidencial'
      };
    case 'restricted':
      return {
        bg: 'from-indigo-500/15 via-indigo-500/5 to-transparent',
        border: 'border-indigo-500/30 hover:border-indigo-500/80',
        text: 'text-indigo-400',
        glow: 'shadow-indigo-500/5',
        badge: 'bg-gradient-to-r from-indigo-600 to-purple-500 text-zinc-100 font-bold',
        label: 'Restrita'
      };
    default:
      return {
        bg: 'from-blue-500/15 via-blue-500/5 to-transparent',
        border: 'border-blue-500/30 hover:border-blue-500/80',
        text: 'text-blue-400',
        glow: 'shadow-blue-500/5',
        badge: 'bg-gradient-to-r from-blue-600 to-sky-500 text-zinc-100 font-bold',
        label: 'Consumidor'
      };
  }
};

interface SkinCardProps {
  key?: string | number;
  auction: Auction;
  onSelect: (auction: Auction) => void;
  isWatching: boolean;
  onToggleWatch: (id: string, e: React.MouseEvent) => void;
}

export default function SkinCard({ auction, onSelect, isWatching, onToggleWatch }: SkinCardProps) {
  const { item, currentBid, buyNowPrice, endTime, isFlash, isHighlighted, watchlistCount } = auction;
  const styles = getRarityStyles(item.rarity);
  const [timeLeft, setTimeLeft] = useState('');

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
        // Under an hour
        setTimeLeft(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  // Wear value timeline indicator percentage helper
  const floatPercent = item.floatValue * 100;

  return (
    <div
      onClick={() => onSelect(auction)}
      className={`group relative bg-white/5 backdrop-blur-md border ${styles.border} rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 shadow-lg ${styles.glow} flex flex-col justify-between`}
    >
      {/* Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-b ${styles.bg} opacity-20 pointer-events-none`} />

      {/* Card Header Tag */}
      <div className="p-3.5 flex justify-between items-start relative z-10">
        <div className="flex flex-col gap-1.5">
          {/* Auction Type Label */}
          <div className="flex items-center gap-1.5">
            {isFlash ? (
              <span className="flex items-center gap-1 bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider font-mono animate-pulse">
                <Flame className="w-3 h-3 text-cyan-400" />
                FLASH {auction.flashDurationMinutes}M
              </span>
            ) : (
              <span className="bg-white/5 border border-white/10 text-slate-300 font-medium text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider font-mono flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" />
                Padrão
              </span>
            )}

            {isHighlighted && (
              <span className="bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 font-bold text-[9px] px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                <Star className="w-2.5 h-2.5 fill-current" /> Destaque
              </span>
            )}
          </div>

          {/* Condition Tag */}
          <div className="flex items-center gap-1 mt-1">
            <span className="text-[10px] font-mono font-bold bg-[#0b0e14]/80 border border-white/10 text-slate-300 px-1.5 py-0.5 rounded">
              {item.exterior}
            </span>
            <span className="text-[9px] font-mono text-slate-500">
              Float: {item.floatValue.toFixed(4)}
            </span>
          </div>
        </div>

        {/* Favorite & Watchlist count */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            {watchlistCount}
          </span>
          <button
            onClick={(e) => onToggleWatch(auction.id, e)}
            className={`p-2 rounded-xl transition-all ${
              isWatching
                ? 'bg-rose-500/20 border border-rose-500/40 text-rose-400'
                : 'bg-[#171a21]/60 border border-white/10 text-slate-400 hover:text-rose-400 hover:border-rose-500/30'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWatching ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Item Image with hover effects */}
      <div className="px-4 py-2 flex flex-col items-center justify-center relative min-h-[140px] z-10 group/image">
        <img
          src={item.imageUrl}
          alt={item.name}
          className="max-h-[120px] max-w-[180px] object-contain drop-shadow-[0_15px_15px_rgba(0,0,0,0.6)] transform group-hover/image:scale-110 group-hover/image:rotate-1 transition-all duration-300"
          referrerPolicy="no-referrer"
        />
        <a
          href={`steam://rungame/730/76561202255233023/+csgo_econ_action_preview%20S76561198082857351A25501869894D7423984185794713735`}
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 m-auto w-max h-max bg-black/60 backdrop-blur-sm border border-white/20 text-white text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 opacity-0 group-hover/image:opacity-100 transition-opacity hover:bg-black/80 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-cyan-400" />
          Inspecionar
        </a>
        {/* Paint Index / Seed */}
        {item.paintSeed && (
          <div className="absolute bottom-1 right-3 text-[8px] font-mono text-slate-500 bg-[#0b0e14]/40 px-1 py-0.5 rounded">
            Seed: {item.paintSeed}
          </div>
        )}
      </div>

      {/* Float wear indicator line */}
      <div className="px-4 pb-2 relative z-10">
        <div className="h-[3px] bg-white/5 rounded-full w-full relative overflow-hidden">
          <div
            className={`absolute top-0 bottom-0 h-full ${
              item.floatValue < 0.07
                ? 'bg-cyan-500 shadow-[0_0_5px_rgba(34,211,238,0.5)]'
                : item.floatValue < 0.15
                ? 'bg-teal-400'
                : item.floatValue < 0.38
                ? 'bg-yellow-500'
                : item.floatValue < 0.45
                ? 'bg-orange-500'
                : 'bg-red-500'
            }`}
            style={{ left: 0, width: `${100 - floatPercent}%` }}
          />
        </div>
      </div>

      {/* Stickers panel (if present) */}
      {item.stickers && item.stickers.length > 0 && (
        <div className="px-4 py-1.5 flex gap-1.5 items-center justify-center bg-[#0b0e14]/40 border-y border-white/10 relative z-10 overflow-x-auto select-none">
          {item.stickers.map((st, idx) => (
            <div key={idx} className="relative group/sticker bg-white/5 p-0.5 rounded border border-white/10 flex items-center justify-center cursor-help">
              <img src={st.image} alt={st.name} className="w-5 h-5 object-contain" referrerPolicy="no-referrer" />
              <div className="hidden group-hover/sticker:block absolute bottom-full mb-1 left-1/2 -translate-x-1/2 w-max max-w-[120px] bg-[#0b0e14] text-white text-[9px] px-1.5 py-0.5 rounded border border-white/10 z-50 text-center font-mono">
                {st.name} <br /><span className="text-green-400">+R$ {st.price}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Item Info and Bid Controls */}
      <div className="p-4 bg-[#0b0e14]/90 border-t border-white/10 relative z-10 flex flex-col justify-end gap-3 rounded-b-xl">
        <div className="text-left">
          <span className={`text-[10px] font-bold uppercase tracking-wider font-mono ${styles.text}`}>
            {styles.label}
          </span>
          <h4 className="text-xs font-bold text-white truncate group-hover:text-cyan-400 mt-0.5 transition-colors">
            {item.name}
          </h4>
        </div>

        {/* Dynamic price trends */}
        <div className="flex justify-between items-center text-[11px] font-mono border-t border-dashed border-white/10 pt-2.5">
          <div>
            <div className="text-[9px] text-slate-500 uppercase tracking-widest">Lance Atual</div>
            <div className="text-sm font-bold text-white">
              R$ {currentBid.toLocaleString('pt-BR')}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[9px] text-slate-500 uppercase tracking-widest">Compra Imediata</div>
            <div className="text-xs font-bold text-green-400">
              R$ {buyNowPrice.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        {/* Footer actions: bid and countdown */}
        <div className="flex items-center gap-2 mt-1">
          <div className="flex-1 bg-white/5 border border-white/10 px-2.5 py-2 rounded-lg text-center">
            <div className="text-[8px] text-slate-500 uppercase font-mono">Tempo Restante</div>
            <div className={`text-[11px] font-bold font-mono ${isFlash ? 'text-amber-400' : 'text-slate-200'}`}>
              {timeLeft}
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(auction);
            }}
            className="bg-cyan-500 hover:bg-cyan-400 text-black font-black uppercase tracking-wide py-2.5 px-4 rounded-lg text-xs transition-all flex items-center justify-center gap-1 hover:shadow-xl hover:shadow-cyan-500/20 active:scale-95 cursor-pointer"
          >
            Dar Lance
          </button>
        </div>
      </div>
    </div>
  );
}
