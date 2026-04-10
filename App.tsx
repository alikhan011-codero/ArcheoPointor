
import React, { useState, useEffect, useMemo, Suspense, useRef, useCallback } from 'react';
import { 
  LayoutDashboard, PlusCircle, PenTool, Database, Search, 
  Landmark, User, Menu, Settings, BookOpen, Map as MapIcon, 
  MessageSquareQuote, Camera, MapPin, Cpu, Save, Calendar, 
  ShieldCheck, Loader2, Tag, FileText, Ruler, ExternalLink, 
  Mic, Square, FileOutput, Trash2, Zap, BrainCircuit, Scan, 
  Globe, WifiOff, Share2, Info, Send, Sparkles, Network, ScrollText,
  TrendingUp, BarChart3, Target, CloudSun, CheckCircle2, ShieldAlert, LogOut
} from 'lucide-react';
import { View, AppData, Artifact, CategoryIcons } from './types';
import { FULL_AKBAUYR_DATA } from './data';

// Импорт компонентов (теперь они стилизованы под единый стандарт)
import Dashboard from './views/Dashboard';
import Fixation from './views/Fixation';
import SketchBoard from './views/SketchBoard';
import Registry from './views/Registry';
import ArchaeoLens from './views/ArchaeoLens';
import FieldJournal from './views/FieldJournal';
import ArchaeoMap from './views/ArchaeoMap';
import ArchaeoChat from './views/ArchaeoChat';
import SystemHub from './views/SystemHub';
import Auth from './views/Auth';

const DB_KEY = 'ARCHEOPOINT_MASTER_PRO_V2';
const ICONS_KEY = 'ARCHEOPOINT_CATEGORY_ICONS';
const TOKEN_KEY = 'ARCHEOPOINT_TOKEN';
const USER_KEY = 'ARCHEOPOINT_USER';

