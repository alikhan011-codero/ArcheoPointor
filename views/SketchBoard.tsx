
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Sketch } from '../types';
import { 
  Upload, Compass, Trash2, Save, Eraser, PenTool, Undo2, Redo2,
  Minus, Grid, Image as ImageIcon, Palette, X
} from 'lucide-react';

interface Props {
  onSave: (sketch: Sketch) => void;
  initialData: string | null;
  onUpdate: (data: string) => void;
}

type Tool = 'ink' | 'eraser' | 'dotted';

const SketchBoard: React.FC<Props> = ({ onSave, initialData, onUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [tool, setTool] = useState<Tool>('ink');
  const [color, setColor] = useState('#000000');
  const [brushWidth, setBrushWidth] = useState(2);
  const [overlay, setOverlay] = useState<string | null>(null);
  const [opacity, setOpacity] = useState(0.4);
  const [showGrid, setShowGrid] = useState(true);
  const [history, setHistory] = useState<string[]>([]);
  const [historyStep, setHistoryStep] = useState(-1);

  // Инициализация холста
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    if (initialData) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        saveHistory();
      };
      img.src = initialData;
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      saveHistory();
    }
  }, []);

  const saveHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const data = canvas.toDataURL();
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(data);
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
    onUpdate(data);
  }, [history, historyStep, onUpdate]);

  const undo = () => {
    if (historyStep <= 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const step = historyStep - 1;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      setHistoryStep(step);
    };
    img.src = history[step];
  };

  const redo = () => {
    if (historyStep >= history.length - 1) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const step = historyStep + 1;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      setHistoryStep(step);
    };
    img.src = history[step];
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    const { x, y } = getCoordinates(e);
    setDrawing(true);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushWidth;
    
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
    }

    ctx.setLineDash(tool === 'dotted' ? [5, 5] : []);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (drawing) {
      setDrawing(false);
      saveHistory();
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setOverlay(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleFinalSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const ectx = exportCanvas.getContext('2d')!;

    ectx.fillStyle = '#fcfaf5';
    ectx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    if (overlay) {
      const img = new Image();
      img.onload = () => {
        ectx.globalAlpha = opacity;
        const hRatio = canvas.width / img.width;
        const vRatio = canvas.height / img.height;
        const ratio = Math.min(hRatio, vRatio);
        const centerShiftX = (canvas.width - img.width * ratio) / 2;
        const centerShiftY = (canvas.height - img.height * ratio) / 2;
        ectx.drawImage(img, 0, 0, img.width, img.height, centerShiftX, centerShiftY, img.width * ratio, img.height * ratio);
        
        ectx.globalAlpha = 1.0;
        ectx.drawImage(canvas, 0, 0);
        
        onSave({ 
          id: `PLN-${Date.now()}`, 
          name: 'ЧЕРТЕЖ', 
          image: exportCanvas.toDataURL('image/png'), 
          date: new Date().toLocaleString(), 
          type: 'sketch' 
        });
      };
      img.src = overlay;
    } else {
      ectx.drawImage(canvas, 0, 0);
      onSave({ 
        id: `PLN-${Date.now()}`, 
        name: 'ЧЕРТЕЖ', 
        image: exportCanvas.toDataURL('image/png'), 
        date: new Date().toLocaleString(), 
        type: 'sketch' 
      });
    }
  };

  return (
    <div className="space-y-6 animate-in zoom-in-95 duration-500 pb-20">
      <div className="flex justify-between items-center glass-card p-4 rounded-2xl border-white/5 shadow-lg">
        <div className="flex gap-2 bg-black/40 p-1 rounded-xl border border-white/5">
          <button onClick={undo} className="p-2 text-slate-400 hover:text-[#ffb100] transition-colors" title="Назад"><Undo2 size={18}/></button>
          <button onClick={redo} className="p-2 text-slate-400 hover:text-[#ffb100] transition-colors" title="Вперед"><Redo2 size={18}/></button>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex gap-1">
            {[
              { id: 'ink', icon: PenTool, label: 'Перо' },
              { id: 'eraser', icon: Eraser, label: 'Ластик' },
              { id: 'dotted', icon: Minus, label: 'Пунктир' },
            ].map(t => (
              <button 
                key={t.id}
                onClick={() => setTool(t.id as Tool)}
                className={`p-2.5 rounded-lg transition-all ${tool === t.id ? 'bg-[#ffb100] text-black shadow-lg shadow-[#ffb100]/20' : 'text-slate-500 hover:bg-white/5'}`}
                title={t.label}
              >
                <t.icon size={18} />
              </button>
            ))}
          </div>
          
          <div className="h-6 w-[1px] bg-white/10" />
          
          <button onClick={handleFinalSave} className="btn-primary px-6 py-2.5 rounded-xl text-[10px] flex items-center gap-2 shadow-md">
            <Save size={14}/> Сохранить
          </button>
          
          <button onClick={() => { if(confirm('Очистить поле?')) { canvasRef.current?.getContext('2d')?.clearRect(0,0,850,600); saveHistory(); } }} className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
            <Trash2 size={18}/>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 glass-card rounded-3xl p-6 bg-[#0a0c10] border-white/5 flex items-center justify-center overflow-auto custom-scrollbar shadow-inner">
          <div className="relative bg-[#fcfaf5] shadow-2xl rounded-sm overflow-hidden border border-black/10" style={{ width: 850, height: 600 }}>
            {showGrid && (
              <div className="absolute inset-0 pointer-events-none opacity-[0.05] z-0" 
                   style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '25px 25px' }} />
            )}
            {overlay && (
              <img 
                src={overlay} 
                className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none z-[1]"
                style={{ opacity }}
              />
            )}
            <canvas 
              ref={canvasRef}
              width={850}
              height={600}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="cursor-crosshair relative z-10 block touch-none"
            />
          </div>
        </div>

        <div className="w-full lg:w-72 space-y-4">
          <div className="glass-card p-6 rounded-2xl space-y-6 shadow-xl border-white/5">
            <div className="space-y-3">
              <label className="text-[9px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-2"><Palette size={12}/> Цвет линии</label>
              <div className="grid grid-cols-5 gap-2">
                {['#000000', '#ffb100', '#8b4513', '#ff0000', '#00ff41', '#00d4ff', '#ffffff', '#555555', '#333333', '#d4bc8d'].map(c => (
                  <button 
                    key={c}
                    onClick={() => { setColor(c); setTool('ink'); }}
                    className={`aspect-square rounded-lg border-2 transition-all ${color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/5">
              <div className="flex justify-between text-[9px] font-black uppercase text-slate-500 tracking-widest">
                <span>Толщина</span>
                <span className="text-[#ffb100] font-mono">{brushWidth}px</span>
              </div>
              <input type="range" min="1" max="25" value={brushWidth} onChange={e => setBrushWidth(parseInt(e.target.value))} className="w-full h-1 bg-white/5 accent-[#ffb100] appearance-none rounded-full cursor-pointer" />
            </div>

            <div className="space-y-3 pt-4 border-t border-white/5">
              <div className="flex justify-between items-center text-[9px] font-black uppercase text-slate-500 tracking-widest">
                <span className="flex items-center gap-2"><ImageIcon size={12}/> Подложка (Скан)</span>
                {overlay && <button onClick={() => setOverlay(null)} className="text-red-500 p-1 hover:bg-red-500/10 rounded-md"><X size={14}/></button>}
              </div>
              {!overlay ? (
                <label className="w-full bg-white/5 border border-white/10 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-[#ffb100]/50 transition-all group">
                  <Upload size={20} className="text-slate-600 group-hover:text-[#ffb100] mb-2" />
                  <span className="text-[8px] font-black uppercase text-slate-600">Загрузить скан</span>
                  <input type="file" className="hidden" onChange={handleUpload} accept="image/*" />
                </label>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between text-[9px] font-black uppercase text-slate-500 tracking-widest">
                    <span>Прозрачность</span>
                    <span>{Math.round(opacity * 100)}%</span>
                  </div>
                  <input type="range" min="0" max="100" value={opacity * 100} onChange={e => setOpacity(parseInt(e.target.value) / 100)} className="w-full h-1 bg-white/5 accent-slate-600 appearance-none rounded-full cursor-pointer" />
                </div>
              )}
            </div>

            <button 
              onClick={() => {
                const ctx = canvasRef.current?.getContext('2d');
                if (ctx) {
                  ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.setLineDash([]);
                  ctx.beginPath(); ctx.moveTo(800, 70); ctx.lineTo(800, 30); ctx.lineTo(790, 45); ctx.moveTo(800, 30); ctx.lineTo(810, 45); ctx.stroke();
                  ctx.fillStyle = color; ctx.font = "bold 16px Inter"; ctx.fillText("N", 793, 88);
                  saveHistory();
                }
              }}
              className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-[9px] font-black uppercase flex items-center justify-center gap-2 text-slate-500 hover:text-[#ffb100] transition-all shadow-md active:scale-95"
            >
              <Compass size={18} /> Нанести Север
            </button>
            
            <div className="flex items-center gap-3 pt-2">
              <Grid size={16} className={showGrid ? "text-[#ffb100]" : "text-slate-700"} />
              <span className="text-[9px] font-black uppercase text-slate-600 tracking-widest flex-1">Сетка (Grid)</span>
              <input type="checkbox" checked={showGrid} onChange={e => setShowGrid(e.target.checked)} className="accent-[#ffb100] cursor-pointer w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SketchBoard;
