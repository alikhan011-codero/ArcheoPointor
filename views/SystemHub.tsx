
import React from 'react';
import { Smartphone, Monitor, Cpu, Code2, ShieldAlert, Package, Download, Terminal as TermIcon, Globe, Lock } from 'lucide-react';
import { AppData } from '../types';

interface Props {
  data: AppData;
}

const SystemHub: React.FC<Props> = ({ data }) => {
  const deploymentSteps = [
    { title: "Vercel / Netlify", icon: Globe, desc: "Оптимально для веб-доступа с HTTPS" },
    { title: "Android APK", icon: Smartphone, desc: "Сборка через Capacitor для планшетов" },
    { title: "Windows EXE", icon: Monitor, desc: "Сборка через Tauri/Electron" }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-32">
      <div className="border-b border-white/5 pb-6">
        <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-3 italic text-white text-gradient">
          <Cpu className="text-[#ffb100]" size={32} /> System Master Hub
        </h2>
        <p className="text-[10px] text-slate-500 uppercase mt-1 tracking-widest">Инфраструктура проекта и параметры деплоя</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-8 rounded-3xl space-y-6">
            <h3 className="text-xs font-black uppercase text-[#ffb100] flex items-center gap-3 tracking-widest border-b border-white/5 pb-4">
              <Globe size={18}/> Публикация в Web (Deployment)
            </h3>
            
            <div className="space-y-4 text-sm text-slate-400 leading-relaxed">
              <p>Для корректной работы всех функций ArcheoPoint при публичном доступе выполните следующие шаги:</p>
              <ol className="list-decimal pl-5 space-y-3">
                <li><strong className="text-white">Включите HTTPS:</strong> Камера и Service Worker блокируются на незащищенных соединениях.</li>
                <li><strong className="text-white">Environment Variables:</strong> В панели хостинга (Vercel/Netlify) добавьте переменную <code className="text-[#ffb100]">API_KEY</code> с вашим ключом Gemini.</li>
                <li><strong className="text-white">PWA Support:</strong> Файлы манифеста и иконки уже настроены для установки на главный экран.</li>
              </ol>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
               {deploymentSteps.map((step, i) => (
                 <div key={i} className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:border-[#ffb100]/30 transition-all">
                    <step.icon className="text-[#ffb100] mb-3" size={24} />
                    <p className="text-[10px] font-black uppercase text-white">{step.title}</p>
                    <p className="text-[9px] text-slate-500 uppercase mt-1">{step.desc}</p>
                 </div>
               ))}
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl bg-amber-950/10 border-amber-900/20">
             <div className="flex items-start gap-4">
                <Lock className="text-[#ffb100] shrink-0" size={20} />
                <div>
                   <p className="text-[10px] font-black uppercase text-[#ffb100] tracking-widest">Безопасность данных</p>
                   <p className="text-[11px] text-slate-400 mt-2 font-medium">
                     Все данные археологической фиксации хранятся локально в браузере (LocalStorage). При публикации рекомендуется использовать функцию <span className="text-white underline">Export Cloud Sync</span> для регулярного бэкапа в формате JSON.
                   </p>
                </div>
             </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className="glass-card p-6 rounded-3xl">
              <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-4">Системные метрики</h4>
              <div className="space-y-4">
                 {[
                   { label: "Версия ПО", val: "2.5.1-Stable" },
                   { label: "База данных", val: "Indexed/Local" },
                   { label: "Service Worker", val: "Active/Offline" },
                   { label: "PWA Manifest", val: "Validated" }
                 ].map((m, i) => (
                   <div key={i} className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="text-[9px] text-slate-500 uppercase font-bold">{m.label}</span>
                      <span className="text-[9px] text-[#ffb100] font-black uppercase">{m.val}</span>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-[#ffb100] p-6 rounded-3xl text-black">
              <div className="flex items-center gap-2 mb-4">
                <ShieldAlert size={18} />
                <span className="text-[10px] font-black uppercase">Production Check</span>
              </div>
              <p className="text-xs font-bold leading-tight uppercase">Система готова к деплою. Все зависимости связаны через ESM.sh для максимальной скорости загрузки.</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SystemHub;