const App: React.FC = () => {
  const [token, setToken] = useState<string | null>(localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<any>(JSON.parse(localStorage.getItem(USER_KEY) || 'null'));
  const [isSyncing, setIsSyncing] = useState(false);

  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [data, setData] = useState<AppData>([]);
  const [categoryIcons, setCategoryIcons] = useState<CategoryIcons>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [prefilled, setPrefilled] = useState<Partial<Artifact> | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);

  // Fetch data from server when logged in
  useEffect(() => {
    if (!token) return;
    
    const fetchData = async () => {
      try {
        const res = await fetch('/api/data', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const serverData = await res.json();
          setData(serverData.data?.length ? serverData.data : FULL_AKBAUYR_DATA);
          setCategoryIcons(serverData.categoryIcons || {});
        } else if (res.status === 401) {
          handleLogout();
        }
      } catch (err) {
        console.error('Failed to fetch data, falling back to local storage', err);
        const saved = localStorage.getItem(`${DB_KEY}_${user?.id}`);
        setData(saved ? JSON.parse(saved) : FULL_AKBAUYR_DATA);
        const savedIcons = localStorage.getItem(`${ICONS_KEY}_${user?.id}`);
        if (savedIcons) setCategoryIcons(JSON.parse(savedIcons));
      }
    };
    
    fetchData();
  }, [token]);

  // Sync data to server and local storage
  const syncData = useCallback(async (newData: AppData, newIcons: CategoryIcons) => {
    if (!token || !user) return;
    
    // Save locally first
    localStorage.setItem(`${DB_KEY}_${user.id}`, JSON.stringify(newData));
    localStorage.setItem(`${ICONS_KEY}_${user.id}`, JSON.stringify(newIcons));
    
    if (!isOnline) return;

    setIsSyncing(true);
    try {
      await fetch('/api/data', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: newData, categoryIcons: newIcons })
      });
    } catch (err) {
      console.error('Failed to sync data to server', err);
    } finally {
      setIsSyncing(false);
    }
  }, [token, user, isOnline]);

  // Wrap state setters to trigger sync
  const handleSetData = (newData: AppData | ((prev: AppData) => AppData)) => {
    setData(prev => {
      const updated = typeof newData === 'function' ? newData(prev) : newData;
      syncData(updated, categoryIcons);
      return updated;
    });
  };

  const handleSetCategoryIcons = (newIcons: CategoryIcons | ((prev: CategoryIcons) => CategoryIcons)) => {
    setCategoryIcons(prev => {
      const updated = typeof newIcons === 'function' ? newIcons(prev) : newIcons;
      syncData(data, updated);
      return updated;
    });
  };

  const handleLogin = (newToken: string, newUser: any) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setData([]);
    setCategoryIcons({});
  };

  if (!token) {
    return <Auth onLogin={handleLogin} />;
  }

  const navItems = [
    { id: View.DASHBOARD, label: 'Аналитика', icon: LayoutDashboard },
    { id: View.LENS, label: 'ArchaeoLENS', icon: Scan },
    { id: View.FIXATION, label: 'Фиксация', icon: PlusCircle },
    { id: View.SKETCH, label: 'Чертеж', icon: PenTool },
    { id: View.MAP, label: 'ГИС Карта', icon: MapIcon },
    { id: View.AI_CHAT, label: 'AI Советник', icon: MessageSquareQuote },
    { id: View.DATABASE, label: 'Реестр', icon: Database },
    { id: View.JOURNAL, label: 'Дневник', icon: BookOpen },
    { id: View.SYSTEM, label: 'Система', icon: Landmark }
  ];

  const renderView = () => {
    switch(currentView) {
      case View.DASHBOARD: return <Dashboard data={data} onImport={handleSetData} onClear={() => handleSetData([])} />;
      case View.FIXATION: return <Fixation onSave={a => { handleSetData([a, ...data]); setPrefilled(null); setCurrentView(View.DATABASE); }} count={data.length} prefill={prefilled} />;
      case View.SKETCH: return <SketchBoard onSave={s => { handleSetData([s, ...data]); setCurrentView(View.DASHBOARD); }} initialData={null} onUpdate={() => {}} />;
      case View.DATABASE: return <Registry data={data} onDelete={id => handleSetData(data.filter(i => i.id !== id))} categoryIcons={categoryIcons} onUpdateIcons={handleSetCategoryIcons} onUpdateItem={updatedItem => handleSetData(data.map(i => i.id === updatedItem.id ? updatedItem : i))} />;
      case View.LENS: return <ArchaeoLens data={data} onExportToFixation={d => { setPrefilled(d); setCurrentView(View.FIXATION); }} />;
      case View.JOURNAL: return <FieldJournal data={data} />;
      case View.MAP: return <ArchaeoMap data={data} />;
      case View.AI_CHAT: return <ArchaeoChat data={data} />;
      case View.SYSTEM: return <SystemHub data={data} />;
      default: return <Dashboard data={data} onImport={handleSetData} onClear={() => handleSetData([])} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#050608] text-slate-100 overflow-hidden font-['Inter'] selection:bg-[#ffb100] selection:text-black">
      {/* Mobile Overlay */}
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] lg:hidden animate-in fade-in duration-300" />}
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-72 bg-[#0a0c10] border-r border-white/5 z-[70] transform transition-transform duration-500 ease-out lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full shadow-2xl shadow-black'}`}>
        <div className="p-8 flex flex-col h-full">
          <div className="flex items-center gap-4 mb-12">
             <div className="w-12 h-12 bg-[#ffb100] rounded-2xl flex items-center justify-center shadow-2xl shadow-[#ffb100]/30 rotate-3 transform hover:rotate-0 transition-transform cursor-pointer">
               <Landmark className="text-black" size={26} />
             </div>
             <div>
               <h1 className="text-2xl font-black tracking-tighter uppercase italic leading-none">Archeo<span className="text-[#ffb100]">Pro</span></h1>
               <p className="text-[9px] text-slate-500 font-black uppercase mt-1 tracking-widest opacity-60">Science Terminal v2.5</p>
             </div>
          </div>

          <nav className="flex-1 space-y-1.5 overflow-y-auto custom-scrollbar pr-2">
             {navItems.map(item => (
               <button 
                 key={item.id} 
                 onClick={() => { setCurrentView(item.id); setSidebarOpen(false); }} 
                 className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all group ${currentView === item.id ? 'bg-[#ffb100] text-black shadow-2xl shadow-[#ffb100]/20' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
               >
                 <item.icon size={18} className={`${currentView === item.id ? 'text-black' : 'text-[#ffb100] opacity-40 group-hover:opacity-100 transition-opacity'}`} /> 
                 {item.label}
               </button>
             ))}
          </nav>

          <div className="mt-auto pt-8 border-t border-white/5">
            <div className="p-5 bg-white/[0.02] border border-white/5 rounded-3xl relative overflow-hidden group hover:border-[#ffb100]/20 transition-all">
              <div className="relative z-10">
                <p className="text-[10px] font-black uppercase text-slate-500 mb-2">Статус узла</p>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                  <span className="text-[10px] font-bold text-white uppercase tracking-widest">{isOnline ? 'Связь активна' : 'Офлайн режим'}</span>
                </div>
              </div>
              <CloudSun size={80} className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-24 border-b border-white/5 flex items-center justify-between px-8 lg:px-12 backdrop-blur-xl bg-[#050608]/80 z-50 shrink-0">
           <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all active:scale-90 shadow-lg">
             <Menu size={24} className="text-[#ffb100]" />
           </button>
           
           <div className="hidden lg:block space-y-1">
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.3em]">Deployment Horizon</span>
              <p className="text-xs font-black text-white uppercase italic tracking-tighter flex items-center gap-2">
                Node-01 <span className="text-[#ffb100]">Akbauyr-II Valley</span> Terminal
              </p>
           </div>

           <div className="flex items-center gap-6">
              <div className="text-right hidden sm:block">
                <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Оператор</p>
                <p className="text-[10px] font-black text-white uppercase tracking-widest">{user?.username || 'Master Specialist'}</p>
              </div>
              <button onClick={handleLogout} className="w-12 h-12 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center shadow-inner hover:border-red-500/40 hover:text-red-500 transition-all cursor-pointer group" title="Выйти">
                <LogOut size={20} className="text-[#ffb100] group-hover:text-red-500 group-hover:scale-110 transition-all" />
              </button>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-12 relative bg-radial-at-tr from-white/[0.01] via-transparent to-transparent">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#ffb100]/20 to-transparent opacity-50" />
           {isSyncing && (
             <div className="absolute top-4 right-4 flex items-center gap-2 text-[9px] font-black uppercase text-[#ffb100] tracking-widest bg-black/40 px-3 py-1.5 rounded-lg border border-[#ffb100]/20 z-50 animate-pulse">
               <Loader2 size={12} className="animate-spin" /> Синхронизация...
             </div>
           )}
           <Suspense fallback={
             <div className="h-full flex flex-col items-center justify-center animate-pulse">
               <Loader2 size={48} className="animate-spin text-[#ffb100] mb-4" />
               <p className="text-[#ffb100] text-[10px] font-black uppercase tracking-[0.4em]">Загрузка модуля...</p>
             </div>
           }>
              {renderView()}
           </Suspense>
        </div>
      </main>
    </div>
  );
};

export default App;
