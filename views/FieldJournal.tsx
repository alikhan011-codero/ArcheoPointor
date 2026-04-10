
import React, { useState } from 'react';
import { AppData, Artifact } from '../types';
import { BookOpen, Sparkles, CloudSun, MapPin, Calendar, CheckCircle2, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface Props {
  data: AppData;
}

const FieldJournal: React.FC<Props> = ({ data }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  
  const artifacts = data.filter(i => i.type === 'artifact') as Artifact[];
  const today = new Date().toLocaleDateString('ru-RU');

  const generateAIReport = async () => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });
      const recentContext = artifacts.slice(0, 5).map(a => `${a.name} (${a.material}) в квадрате ${a.square}`).join(', ');
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Ты - руководитель археологической экспедиции. 
                  Напиши краткий научный отчет (3-4 предложения) по итогам дня ${today}. 
                  Контекст находок: ${recentContext}. 
                  Сделай акцент на значимости предметов. Тон научный.`
      });

      setReport(response.text || "Не удалось сгенерировать отчет.");
    } catch (e) {
      setReport("Ошибка при генерации отчета.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight uppercase italic flex items-center gap-3 text-gradient">
            <BookOpen className="text-[#ffb100]" /> Полевой Дневник
          </h2>
          <p className="text-slate-500 text-sm mt-1 uppercase font-semibold tracking-wider">Ежедневная отчетность и логирование условий</p>
        </div>
        
        <button 
          onClick={generateAIReport}
          disabled={isGenerating}
          className="btn-primary px-8 py-4 rounded-2xl flex items-center gap-2 shadow-lg disabled:opacity-50"
        >
          {isGenerating ? <Loader2 className="animate-spin" size={18}/> : <Sparkles size={18} />}
          {isGenerating ? 'Генерация...' : 'Создать AI-отчет'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {report && (
            <div className="glass-card p-8 space-y-4 border-[#ffb100]/20 bg-[#ffb100]/5 rounded-3xl animate-in slide-in-from-top-4">
              <div className="flex items-center gap-2 text-[#ffb100] font-black uppercase text-[10px] tracking-widest">
                <Sparkles size={14} /> Сгенерированный научный отчет
              </div>
              <p className="text-slate-200 leading-relaxed italic text-lg font-medium">
                "{report}"
              </p>
              <div className="flex justify-end">
                <button className="text-[10px] uppercase font-black text-[#ffb100] hover:underline">Добавить в протокол</button>
              </div>
            </div>
          )}

          <div className="glass-card p-8 space-y-6 rounded-3xl">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#ffb100]">
                  <Calendar size={20} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-wider">Дата записи</p>
                  <p className="text-white font-black">{today}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-slate-400">
                <div className="flex items-center gap-1.5 text-xs"><CloudSun size={14}/> +28°C</div>
                <div className="flex items-center gap-1.5 text-xs"><MapPin size={14}/> Сектор Б-4</div>
              </div>
            </div>

            <textarea 
              className="w-full bg-black/40 border border-white/5 rounded-2xl p-6 text-slate-200 focus:outline-none focus:border-[#ffb100]/50 min-h-[300px] placeholder:text-slate-700 text-sm leading-relaxed"
              placeholder="Введите свои полевые наблюдения здесь... AI поможет преобразовать их в отчет."
            ></textarea>
            
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-slate-600 uppercase font-black italic">Автосохранение активно</span>
              <button className="bg-white/5 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase border border-white/10 hover:border-[#ffb100] transition-all">
                <CheckCircle2 size={16} className="inline mr-2" /> Сохранить запись
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6 rounded-3xl">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Статус экспедиции</h3>
            <div className="space-y-4">
              {[
                { label: 'Прогресс раскопа', val: '45%', color: 'bg-[#ffb100]' },
                { label: 'Заполнение базы', val: '88%', color: 'bg-amber-600' },
                { label: 'Консервация', val: '12%', color: 'bg-slate-700' },
              ].map(s => (
                <div key={s.label} className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-black uppercase">
                    <span className="text-slate-500">{s.label}</span>
                    <span className="text-white">{s.val}</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full ${s.color}`} style={{ width: s.val }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#ffb100]/5 border border-[#ffb100]/10 p-6 rounded-3xl relative overflow-hidden group">
             <div className="absolute -right-4 -bottom-4 text-[#ffb100]/5 rotate-12 group-hover:rotate-0 transition-all duration-700">
               <Sparkles size={120} />
             </div>
             <p className="text-[#ffb100] text-[10px] font-black uppercase mb-2 tracking-widest">Совет от AI Ассистента</p>
             <p className="text-xs text-amber-100/70 leading-relaxed font-bold relative z-10">
               "Замечено увеличение концентрации фрагментов керамики в секторе А-14. Рекомендую увеличить глубину зачистки до 1.2м."
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FieldJournal;