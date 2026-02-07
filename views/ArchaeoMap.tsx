
import React, { useMemo } from 'react';
import { AppData, Artifact } from '../types';
import { Map as MapIcon, Info, Filter, Thermometer } from 'lucide-react';

interface Props {
  data: AppData;
}

const ArchaeoMap: React.FC<Props> = ({ data }) => {
  const artifacts = data.filter(i => i.type === 'artifact') as Artifact[];
  
  const gridData = useMemo(() => {
    const counts: Record<string, number> = {};
    artifacts.forEach(a => {
      counts[a.square] = (counts[a.square] || 0) + 1;
    });
    return counts;
  }, [artifacts]);

  const rows = ['A', 'B', 'C', 'D', 'E'];
  const cols = [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];

  const getHeatColor = (count: number) => {
    if (!count) return 'bg-white/5';
    if (count < 2) return 'bg-amber-900/40 text-amber-400';
    if (count < 5) return 'bg-[#ffb100]/40 text-amber-200';
    if (count < 10) return 'bg-[#ffb100]/70 text-black';
    return 'bg-[#ffb100] text-black shadow-[0_0_15px_rgba(255,177,0,0.3)]';
  };

  return (
    <div className="space-y-6 h-full flex flex-col pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3 italic text-gradient">
            <MapIcon className="text-[#ffb100]" /> Spatial Intelligence
          </h2>
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-[0.2em] mt-1">Визуализация плотности находок по секторам</p>
        </div>
        <div className="flex gap-2">
           <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-[10px] uppercase font-black">
             <Thermometer size={14} className="text-[#ffb100]" /> Heatmap Active
           </div>
        </div>
      </div>

      <div className="flex-1 glass-card rounded-3xl p-6 relative overflow-hidden flex flex-col">
        <div className="flex-1 overflow-auto custom-scrollbar">
          <div className="inline-block min-w-full">
            <div className="flex mb-2">
              <div className="w-10" />
              {cols.map(c => <div key={c} className="w-16 text-center text-[9px] font-black text-slate-600 uppercase">{c}</div>)}
            </div>
            
            {rows.map(r => (
              <div key={r} className="flex mb-2 group">
                <div className="w-10 flex items-center justify-center text-[10px] font-black text-slate-600 uppercase">{r}</div>
                {cols.map(c => {
                  const square = `${r}-${c}`;
                  const count = gridData[square] || 0;
                  return (
                    <div 
                      key={c}
                      className={`w-16 h-16 border border-white/5 m-0.5 rounded-lg flex flex-col items-center justify-center transition-all cursor-pointer hover:scale-105 hover:z-10 ${getHeatColor(count)} group-hover:border-white/10`}
                    >
                      {count > 0 && <span className="text-xs font-black">{count}</span>}
                      <span className="text-[7px] opacity-30 mt-1 uppercase">{square}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-white/5 pt-6">
           <div className="space-y-1">
             <p className="text-[9px] text-slate-500 uppercase font-bold">Самый активный сектор</p>
             <p className="text-lg font-black text-white uppercase italic">B-25 <span className="text-xs text-[#ffb100] not-italic">(14 находок)</span></p>
           </div>
           <div className="space-y-1">
             <p className="text-[9px] text-slate-500 uppercase font-bold">Средняя глубина</p>
             <p className="text-lg font-black text-white uppercase italic">42.4 <span className="text-xs text-slate-500 not-italic">cm</span></p>
           </div>
           <div className="space-y-1">
             <p className="text-[9px] text-slate-500 uppercase font-bold">Тип скопления</p>
             <p className="text-lg font-black text-white uppercase italic">Хозяйственный <span className="text-xs text-[#ffb100] not-italic">Area</span></p>
           </div>
           <div className="flex items-center justify-end">
             <button className="btn-primary px-6 py-3 rounded-xl text-[10px]">
               Скачать ГИС Отчет
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ArchaeoMap;