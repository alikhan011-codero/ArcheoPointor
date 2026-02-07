
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, PlusCircle, PenTool, Database, Search, Settings, BookOpen, Map as MapIcon, MessageSquareQuote, Menu, X, Landmark, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import { View, AppData, Artifact } from './types';
import Dashboard from './views/Dashboard';
import Fixation from './views/Fixation';
import SketchBoard from './views/SketchBoard';
import Registry from './views/Registry';
import ArchaeoLens from './views/ArchaeoLens';
import SystemHub from './views/SystemHub';
import FieldJournal from './views/FieldJournal';
import ArchaeoMap from './views/ArchaeoMap';
import ArchaeoChat from './views/ArchaeoChat';
import { FULL_AKBAUYR_DATA } from './data';

const DB_KEY = 'ARCHEOPOINT_MASTER_V2';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [data, setData] = useState<AppData>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [prefilledData, setPrefilledData] = useState<Partial<Artifact> | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  useEffect(() => {
    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    
    const saved = localStorage.getItem(DB_KEY);
    if (saved) {
      try { setData(JSON.parse(saved)); } catch { setData(FULL_AKBAUYR_DATA); }
    } else {
      setData(FULL_AKBAUYR_DATA);
    }
    
    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  useEffect(() => { localStorage.setItem(DB_KEY, JSON.stringify(data)); }, [data]);

  const handleExportToFixation = (exported: Partial<Artifact>) => {
    setPrefilledData(exported);
    setCurrentView(View.FIXATION);
  };

  const navItems = [
    { id: View.DASHBOARD, label: 'Инсайт', icon: LayoutDashboard },
    { id: View.LENS, label: 'ArchaeoLENS', icon: Search },
    { id: View.FIXATION, label: 'Фиксация', icon: PlusCircle },
    { id: View.SKETCH, label: 'Чертеж', icon: PenTool },
    { id: View.MAP, label: 'ГИС Карта', icon: MapIcon },
    { id: View.AI_CHAT, label: 'ИИ Эксперт', icon: MessageSquareQuote },
    { id: View.DATABASE, label: 'Реестр', icon: Database },
    { id: View.JOURNAL, label: 'Дневник', icon: BookOpen },
    { id: View.SYSTEM, label: 'Ядро', icon: Landmark }
  ];

  const renderView = () => {
    switch(currentView) {
      case View.DASHBOARD: return <Dashboard data={data} onImport={setData} onClear={() => setData([])} />;
      case View.FIXATION: return <Fixation onSave={(a) => { setData([a, ...data]); setPrefilledData(null); }} count={data.length} prefill={prefilledData} />;
      case View.LENS: return <ArchaeoLens data={data} onExportToFixation={handleExportToFixation} />;
      case View.SKETCH: return <SketchBoard onSave={(s) => setData([s, ...data])} initialData={null} onUpdate={() => {}} />;
      case View.DATABASE: return <Registry data={data} onDelete={(id) => setData(data.filter(i => i.id !== id))} />;
      case View.JOURNAL: return <FieldJournal data={data} />;
      case View.MAP: return <ArchaeoMap data={data} />;
      case View.AI_CHAT: return <ArchaeoChat data={data} />;
      case View.SYSTEM: return <SystemHub data={data} />;
      default: return <Dashboard data={data} onImport={setData} onClear={() => setData([])} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#050608] text-slate-100 overflow-hidden font-['Inter']">
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden" />}

      <aside className={`fixed inset-y-0 left-0 w-72 bg-[#0a0c10] border-r border-white/5 z-50 transform transition-transform duration-300 lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-8 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-[#ffb100] rounded-xl flex items-center justify-center shadow-lg shadow-[#ffb100]/20">
               <Landmark className="text-black" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tighter uppercase italic leading-none">Archeo<span className="text-[#ffb100]">Point</span></h1>
              <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em] mt-1">Research System v2.5</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 custom-scrollbar overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setCurrentView(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-4 px-4 py-4 rounded-xl transition-all duration-200 group ${currentView === item.id ? 'bg-[#ffb100] text-black font-black shadow-lg shadow-[#ffb100]/10' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
              >
                <item.icon size={18} className={currentView === item.id ? 'text-black' : 'group-hover:text-[#ffb100]'} />
                <span className="text-xs uppercase font-bold tracking-widest">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-8 pt-8 border-t border-white/5">
            <div className={`bg-white/5 p-4 rounded-2xl flex items-center gap-3 transition-colors ${isOnline ? 'border-l-2 border-green-500' : 'border-l-2 border-amber-500'}`}>
              <div className={`w-2 h-2 rounded-full animate-pulse ${isOnline ? 'bg-green-500' : 'bg-amber-500'}`} />
              <div className="text-[10px] uppercase font-black tracking-widest text-slate-400">
                {isOnline ? 'Cloud Active' : 'Edge Mode (Offline)'}
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#050608]/80 backdrop-blur-md z-30">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-400 hover:text-white transition-colors">
            <Menu size={24} />
          </button>
          
          <div className="hidden lg:flex items-center gap-6">
             <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Active Site</span>
                <span className="text-xs font-bold text-white">AKBAUYR II VALLEY</span>
             </div>
             <div className="h-6 w-px bg-white/5" />
             <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Date</span>
                <span className="text-xs font-bold text-white">{new Date().toLocaleDateString('ru-RU')}</span>
             </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 bg-[#ffb100]/10 text-[#ffb100] px-4 py-2 rounded-xl text-[10px] font-black uppercase border border-[#ffb100]/20">
                <ShieldCheck size={14} /> Master DB Linked
             </div>
             {isOnline ? <Wifi className="text-green-500" size={18} /> : <WifiOff className="text-amber-500" size={18} />}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar relative z-10">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;