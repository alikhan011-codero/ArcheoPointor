
import React, { useState, useEffect } from 'react';
import { Artifact } from '../types';
import { Camera, Mic, MapPin, Cpu, Save, User, Calendar, Box, ShieldCheck, Sparkles, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface Props {
  onSave: (art: Artifact) => void;
  count: number;
  // Fix: Add the missing 'prefill' property to the Props interface
  prefill?: Partial<Artifact> | null;
}

const Fixation: React.FC<Props> = ({ onSave, count, prefill }) => {
  // Fix: Use prefill prop to initialize the form state
  const [formData, setFormData] = useState({
    id: prefill?.id || `${new Date().getFullYear()}/RA-${(count + 1).toString().padStart(3, '0')}`,
    name: prefill?.name || '',
    depth: prefill?.depth || 0,
    square: prefill?.square || '',
    description: prefill?.description || '',
    photo: prefill?.photo || '',
    finder: prefill?.finder || '',
    discoveryDate: prefill?.discoveryDate || new Date().toISOString().split('T')[0],
    material: prefill?.material || '',
    preservation: prefill?.preservation || ''
  });
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);

  // Fix: Sync formData with prefill prop when it changes
  useEffect(() => {
    if (prefill) {
      setFormData(prev => ({
        ...prev,
        id: prefill.id || prev.id,
        name: prefill.name || prev.name,
        depth: prefill.depth || prev.depth,
        square: prefill.square || prev.square,
        description: prefill.description || prev.description,
        photo: prefill.photo || prev.photo,
        finder: prefill.finder || prev.finder,
        discoveryDate: prefill.discoveryDate || prev.discoveryDate,
        material: prefill.material || prev.material,
        preservation: prefill.preservation || prev.preservation,
      }));
    }
  }, [prefill]);

  const handleVoice = (field: keyof typeof formData) => {
    // @ts-ignore
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) return alert("Голосовой ввод не поддерживается");
    const rec = new Speech();
    rec.lang = 'ru-RU';
    rec.onresult = (e: any) => {
      const result = e.results[0][0].transcript;
      setFormData(prev => ({ ...prev, [field]: (prev[field] ? prev[field] + ' ' : '') + result }));
    };
    rec.start();
  };

  const analyzeImageWithAI = async (base64Image: string) => {
    setIsAiAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: base64Image.split(',')[1] } },
            { text: "Ты эксперт-археолог. Проанализируй фото. Верни строго JSON: { 'name': 'краткое название типа', 'material': 'материал', 'preservation': 'сохранность', 'description': 'научное описание на 2 предложения' }. Ответь на русском." }
          ]
        }],
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text || '{}');
      setFormData(prev => ({
        ...prev,
        name: result.name || prev.name,
        material: result.material || prev.material,
        preservation: result.preservation || prev.preservation,
        description: result.description || prev.description
      }));
    } catch (err) {
      console.error("AI Vision Error:", err);
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setFormData(prev => ({ ...prev, photo: dataUrl }));
        analyzeImageWithAI(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const getGPS = () => {
    navigator.geolocation.getCurrentPosition(p => {
      setFormData(prev => ({ ...prev, description: prev.description + `\n[GPS: ${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}]` }));
    });
  };

  const handleSubmit = () => {
    if (!formData.name) return alert("Укажите название");
    onSave({ ...formData, type: 'artifact', date: new Date().toLocaleString('ru-RU') });
    setFormData({
      id: `${new Date().getFullYear()}/RA-${(count + 2).toString().padStart(3, '0')}`,
      name: '', depth: 0, square: '', description: '', photo: '', finder: '',
      discoveryDate: new Date().toISOString().split('T')[0], material: '', preservation: ''
    });
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-500 pb-20">
      <div className="flex justify-between items-end">
        <h2 className="text-2xl font-black uppercase flex items-center gap-3 italic tracking-tight">Фиксация <span className="text-[#555] not-italic">ENTRY</span></h2>
        {isAiAnalyzing && (
          <div className="flex items-center gap-2 text-[#00ff41] text-[9px] font-black uppercase animate-pulse">
            <Sparkles size={14} /> AI Vision: Автозаполнение...
          </div>
        )}
      </div>

      <div className="bg-[#111] border border-[#222] p-8 space-y-6 relative overflow-hidden">
        {isAiAnalyzing && <div className="absolute inset-0 bg-[#00ff41]/5 animate-pulse pointer-events-none" />}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-[10px] text-[#00ff41] uppercase font-bold">Полевой ID</label>
            <input readOnly value={formData.id} className="w-full bg-black border border-[#222] p-3 text-[#ffb100] font-mono text-sm focus:outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-[#00ff41] uppercase font-bold">Название / Тип {isAiAnalyzing && '✨'}</label>
            <div className="flex gap-2">
              <input value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="flex-1 bg-black border border-[#222] p-3 text-white text-sm focus:outline-none focus:border-[#00ff41]" placeholder="Напр: Венчик сосуда" />
              <button onClick={() => handleVoice('name')} className="bg-[#222] p-3 hover:text-[#00ff41] transition-colors"><Mic size={18}/></button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-[10px] text-[#00ff41] uppercase font-bold flex items-center gap-2"><User size={12}/> Находчик</label>
            <div className="flex gap-2">
              <input value={formData.finder} onChange={e => setFormData(p => ({ ...p, finder: e.target.value }))} className="flex-1 bg-black border border-[#222] p-3 text-white text-sm focus:outline-none focus:border-[#00ff41]" placeholder="Имя археолога" />
              <button onClick={() => handleVoice('finder')} className="bg-[#222] p-3 hover:text-[#00ff41] transition-colors"><Mic size={18}/></button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-[#00ff41] uppercase font-bold flex items-center gap-2"><Calendar size={12}/> Дата находки</label>
            <input type="date" value={formData.discoveryDate} onChange={e => setFormData(p => ({ ...p, discoveryDate: e.target.value }))} className="w-full bg-black border border-[#222] p-3 text-white text-sm focus:outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <label className="text-[10px] text-[#00ff41] uppercase font-bold">Глубина (Z) см</label>
            <input type="number" value={formData.depth} onChange={e => setFormData(p => ({ ...p, depth: parseInt(e.target.value) }))} className="w-full bg-black border border-[#222] p-3 text-white text-sm focus:outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-[#00ff41] uppercase font-bold">Квадрат</label>
            <input value={formData.square} onChange={e => setFormData(p => ({ ...p, square: e.target.value }))} className="w-full bg-black border border-[#222] p-3 text-white text-sm focus:outline-none uppercase" placeholder="А-14" />
          </div>
          <div className="space-y-1 col-span-2 md:col-span-1">
            <label className="text-[10px] text-[#00ff41] uppercase font-bold">Геолокация</label>
            <button onClick={getGPS} className="w-full h-[46px] bg-[#222] border border-[#333] px-3 text-xs font-bold uppercase hover:bg-[#333] flex items-center justify-center gap-2 transition-colors">
              <MapPin size={14} /> Снять GPS
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-[10px] text-[#00ff41] uppercase font-bold flex items-center gap-2"><Box size={12}/> Материал {isAiAnalyzing && '✨'}</label>
            <input value={formData.material} onChange={e => setFormData(p => ({ ...p, material: e.target.value }))} className="w-full bg-black border border-[#222] p-3 text-white text-sm focus:outline-none focus:border-[#00ff41]" placeholder="Напр: Керамика" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-[#00ff41] uppercase font-bold flex items-center gap-2"><ShieldCheck size={12}/> Сохранность {isAiAnalyzing && '✨'}</label>
            <input value={formData.preservation} onChange={e => setFormData(p => ({ ...p, preservation: e.target.value }))} className="w-full bg-black border border-[#222] p-3 text-white text-sm focus:outline-none focus:border-[#00ff41]" placeholder="Напр: Хорошая" />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] text-[#00ff41] uppercase font-bold">Научное описание {isAiAnalyzing && '✨'}</label>
          <div className="relative">
            <textarea rows={3} value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} className="w-full bg-black border border-[#222] p-4 text-white text-sm focus:outline-none focus:border-[#00ff41] resize-none" placeholder="Доп. комментарии..." />
            <button onClick={() => handleVoice('description')} className="absolute right-4 bottom-4 text-[#555] hover:text-[#00ff41]"><Mic size={18} /></button>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[10px] text-[#00ff41] uppercase font-bold flex items-center gap-2">
            <Camera size={14} /> Фотофиксация
          </label>
          <div className="flex flex-wrap gap-4 items-center">
            <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="cursor-pointer bg-[#222] border border-[#333] px-6 py-3 text-xs font-bold uppercase hover:bg-[#00ff41] hover:text-black transition-all">
              {isAiAnalyzing ? <Loader2 className="animate-spin" size={16}/> : formData.photo ? 'Сменить фото' : 'Загрузить файл'}
            </label>
            {formData.photo && <span className="text-[9px] text-[#00ff41] font-mono tracking-widest animate-pulse">IMG_LOADED</span>}
          </div>
        </div>

        <button onClick={handleSubmit} className="w-full bg-[#ffb100] text-black py-4 font-black uppercase text-sm flex items-center justify-center gap-3 hover:bg-[#ffb100]/80 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,177,0,0.1)]">
          <Save size={18} /> Занести в базу данных
        </button>
      </div>
    </div>
  );
};

export default Fixation;
