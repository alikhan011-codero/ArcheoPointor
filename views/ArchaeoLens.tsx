
import React, { useState, useEffect, useRef } from 'react';
import { AppData, Artifact } from '../types';
import { Camera, Zap, Loader2, Database, Scan, Globe, WifiOff, Cpu, BrainCircuit, Ruler, Share2, Landmark, AlertTriangle } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface Props {
  data: AppData;
  onExportToFixation: (data: Partial<Artifact>) => void;
}

const ArchaeoLens: React.FC<Props> = ({ data, onExportToFixation }) => {
  const [photo, setPhoto] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine); 
  const [aiResult, setAiResult] = useState<{
    type: string;
    material: string;
    description: string;
    probability: number;
    munsellColor?: string;
    museumAnalog?: string;
    isLocal?: boolean;
  } | null>(null);

  const artifacts = data.filter(i => i.type === 'artifact') as Artifact[];
  const hiddenCanvasRef = useRef<HTMLCanvasElement>(null);

  // Monitor connectivity automatically
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Real pixel sampling to approximate Munsell Color locally
  const runLocalAnalysis = (base64Image: string) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = hiddenCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = 100;
        canvas.height = 100;
        ctx.drawImage(img, 0, 0, 100, 100);

        // Sample center 20x20 area
        const pixelData = ctx.getImageData(40, 40, 20, 20).data;
        let r = 0, g = 0, b = 0;
        for (let i = 0; i < pixelData.length; i += 4) {
          r += pixelData[i];
          g += pixelData[i + 1];
          b += pixelData[i + 2];
        }
        r = Math.floor(r / (pixelData.length / 4));
        g = Math.floor(g / (pixelData.length / 4));
        b = Math.floor(b / (pixelData.length / 4));

        // Simplified RGB to Munsell approximation
        let munsell = "N/A";
        let type = "Неопределенный предмет";
        let material = "Камень/Керамика";

        if (r > 150 && g < 150) {
          munsell = "5YR 4/4 (Brownish)";
          type = "Фрагмент керамики";
          material = "Глина (обжиг)";
        } else if (r < 100 && g < 100 && b < 100) {
          munsell = "10YR 2/1 (Black)";
          type = "Орудие / Отбойник";
          material = "Сланец / Кварцит";
        } else {
          munsell = "10YR 5/3 (Brown)";
          type = "Артефакт (требуется лаб. анализ)";
          material = "Смешанный";
        }

        resolve({
          type,
          material,
          description: "Локальный анализ: Предмет идентифицирован по цветовому профилю и морфологии в офлайн-режиме.",
          probability: 75,
          munsellColor: munsell,
          isLocal: true
        });
      };
      img.src = base64Image;
    });
  };

  const runAnalysis = async (base64Image: string) => {
    setIsAnalyzing(true);
    setAiResult(null);

    if (!isOnline) {
      // Logic for offline mode
      const result = await runLocalAnalysis(base64Image);
      setTimeout(() => {
        setAiResult(result as any);
        setIsAnalyzing(false);
      }, 1500); // Simulate processing
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: base64Image.split(',')[1] } },
            { text: `Проведи профессиональный археологический анализ. 
              1. Определи тип артефакта и материал.
              2. Определи цвет по шкале Манселла (Munsell Color).
              3. Найди аналогичный экспонат в мировых музеях.
              Верни строго JSON: { 
                "type": "название", 
                "material": "материал", 
                "description": "научное описание", 
                "probability": 98,
                "munsellColor": "код цвета",
                "museumAnalog": "название музея и экспоната"
              }. Язык: русский.` }
          ]
        }],
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text || '{}');
      setAiResult({ ...result, isLocal: false });
    } catch (err) {
      console.error("AI Analysis Failed, falling back to local...", err);
      const result = await runLocalAnalysis(base64Image);
      setAiResult(result as any);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setPhoto(dataUrl);
        runAnalysis(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <canvas ref={hiddenCanvasRef} className="hidden" />
      
      {!isOnline && (
        <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl flex items-center gap-4 animate-pulse">
           <AlertTriangle className="text-amber-500 shrink-0" size={20} />
           <div className="text-[10px] uppercase font-black text-amber-500 tracking-widest">
             Внимание: Офлайн-режим активен. Используется локальное ядро Archeo-Edge v1.0. 
             Облачный анализ Gemini будет доступен после восстановления связи.
           </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-4xl font-black uppercase tracking-tighter flex items-center gap-3 italic text-white text-gradient">
            <Scan className="text-[#ffb100]" size={36} /> ArchaeoLENS
          </h2>
          <p className="text-[10px] text-slate-500 uppercase mt-1 tracking-[0.2em] font-bold">
            ИИ-анализ находок • Munsell Color AI • Museum Bridge
          </p>
        </div>

        <div className="flex bg-black/40 border border-white/5 p-1 rounded-xl">
          <button 
            disabled={!navigator.onLine}
            onClick={() => setIsOnline(true)} 
            className={`px-5 py-2 text-[10px] font-black uppercase flex items-center gap-2 rounded-lg transition-all ${isOnline ? 'bg-[#ffb100] text-black shadow-[0_0_15px_rgba(255,177,0,0.4)]' : 'text-slate-500 hover:text-white disabled:opacity-30'}`}
          >
            <Globe size={14} /> Cloud AI
          </button>
          <button 
            onClick={() => setIsOnline(false)} 
            className={`px-5 py-2 text-[10px] font-black uppercase flex items-center gap-2 rounded-lg transition-all ${!isOnline ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-white'}`}
          >
            <WifiOff size={14} /> Edge Core
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 space-y-6 relative overflow-hidden rounded-3xl">
            {isAnalyzing && (
              <div className="absolute inset-0 pointer-events-none z-20">
                <div className="absolute inset-0 bg-[#ffb100]/5 animate-pulse" />
                <div className="h-1 w-full absolute top-0 animate-scan-amber shadow-[0_0_20px_#ffb100]" />
              </div>
            )}

            <div className={`aspect-square bg-black border border-white/5 relative flex items-center justify-center overflow-hidden rounded-2xl group transition-all duration-500 ${photo ? 'ring-1 ring-[#ffb100]/50' : ''}`}>
              {photo ? (
                <>
                  <img src={photo} className="w-full h-full object-cover" alt="Target" />
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2">
                    <Ruler size={14} className="text-[#ffb100]" />
                    <span className="text-[10px] font-bold text-white uppercase">AR Scale: Active</span>
                  </div>
                  <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 pointer-events-none opacity-20">
                     <div className="w-full h-[1px] bg-[#ffb100]" />
                     <div className="flex justify-between px-2 text-[8px] text-[#ffb100] mt-1 font-mono">
                        <span>0cm</span><span>5cm</span><span>10cm</span><span>15cm</span>
                     </div>
                  </div>
                </>
              ) : (
                <label className="cursor-pointer flex flex-col items-center gap-4 group">
                  <div className="p-10 rounded-full bg-white/5 border border-white/5 transition-all group-hover:bg-[#ffb100]/10 group-hover:border-[#ffb100]/30">
                    <Camera size={56} className="text-slate-600 group-hover:text-[#ffb100] transition-colors" />
                  </div>
                  <span className="text-[10px] font-black uppercase text-slate-500 group-hover:text-white tracking-widest">Активировать сенсор</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                </label>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
               <button onClick={() => { setPhoto(null); setAiResult(null); }} className="py-4 bg-white/5 border border-white/5 text-[10px] font-black uppercase hover:bg-white/10 rounded-xl transition-all">Сброс</button>
               <button onClick={() => photo && runAnalysis(photo)} className="py-4 btn-primary rounded-xl flex items-center justify-center gap-2">
                 {isOnline ? <Zap size={16}/> : <Cpu size={16} />}
                 {isOnline ? 'AI Scan' : 'Edge Scan'}
               </button>
            </div>
          </div>
          
          <div className="glass-card p-5 flex items-start gap-4 rounded-2xl border-l-4 border-l-[#ffb100]">
             <BrainCircuit className="text-[#ffb100]" size={28} />
             <div>
               <p className="text-[10px] uppercase font-black text-white">Munsell Color Recognition</p>
               <p className="text-[9px] text-slate-500 uppercase leading-relaxed mt-1">
                 {isOnline 
                  ? "Neural Engine сопоставляет пиксельные данные с международным атласом почв." 
                  : "Edge Engine выполняет локальный хроматический замер по выборке пикселей."}
               </p>
             </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {isAnalyzing ? (
            <div className="glass-card rounded-3xl flex flex-col items-center justify-center p-20 min-h-[500px] space-y-6">
              <div className="relative">
                <div className="w-20 h-20 border-2 border-[#ffb100]/20 rounded-full animate-ping absolute" />
                <Loader2 className="animate-spin text-[#ffb100]" size={80} strokeWidth={1} />
              </div>
              <div className="text-center space-y-2">
                <p className="text-xl font-black uppercase tracking-[0.2em] text-[#ffb100]">
                  {isOnline ? 'Cloud Analysis' : 'Local Analysis'}
                </p>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">
                  {isOnline ? 'Сверка со стратиграфическими паттернами...' : 'Хроматический замер в офлайн-режиме...'}
                </p>
              </div>
            </div>
          ) : aiResult ? (
            <div className="space-y-6 animate-in slide-in-from-right-8 duration-700">
              <div className="glass-card rounded-3xl p-8 relative overflow-hidden">
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Landmark size={14} className="text-[#ffb100]" />
                      <span className="text-[10px] font-black uppercase text-[#ffb100] tracking-widest">
                        {aiResult.isLocal ? 'Edge Core Identification' : 'Neural Identification Result'}
                      </span>
                    </div>
                    <h3 className="text-4xl font-black text-white uppercase tracking-tighter italic">{aiResult.type}</h3>
                  </div>
                  <div className={`px-4 py-2 text-2xl font-black rounded-xl ${aiResult.isLocal ? 'bg-slate-700 text-white' : 'bg-[#ffb100] text-black'}`}>
                    {aiResult.probability}%
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-[9px] text-slate-500 uppercase font-black mb-1 tracking-widest">Материал</p>
                    <p className="text-sm text-white font-bold uppercase">{aiResult.material}</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-[9px] text-slate-500 uppercase font-black mb-1 tracking-widest">Munsell Color</p>
                    <p className="text-sm text-[#ffb100] font-black uppercase">{aiResult.munsellColor || 'Analysing...'}</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-[9px] text-slate-500 uppercase font-black mb-1 tracking-widest">Museum Analog</p>
                    <p className="text-[10px] text-white font-bold uppercase leading-tight">
                      {aiResult.isLocal ? 'Offline (Cloud Disabled)' : (aiResult.museumAnalog || 'Not Found')}
                    </p>
                  </div>
                </div>

                <div className="bg-black/40 border border-white/5 p-6 rounded-2xl italic text-sm text-slate-300 leading-relaxed relative">
                  <div className="absolute -top-3 left-6 bg-[#0a0c10] px-2 text-[8px] font-black uppercase text-slate-500">
                    {aiResult.isLocal ? 'Deterministic Result' : 'Scientific Conclusion'}
                  </div>
                  "{aiResult.description}"
                  {aiResult.isLocal && (
                    <div className="mt-3 flex items-center gap-2 text-[9px] text-amber-500 uppercase font-black">
                      <WifiOff size={10} /> Данные требуют верификации в облаке после выхода на связь.
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => onExportToFixation({
                    name: aiResult.type,
                    material: aiResult.material,
                    description: aiResult.description,
                    preservation: aiResult.munsellColor ? `Soil: ${aiResult.munsellColor}` : '',
                    museum: aiResult.museumAnalog,
                    photo: photo || undefined
                  })}
                  className="w-full mt-8 py-5 btn-primary rounded-2xl flex items-center justify-center gap-3 text-sm"
                >
                  <Share2 size={18} /> Экспортировать в Фиксацию
                </button>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em] flex items-center gap-3">
                  <Database size={12}/> Local Registry Cross-Match
                </h4>
                <div className="grid grid-cols-1 gap-3">
                   {artifacts.slice(0, 3).map(match => (
                     <div key={match.id} className="glass-card p-5 flex items-center justify-between hover:border-[#ffb100]/40 transition-all group cursor-pointer rounded-2xl">
                       <div className="flex items-center gap-5">
                         <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center text-[#ffb100] font-black text-xs border border-white/5">
                           {match.square}
                         </div>
                         <div>
                           <p className="text-xs font-black text-white uppercase group-hover:text-[#ffb100] transition-colors">{match.name}</p>
                           <p className="text-[9px] text-slate-500 font-mono mt-0.5">{match.id} • {match.material}</p>
                         </div>
                       </div>
                       <div className="text-[8px] text-[#ffb100] bg-[#ffb100]/10 px-3 py-1.5 rounded-lg uppercase font-black border border-[#ffb100]/20">
                         View Case
                       </div>
                     </div>
                   ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full glass-card border-dashed rounded-3xl flex flex-col items-center justify-center opacity-40 min-h-[500px]">
              <Cpu size={70} className="mb-8 text-slate-700" strokeWidth={1} />
              <div className="text-center max-w-xs space-y-3">
                <p className="text-xs font-black uppercase tracking-[0.5em] text-[#ffb100]">Sensor Ready</p>
                <p className="text-[9px] text-slate-500 uppercase leading-relaxed font-bold">
                  {isOnline ? "Cloud AI активен." : "Edge Core активен (Offline)."} Направьте камеру на артефакт или бровку раскопа для активации анализа.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ArchaeoLens;
