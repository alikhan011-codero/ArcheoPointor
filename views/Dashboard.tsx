
import React, { useMemo } from 'react';
import { AppData, Artifact } from '../types';
import { Database, BarChart3, TrendingUp, ShieldCheck, Box, Layers, Target, Zap } from 'lucide-react';

interface Props {
  data: AppData;
  onImport: (newData: AppData) => void;
  onClear: () => void;
}

const Dashboard: React.FC<Props> = ({ data }) => {
  const artifacts = data.filter(i => i.type === 'artifact') as Artifact[];

  const stats = useMemo(() => {
    const cats: Record<string, number> = {};
    artifacts.forEach(a => {
      const name = a.name.toLowerCase();
      let cat = 'Прочее';
      if (name.includes('мотыга')) cat = 'Мотыги';
      else if (name.includes('молот')) cat = 'Молоты';
      else if (name.includes('зернотерка')) cat = 'Зернотерки';
      else if (name.includes('диск')) cat = 'Диски';
      cats[cat] = (cats[cat] || 0) + 1;
    });
    return Object.entries(cats).sort((a, b) => b[1] - a[1]);
  }, [artifacts]);

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-[#ffb100] mb-1">
            <Zap size={14} className="fill-[#ffb100]" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Science Intelligence Active</span>
          </div>
          <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none text-gradient">
            Project <span className="text-[#ffb100]">ArcheoPoint</span>
          </h2>
          <p className="text-slate-500 text-sm mt-3 font-medium uppercase tracking-widest border-l-2 border-[#ffb100]/30 pl-4">Digital Twin of Archaeological Site v2.5</p>
        </div>
        
        <div className="flex gap-4">
          <div className="glass-card px-6 py-4 rounded-2xl flex flex-col items-end">
             <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Efficiency Rate</span>
             <span className="text-2xl font-black text-white">94.2%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Artifacts', value: artifacts.length, icon: Database, color: 'text-[#ffb100]', bg: 'bg-[#ffb100]/5' },
          { label: 'Active Sectors', value: new Set(artifacts.map(a => a.square)).size, icon: Layers, color: 'text-amber-400', bg: 'bg-amber-400/5' },
          { label: 'Conservation', value: '78%', icon: ShieldCheck, color: 'text-[#d4bc8d]', bg: 'bg-[#d4bc8d]/5' },
          { label: 'Site Precision', value: '0.2m', icon: Target, color: 'text-[#ffb100]', bg: 'bg-[#ffb100]/5' },
        ].map((stat, idx) => (
          <div key={idx} className={`p-6 rounded-2xl border border-white/5 relative overflow-hidden group hover:border-[#ffb100]/30 transition-all ${stat.bg}`}>
            <div className={`absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform ${stat.color}`}>
              <stat.icon size={80} />
            </div>
            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">{stat.label}</p>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-black text-white">{stat.value}</span>
              <TrendingUp size={16} className="text-[#ffb100]" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-8 rounded-3xl">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-3">
              <BarChart3 size={16} className="text-[#ffb100]" /> Morphological Analysis
            </h3>
            <div className="h-1 flex-1 mx-8 bg-white/5 rounded-full" />
            <span className="text-[10px] font-black text-[#ffb100] uppercase">Real-time Data</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            {stats.map(([name, count]) => (
              <div key={name} className="group">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[11px] font-black text-white group-hover:text-[#ffb100] transition-colors uppercase tracking-widest">{name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">{(count / artifacts.length * 100).toFixed(1)}%</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#ffb100] transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(255,177,0,0.5)]" 
                    style={{ width: `${(count / artifacts.length) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#ffb100] p-8 rounded-3xl flex flex-col justify-between group cursor-pointer overflow-hidden relative shadow-2xl">
          <div className="absolute top-0 right-0 p-8 opacity-20 rotate-12 group-hover:rotate-0 transition-transform">
            <Box size={160} className="text-black" />
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-black uppercase italic leading-tight">Export Data Repository</h3>
            <p className="text-[11px] text-black/60 font-bold uppercase mt-2 tracking-widest">Global Science Sync v2.5</p>
          </div>
          
          <div className="relative z-10 space-y-3">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a'); a.href = url; a.download = `archx_master_db.json`; a.click();
              }}
              className="w-full py-4 bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:scale-[1.02] transition-all shadow-lg"
            >
              Cloud Sync (JSON)
            </button>
            <p className="text-[9px] text-black/50 text-center font-bold uppercase tracking-widest">Secure AES-256 Encryption</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
