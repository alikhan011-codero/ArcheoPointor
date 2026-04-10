
import React, { useState, useMemo, useRef, Suspense } from 'react';
import { AppData, Artifact, CategoryIcons } from '../types';
import { Trash2, Search, FileDown, Filter, FileText, Database, Image as ImageIcon, Upload, X, Box, Download, BoxSelect } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage, useGLTF } from '@react-three/drei';

interface Props {
  data: AppData;
  onDelete: (id: string) => void;
  categoryIcons: CategoryIcons;
  onUpdateIcons: (icons: CategoryIcons) => void;
  onUpdateItem?: (item: Artifact) => void;
}

const CATEGORIES = ['Мотыги', 'Молоты', 'Точила', 'Зернотерки', 'Диски', 'Заготовки', 'Фрагменты'];

const ModelViewer = ({ url }: { url: string }) => {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
};

const Registry: React.FC<Props> = ({ data, onDelete, categoryIcons, onUpdateIcons, onUpdateItem }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [showIconManager, setShowIconManager] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelInputRef = useRef<HTMLInputElement>(null);
  const [activeCategoryForIcon, setActiveCategoryForIcon] = useState<string | null>(null);
  const [activeItemForModel, setActiveItemForModel] = useState<string | null>(null);
  const [viewingModel, setViewingModel] = useState<string | null>(null);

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

  const exportCSV = () => {
    const headers = ['ID', 'Название', 'Квадрат', 'Глубина', 'Материал', 'Сохранность', 'Дата', 'Описание'];
    const rows = artifacts.map(a => [
      a.id, a.name, a.square, a.depth || '', a.material, a.preservation, a.date, a.description
    ]);
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AKBAUYR_DATABASE_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleModelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeItemForModel && onUpdateItem) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const item = artifacts.find(a => a.id === activeItemForModel);
        if (item) {
          onUpdateItem({ ...item, model3d: reader.result as string });
        }
        setActiveItemForModel(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeCategoryForIcon) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateIcons({
          ...categoryIcons,
          [activeCategoryForIcon]: reader.result as string
        });
        setActiveCategoryForIcon(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeIcon = (category: string) => {
    const newIcons = { ...categoryIcons };
    delete newIcons[category];
    onUpdateIcons(newIcons);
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
        
        <div className="flex gap-3">
          <button 
            onClick={() => setShowIconManager(!showIconManager)}
            className={`px-6 py-4 rounded-2xl flex items-center gap-2 shadow-lg transition-all ${showIconManager ? 'bg-[#ffb100] text-black' : 'bg-white/5 text-white border border-white/10 hover:bg-white/10'}`}
          >
            <ImageIcon size={14} /> {showIconManager ? 'Закрыть иконки' : 'Управление иконками'}
          </button>
          <button 
            onClick={exportCSV}
            className="px-6 py-4 rounded-2xl flex items-center gap-2 shadow-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all"
          >
            <Download size={14} /> Экспорт CSV
          </button>
          <button 
            onClick={exportAllPDF}
            className="btn-primary px-8 py-4 rounded-2xl flex items-center gap-2 shadow-lg"
          >
            <FileDown size={14} /> Скачать реестр (PDF)
          </button>
        </div>
      </div>

      {showIconManager && (
        <div className="glass-card p-8 rounded-3xl border-[#ffb100]/20 animate-in slide-in-from-top duration-300">
          <h3 className="text-[10px] font-black uppercase text-[#ffb100] tracking-[0.3em] mb-6">Кастомизация иконок категорий</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {CATEGORIES.map(cat => (
              <div key={cat} className="flex flex-col items-center gap-3 p-4 bg-black/40 border border-white/5 rounded-2xl relative group">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden relative">
                  {categoryIcons[cat] ? (
                    <>
                      <img src={categoryIcons[cat]} alt={cat} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => removeIcon(cat)}
                        className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={16} className="text-red-500" />
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={() => {
                        setActiveCategoryForIcon(cat);
                        fileInputRef.current?.click();
                      }}
                      className="text-slate-600 hover:text-[#ffb100] transition-colors"
                    >
                      <Upload size={20} />
                    </button>
                  )}
                </div>
                <span className="text-[8px] font-black uppercase tracking-widest text-center text-slate-400">{cat}</span>
              </div>
            ))}
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleIconUpload} 
            accept="image/*" 
            className="hidden" 
          />
        </div>
      )}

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
            <option value="ALL" className="bg-[#0a0c10]">ВСЕ ТИПЫ</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c} className="bg-[#0a0c10]">{c}</option>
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
            {filteredItems.map((item) => {
              const category = getCategory(item.name);
              const icon = categoryIcons[category];
              return (
                <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-5 text-xs font-mono text-[#ffb100] font-black">{item.id}</td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      {icon ? (
                        <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 shrink-0">
                          <img src={icon} alt={category} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                          <ImageIcon size={16} className="text-slate-700" />
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-white uppercase tracking-tighter">{item.name}</span>
                        <span className="text-[8px] text-[#ffb100] font-black uppercase tracking-widest mt-0.5">{category}</span>
                      </div>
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
                      
                      {item.model3d ? (
                        <button 
                          onClick={() => setViewingModel(item.model3d as string)}
                          className="p-3 bg-emerald-500/10 hover:bg-emerald-500 hover:text-white text-emerald-500 border border-emerald-500/20 rounded-xl transition-all"
                          title="Просмотр 3D Модели"
                        >
                          <Box size={16} />
                        </button>
                      ) : (
                        <button 
                          onClick={() => {
                            setActiveItemForModel(item.id);
                            modelInputRef.current?.click();
                          }}
                          className="p-3 bg-white/5 hover:bg-blue-500 hover:text-white text-blue-500 border border-white/10 rounded-xl transition-all"
                          title="Загрузить 3D Модель (.glb)"
                        >
                          <Upload size={16} />
                        </button>
                      )}

                      <button onClick={() => onDelete(item.id)} className="text-slate-700 hover:text-red-500 p-3 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredItems.length === 0 && (
          <div className="py-24 text-center text-slate-700 uppercase text-[10px] font-black tracking-[0.5em]">Нет данных для отображения</div>
        )}
      </div>

      <input 
        type="file" 
        ref={modelInputRef} 
        onChange={handleModelUpload} 
        accept=".glb,.gltf" 
        className="hidden" 
      />

      {viewingModel && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center animate-in fade-in">
          <div className="absolute top-8 right-8">
            <button 
              onClick={() => setViewingModel(null)}
              className="p-4 bg-white/10 hover:bg-red-500 text-white rounded-2xl transition-all"
            >
              <X size={24} />
            </button>
          </div>
          <div className="w-full h-full max-w-6xl max-h-[80vh] bg-[#0a0c10] rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
            <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
              <Suspense fallback={null}>
                <Stage environment="city" intensity={0.6}>
                  <ModelViewer url={viewingModel} />
                </Stage>
              </Suspense>
              <OrbitControls autoRotate autoRotateSpeed={2} makeDefault />
            </Canvas>
          </div>
        </div>
      )}
    </div>
  );
};

export default Registry;