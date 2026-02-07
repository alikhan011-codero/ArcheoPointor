
import React, { useState, useMemo } from 'react';
import { AppData, Artifact } from '../types';
import { Trash2, Search, FileDown, Filter, FileText, Database } from 'lucide-react';

interface Props {
  data: AppData;
  onDelete: (id: string) => void;
}

const Registry: React.FC<Props> = ({ data, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const artifacts = useMemo(() => data.filter(i => i.type === 'artifact') as Artifact[], [data]);

  const getCategory = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('мотыга')) return 'Мотыги';
    if (n.includes('молот') || n.includes('отбойник')) return 'Молоты';
    if (n.includes('точило') || n.includes('брусок')) return 'Точила';
    if (n.includes('зернотерка') || n.includes('терочн')) return 'Зернотерки';
    if (n.includes('диск')) return 'Диски';
    if (n.includes('заготов')) return 'Заготовки';
    return 'Фрагменты';
  };

  const filteredItems = useMemo(() => {
    return artifacts.filter(item => {
      const matchSearch = item.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = selectedCategory === 'ALL' || getCategory(item.name) === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [artifacts, searchTerm, selectedCategory]);

  const exportItemPDF = (item: Artifact) => {
    const element = document.createElement('div');
    element.innerHTML = `
      <div style="padding: 40px; font-family: monospace; background: white; color: black; border: 5px solid black;">
        <h1 style="text-align: center; text-transform: uppercase;">Полевой паспорт артефакта</h1>
        <hr style="border: 2px solid black;"/>
        <div style="margin-top: 30px; display: grid; grid-template-cols: 1fr 1fr; gap: 20px;">
          <p><b>ШИФР:</b> ${item.id}</p>
          <p><b>ТИП:</b> ${item.name}</p>
          <p><b>КВАДРАТ/СЕКТОР:</b> ${item.square}</p>
          <p><b>МАТЕРИАЛ:</b> ${item.material}</p>
          <p><b>СОХРАННОСТЬ:</b> ${item.preservation}</p>
          <p><b>ДАТА:</b> ${item.date}</p>
        </div>
        <div style="margin-top: 40px; border: 1px solid #000; padding: 20px; min-height: 200px;">
          <p><b>НАУЧНОЕ ОПИСАНИЕ:</b></p>
          <p style="line-height: 1.6;">${item.description}</p>
        </div>
      </div>
    `;
    // @ts-ignore
    html2pdf().from(element).save(`${item.id.replace(/\//g, '_')}_passport.pdf`);
  };

  const exportAllPDF = () => {
    const element = document.createElement('div');
    let html = `<div style="padding: 30px; font-family: sans-serif;"><h1>Полный реестр: Акбауыр II</h1><table>...</table></div>`;
    element.innerHTML = html;
    // @ts-ignore
    html2pdf().from(element).set({ margin: 5, filename: 'AKBAUYR_MASTER_REESTR.pdf' }).save();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-32">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-black uppercase text-white italic tracking-tighter flex items-center gap-3 text-gradient">
            <Database className="text-[#ffb100]" size={28} /> База 2023-2025
          </h2>
          <p className="text-slate-500 text-[10px] uppercase font-black mt-1 tracking-widest">Всего артефактов: {artifacts.length}</p>
        </div>
        
        <button 
          onClick={exportAllPDF}
          className="btn-primary px-8 py-4 rounded-2xl flex items-center gap-2 shadow-lg"
        >
          <FileDown size={14} /> Скачать реестр (PDF)
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4 glass-card p-6 rounded-2xl">
        <div className="flex items-center bg-black/40 border border-white/10 px-4 py-2 gap-3 flex-1 min-w-[250px] rounded-xl focus-within:border-[#ffb100]/50 transition-all">
          <Search size={16} className="text-slate-500" />
          <input 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            placeholder="ПОИСК ПО ШИФРУ ИЛИ ТИПУ..." 
            className="bg-transparent text-[10px] uppercase font-black p-2 focus:outline-none text-white w-full tracking-widest" 
          />
        </div>
        
        <div className="flex items-center bg-black/40 border border-white/10 px-4 py-2 gap-3 rounded-xl">
          <Filter size={16} className="text-slate-500" />
          <select 
            value={selectedCategory} 
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-transparent text-[10px] uppercase font-black text-[#ffb100] focus:outline-none py-2 cursor-pointer"
          >
            {['ALL', 'Мотыги', 'Молоты', 'Точила', 'Зернотерки', 'Диски', 'Заготовки', 'Фрагменты'].map(c => (
              <option key={c} value={c} className="bg-[#0a0c10]">{c === 'ALL' ? 'ВСЕ ТИПЫ' : c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="glass-card border-white/5 overflow-x-auto rounded-3xl">
        <table className="w-full text-left min-w-[900px]">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="px-8 py-6 text-[9px] font-black uppercase text-slate-500 tracking-widest">Шифр</th>
              <th className="px-8 py-6 text-[9px] font-black uppercase text-slate-500 tracking-widest">Орудие / Категория</th>
              <th className="px-8 py-6 text-[9px] font-black uppercase text-slate-500 tracking-widest">Сектор</th>
              <th className="px-8 py-6 text-[9px] font-black uppercase text-slate-500 tracking-widest">Материал</th>
              <th className="px-8 py-6 text-[9px] font-black uppercase text-slate-500 tracking-widest text-center">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredItems.map((item) => (
              <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                <td className="px-8 py-5 text-xs font-mono text-[#ffb100] font-black">{item.id}</td>
                <td className="px-8 py-5">
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-white uppercase tracking-tighter">{item.name}</span>
                    <span className="text-[8px] text-[#ffb100] font-black uppercase tracking-widest mt-0.5">{getCategory(item.name)}</span>
                  </div>
                </td>
                <td className="px-8 py-5 text-xs text-white font-bold">{item.square}</td>
                <td className="px-8 py-5 text-xs text-slate-500 italic">{item.material}</td>
                <td className="px-8 py-5">
                  <div className="flex items-center justify-center gap-3">
                    <button 
                      onClick={() => exportItemPDF(item)}
                      className="p-3 bg-white/5 hover:bg-[#ffb100] hover:text-black text-[#ffb100] border border-white/10 rounded-xl transition-all"
                      title="Экспорт Паспорта PDF"
                    >
                      <FileText size={16} />
                    </button>
                    <button onClick={() => onDelete(item.id)} className="text-slate-700 hover:text-red-500 p-3 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredItems.length === 0 && (
          <div className="py-24 text-center text-slate-700 uppercase text-[10px] font-black tracking-[0.5em]">Нет данных для отображения</div>
        )}
      </div>
    </div>
  );
};

export default Registry;