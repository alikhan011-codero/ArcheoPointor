
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AppData, Artifact } from '../types';
import { MessageSquareQuote, Send, Sparkles, Loader2, User, Globe2, ScrollText, Network, Zap } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface Message {
  role: 'user' | 'ai';
  text: string;
}

const ArchaeoChat: React.FC<{ data: AppData }> = ({ data }) => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'ai', 
      text: 'Система Global Intelligence активирована. Я проанализировал массив данных всех ваших экспедиций. Готов к сравнительному анализу находок и поиску аналогий по всей Центральной Азии. О чем хотите узнать?' 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const dataSummary = useMemo(() => {
    const artifacts = data.filter(i => i.type === 'artifact') as Artifact[];
    const categories = artifacts.reduce((acc, curr) => {
      const cat = curr.name.split(' ')[0];
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total: artifacts.length,
      squares: new Set(artifacts.map(a => a.square)).size,
      mainCategories: Object.entries(categories).slice(0, 5).map(([k, v]) => `${k} (${v})`).join(', '),
      materials: Array.from(new Set(artifacts.map(a => a.material))).join(', ')
    };
  }, [data]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userText = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Ты - элитный международный археолог-консультант, эксперт по кочевым культурам и древним поселениям Центральной Азии. 
                  Твоя база знаний включает данные всех экспедиций пользователя. 
                  
                  ТЕКУЩИЙ КОНТЕКСТ ВСЕХ ИССЛЕДОВАНИЙ:
                  - Всего зафиксировано находок: ${dataSummary.total}
                  - Охвачено уникальных секторов/локаций: ${dataSummary.squares}
                  - Ключевые типы предметов: ${dataSummary.mainCategories}
                  - Основные материалы в работе: ${dataSummary.materials}

                  ТВОЯ ЗАДАЧА: 
                  Отвечать на вопросы, проводя параллели между текущими находками и известными мировыми памятниками (Берел, Пазырык, Иссык, Сарайшык и др.). 
                  Отвечай строго научно, но вдохновляюще. Используй термины: "стратиграфия", "аналогия", "культурный горизонт".
                  
                  Вопрос пользователя: ${userText}`,
        config: {
          maxOutputTokens: 2000,
          temperature: 0.7,
        }
      });

      setMessages(prev => [...prev, { role: 'ai', text: response.text || 'Простите, произошел разрыв в аналитическом потоке.' }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', text: 'Ошибка системы. Проверьте защищенное соединение.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4 pb-10">
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Globe2 className="text-[#ffb100] animate-[spin_12s_linear_infinite]" size={32} />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#ffb100] rounded-full border-2 border-[#0a0c10] animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-black uppercase tracking-tighter flex items-center gap-2">
              Global <span className="text-[#ffb100] italic">Scientific</span> Advisor
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[8px] bg-[#ffb100]/10 text-[#ffb100] px-1.5 py-0.5 rounded font-black uppercase tracking-widest border border-[#ffb100]/20">
                Multi-Site Analysis Active
              </span>
              <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">
                {dataSummary.total} items in core
              </span>
            </div>
          </div>
        </div>
        
        <div className="hidden md:flex gap-3">
          <div className="px-3 py-2 glass-card rounded-xl flex items-center gap-2 group hover:border-[#ffb100]/30 transition-all cursor-help">
            <Network size={14} className="text-[#ffb100]" />
            <div className="text-[9px] font-bold uppercase text-slate-400">
              Cross-Reference <br/> <span className="text-white">Enabled</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 glass-card rounded-3xl overflow-hidden flex flex-col relative">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(#ffb100 1px, transparent 0)', backgroundSize: '24px 24px' }} />

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar relative z-10">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${
                  m.role === 'user' ? 'bg-slate-800' : 'bg-[#ffb100]/10 border border-[#ffb100]/20 text-[#ffb100]'
                }`}>
                  {m.role === 'user' ? <User size={20} /> : <Zap size={20} className="fill-[#ffb100]/20" />}
                </div>
                <div className={`p-5 rounded-2xl text-sm leading-relaxed shadow-xl ${
                  m.role === 'user' 
                    ? 'bg-[#ffb100] text-black font-bold rounded-tr-none' 
                    : 'bg-[#1a1f26]/80 backdrop-blur-md border border-white/5 text-slate-200 rounded-tl-none'
                }`}>
                  {m.text}
                  {m.role === 'ai' && (
                    <div className="mt-4 pt-3 border-t border-white/5 flex gap-4">
                       <div className="flex items-center gap-1.5 text-[9px] text-[#ffb100]/50 uppercase font-black">
                         <ScrollText size={10} /> Reference Search: OK
                       </div>
                       <div className="flex items-center gap-1.5 text-[9px] text-[#ffb100]/50 uppercase font-black">
                         <Network size={10} /> Central Asia Node
                       </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start animate-pulse">
               <div className="flex gap-4">
                 <div className="w-10 h-10 rounded-xl bg-[#ffb100]/10 border border-[#ffb100]/20 text-[#ffb100] flex items-center justify-center">
                   <Loader2 size={20} className="animate-spin" />
                 </div>
                 <div className="p-5 rounded-2xl bg-[#1a1f26]/80 border border-white/5 text-slate-500 italic text-sm rounded-tl-none">
                   Сопоставляю стратиграфические данные всех раскопов...
                 </div>
               </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-black/60 backdrop-blur-xl border-t border-white/5 relative z-20">
          <div className="relative flex items-center group">
            <div className="absolute left-4 text-[#ffb100]/40 group-focus-within:text-[#ffb100] transition-colors">
              <Sparkles size={18} />
            </div>
            <input 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && handleSend()}
              placeholder="Сравните текущие мотыги с находками в Южном Казахстане..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-12 pr-16 text-sm focus:outline-none focus:border-[#ffb100]/50 transition-all placeholder:text-slate-600 shadow-inner"
            />
            <button 
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="absolute right-3 p-3 bg-[#ffb100] text-black rounded-xl hover:filter hover:brightness-110 disabled:opacity-50 transition-all shadow-lg active:scale-95"
            >
              <Send size={20} />
            </button>
          </div>
          
          <div className="mt-4 flex flex-wrap gap-2">
             {[
               "Сравнительный анализ регионов",
               "Эволюция каменных орудий",
               "Культурные связи с Алтаем",
               "Рекомендации по датировке"
             ].map(tag => (
               <button 
                key={tag}
                onClick={() => setInput(tag)}
                className="text-[9px] bg-white/5 hover:bg-[#ffb100]/10 hover:text-[#ffb100] border border-white/5 px-3 py-1.5 rounded-full text-slate-500 uppercase font-black transition-all tracking-wider"
               >
                 {tag}
               </button>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArchaeoChat;