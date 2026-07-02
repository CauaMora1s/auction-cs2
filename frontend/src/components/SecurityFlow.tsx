import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Key, User, ArrowRightLeft, UserCheck, Bot, CreditCard, Lock, Sparkles, HelpCircle, Check } from 'lucide-react';

export default function SecurityFlow() {
  const [selectedFlow, setSelectedFlow] = useState<'safe' | 'dangerous'>('safe');

  return (
    <div className="bg-[#1a1f2e] border border-white/10 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-8 backdrop-blur-md">
      {/* Title */}
      <div className="border-b border-white/10 pb-4 mb-6">
        <h2 className="text-xl font-bold font-sans flex items-center gap-2 text-white">
          <ShieldCheck className="w-6 h-6 text-green-400" />
          Segurança Inabalável: Como combatemos o Golpe da API Key
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          A maioria das transações P2P tradicionais sofre o risco de desvios e golpes de APIs Steam maliciosas. Entenda como o nosso custodiador automático elimina esse perigo.
        </p>
      </div>

      {/* Selector toggle */}
      <div className="flex justify-center">
        <div className="bg-[#0b0e14] p-1.5 rounded-xl border border-white/10 flex gap-2">
          <button
            onClick={() => setSelectedFlow('dangerous')}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              selectedFlow === 'dangerous'
                ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold'
                : 'text-slate-500 hover:text-slate-400 hover:bg-white/5 border border-transparent'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            Venda P2P Comum (Sem Bot)
          </button>
          <button
            onClick={() => setSelectedFlow('safe')}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              selectedFlow === 'safe'
                ? 'bg-green-500/10 border border-green-500/20 text-green-400 font-bold'
                : 'text-slate-500 hover:text-slate-400 hover:bg-white/5 border border-transparent'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-green-400" />
            Nosso Sistema Escrow (Com Bot)
          </button>
        </div>
      </div>

      {/* Security flow diagram visualization */}
      {selectedFlow === 'dangerous' ? (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="bg-rose-500/5 border border-rose-500/15 p-4 rounded-xl flex gap-3 text-rose-400 text-xs">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-rose-500" />
            <div>
              <span className="font-bold">O Perigo do Golpe da API (Scam):</span> No P2P clássico, você é orientado a enviar a skin para o comprador. Hackers interceptam sua API Steam, recusam a troca original e criam um bot clonando a conta do comprador para roubar seu item.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-sans relative">
            {/* Step 1 */}
            <div className="bg-[#0b0e14] border border-rose-500/20 p-4 rounded-xl space-y-2 relative">
              <div className="bg-rose-500/10 text-rose-400 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">1</div>
              <h4 className="font-bold text-white">Acordo de Compra</h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Você e o comprador acertam a venda P2P diretamente em plataformas de anúncios comuns.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#0b0e14] border border-rose-500/20 p-4 rounded-xl space-y-2 relative">
              <div className="bg-rose-500/10 text-rose-400 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">2</div>
              <h4 className="font-bold text-white flex items-center gap-1">
                Ataque de API Key
                <Key className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
              </h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Hackers maliciosos que roubaram suas credenciais escutam a criação da proposta de troca na Steam.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#0b0e14] border border-rose-500/20 p-4 rounded-xl space-y-2 relative">
              <div className="bg-rose-500/10 text-rose-400 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">3</div>
              <h4 className="font-bold text-white">Duplicação de Proposta</h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                O bot hacker cancela a troca real e recria instantaneamente uma proposta igual com o bot fake clonado.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-[#0b0e14] border border-rose-500/40 p-4 rounded-xl space-y-2 relative">
              <div className="bg-rose-600 text-white w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">X</div>
              <h4 className="font-bold text-rose-400">Prejuízo Total</h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Sem saber do desvio, você aprova a troca no celular e envia a skin para o Bot Fake. O comprador nunca recebe e você perde a skin.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="bg-cyan-500/5 border border-cyan-500/15 p-4 rounded-xl flex gap-3 text-cyan-400 text-xs">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-cyan-400" />
            <div>
              <span className="font-bold">A Solução Robusta de Custódia:</span> Nosso sistema remove a troca direta vendedor-comprador. Ao anunciar, o vendedor deposita a skin na conta de custódia segura do nosso Bot. Durante o leilão, o item fica em posse do Bot, e o saldo do comprador é retido. A transferência final é automatizada e 100% segura.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-sans relative">
            {/* Step 1 */}
            <div className="bg-[#0b0e14] border border-cyan-500/20 p-4 rounded-xl space-y-2 relative">
              <div className="bg-cyan-500/15 text-cyan-400 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">1</div>
              <h4 className="font-bold text-white flex items-center gap-1.5">
                Depósito do Item
                <Lock className="w-3.5 h-3.5 text-cyan-400" />
              </h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                O vendedor conecta a Steam e transfere o item anunciado para a conta exclusiva do Bot do Leilão. O item fica protegido.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#0b0e14] border border-cyan-500/20 p-4 rounded-xl space-y-2 relative">
              <div className="bg-cyan-500/15 text-cyan-400 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">2</div>
              <h4 className="font-bold text-white">Lances com Fundos Retidos</h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Compradores efetuam lances na plataforma. O saldo equivalente do maior lance fica temporariamente retido pela plataforma.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#0b0e14] border border-cyan-500/20 p-4 rounded-xl space-y-2 relative">
              <div className="bg-cyan-500/15 text-cyan-400 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">3</div>
              <h4 className="font-bold text-white flex items-center gap-1.5">
                Liquidação Segura
                <Bot className="w-3.5 h-3.5 text-cyan-400" />
              </h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Ao encerrar, o Bot envia a skin automaticamente para o comprador. O saldo retido é creditado na conta do vendedor.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-[#0b0e14] border border-green-500/40 p-4 rounded-xl space-y-2 relative">
              <div className="bg-green-500 text-black w-6 h-6 rounded-full flex items-center justify-center font-black text-xs"><Check className="w-4 h-4" /></div>
              <h4 className="font-bold text-green-400 flex items-center gap-1.5">
                Saque Livre e Sem Risco
                <Sparkles className="w-3.5 h-3.5 text-green-400 animate-pulse" />
              </h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                O vendedor pode solicitar o resgate do dinheiro imediatamente para sua conta bancária via Pix. Zero fricção, risco absoluto zero!
              </p>
            </div>
          </div>

          {/* Secure details summary card */}
          <div className="bg-[#0b0e14] border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-mono font-bold text-cyan-400">Proteção com Algoritmo de Validação MD5</span>
              <h4 className="text-sm font-bold text-white">Como garantimos que os bots do site são legítimos?</h4>
              <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                Toda proposta de troca criada pelos nossos bots envia um <strong>Token de Autenticação Secreto</strong> exclusivo que só você visualiza em nosso painel de controle. Se o token na proposta da Steam for igual ao do site, o bot é seguro! Isso elimina 100% de qualquer chance de bot clonado de API.
              </p>
            </div>
            <div className="bg-[#1a1f2e] border border-white/10 p-4 rounded-xl text-center shrink-0 min-w-[200px]">
              <span className="text-[9px] font-mono text-slate-500 block uppercase">Código de Validação</span>
              <span className="text-cyan-400 font-mono font-bold text-lg select-all tracking-wider">CS2L_K8D1_94A</span>
              <span className="text-[9px] text-slate-500 block mt-1 font-semibold flex items-center gap-1 justify-center">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-500" />
                Token de Troca Protegido
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
