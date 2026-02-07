
import React, { useRef, useState, useEffect } from 'react';
import { Sketch } from '../types';
import { Upload, Compass, Trash2, Save, Eraser, PenTool, Layers, Cpu, CheckCircle } from 'lucide-react';

interface Props {
  onSave: (sketch: Sketch) => void;
  initialData: string | null;
  onUpdate: (data: string) => void;
}

const SketchBoard: React.FC<Props> = ({ onSave, initialData, onUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [mode, setMode] = useState<'ink' | 'eraser' | 'dotted' | 'ceramics'>('ink');
  const [brushWidth, setBrushWidth] = useState(2);
  const [overlay, setOverlay] = useState<string | null>(null);
  const [sobelThreshold, setSobelThreshold] = useState(70);
  const [opacity, setOpacity] = useState(0.3);
  const [isProcessing, setIsProcessing] = useState(false);
  const [savedNote, setSavedNote] = useState(false);

  // Инициализация холста с проверкой
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const loadContent = () => {
      if (initialData) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
        };
        img.src = initialData;
      } else {
        ctx.fillStyle = '#fcfaf5';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    };

    loadContent();
  }, [initialData]); // Перезагружаем если initialData изменился

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = (e as unknown as React.TouchEvent).touches[0].clientX;
      clientY = (e as unknown as React.TouchEvent).touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    setDrawing(true);
    ctx.beginPath();
    ctx.moveTo(x, y);
    
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushWidth;
    
    if (mode === 'eraser') {
      ctx.strokeStyle = '#fcfaf5';
      ctx.setLineDash([]);
    } else if (mode === 'dotted') {
      ctx.strokeStyle = '#555555';
      ctx.setLineDash([5, 5]);
    } else if (mode === 'ceramics') {
      ctx.strokeStyle = '#8b4513';
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = '#000000';
      ctx.setLineDash([]);
    }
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
      const canvas = canvasRef.current;
      if (canvas) {
        const dataUrl = canvas.toDataURL();
        onUpdate(dataUrl);
      }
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

  const applySobel = () => {
    if (!overlay || !canvasRef.current) return;
    setIsProcessing(true);

    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      
      const tempCvs = document.createElement('canvas');
      tempCvs.width = canvas.width;
      tempCvs.height = canvas.height;
      const tCtx = tempCvs.getContext('2d')!;
      tCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      const imgData = tCtx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imgData.data;
      const width = canvas.width;
      const height = canvas.height;
      
      const output = ctx.getImageData(0, 0, width, height);
      const outData = output.data;

      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const getLum = (ox: number, oy: number) => {
            const i = ((y + oy) * width + (x + ox)) * 4;
            return (pixels[i] * 0.3 + pixels[i+1] * 0.59 + pixels[i+2] * 0.11);
          };
          const gx = -getLum(-1,-1) + getLum(1,-1) - 2*getLum(-1,0) + 2*getLum(1,0) - getLum(-1,1) + getLum(1,1);
          const gy = -getLum(-1,-1) - 2*getLum(0,-1) - getLum(1,-1) + getLum(-1,1) + 2*getLum(0,1) + getLum(1,1);
          const mag = Math.sqrt(gx*gx + gy*gy);
          if (mag > sobelThreshold) {
            const idx = (y * width + x) * 4;
            outData[idx] = 0; outData[idx+1] = 0; outData[idx+2] = 0; outData[idx+3] = 255;
          }
        }
      }
      ctx.putImageData(output, 0, 0);
      setIsProcessing(false);
      onUpdate(canvas.toDataURL());
    };
    img.src = overlay;
  };

  const saveToRegistry = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const dataUrl = canvas.toDataURL();
    const newSketch: Sketch = {
      id: `PLN-${Date.now()}`,
      name: `ПЛАН ОБЪЕКТА (${new Date().toLocaleDateString('ru-RU')})`,
      image: dataUrl,
      date: new Date().toLocaleString('ru-RU'),
      type: 'sketch'
    };

    onSave(newSketch);
    setSavedNote(true);
    setTimeout(() => setSavedNote(false), 3000);
  };

  const clearCanvas = () => {
    if (window.confirm("Очистить текущий чертеж?")) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx && canvas) {
        ctx.fillStyle = '#fcfaf5';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        onUpdate(canvas.toDataURL());
      }
    }
  };

  return (
    <div className="space-y-6 animate-in zoom-in-95 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3">
          Чертежное бюро PRO
          {isProcessing && <span className="text-xs text-[#00ff41] animate-pulse flex items-center gap-2 font-mono"><Cpu size={14}/> ANALYZING...</span>}
        </h2>
        <div className="flex gap-2 relative">
          {savedNote && (
            <div className="absolute top-[-40px] right-0 bg-[#00ff41] text-black text-[10px] font-bold px-3 py-1 flex items-center gap-2 animate-bounce">
              <CheckCircle size={12}/> СОХРАНЕНО В РЕЕСТР
            </div>
          )}
          <button 
            onClick={saveToRegistry} 
            className="bg-[#ffb100] text-black px-6 py-2 text-[10px] font-black uppercase flex items-center gap-2 hover:bg-[#ffb100]/80 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,177,0,0.2)]"
          >
            <Save size={14}/> В реестр
          </button>
          <button 
            onClick={clearCanvas} 
            className="bg-[#222] text-white px-4 py-2 text-[10px] font-black uppercase hover:bg-red-900/40 transition-all border border-transparent hover:border-red-500"
          >
            <Trash2 size={14}/>
          </button>
        </div>
      </div>

      <div className="flex gap-6 h-[550px]">
        <div className="flex-1 relative bg-[#111] border-2 border-[#222] p-1 shadow-inner overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-4 bg-[#1a1a1a] border-b border-[#222] flex text-[7px] text-[#444] font-mono pointer-events-none">
             {Array.from({length: 40}).map((_,i) => <div key={i} className="flex-1 border-l border-[#222] pl-0.5">{i*2}</div>)}
          </div>
          <div className="absolute top-0 left-0 bottom-0 w-4 bg-[#1a1a1a] border-r border-[#222] flex flex-col text-[7px] text-[#444] font-mono pointer-events-none">
             {Array.from({length: 25}).map((_,i) => <div key={i} className="flex-1 border-t border-[#222] pt-0.5">{i*2}</div>)}
          </div>
          
          <div className="w-full h-full overflow-hidden flex items-center justify-center p-4">
            <div className="relative bg-[#fcfaf5] shadow-2xl">
              {overlay && (
                <img 
                  src={overlay} 
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none z-0"
                  style={{ opacity, filter: 'grayscale(1)' }}
                />
              )}
              <canvas 
                ref={canvasRef}
                width={800}
                height={500}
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
        </div>

        <div className="w-64 shrink-0 space-y-4 flex flex-col">
          <div className="bg-[#111] border border-[#222] p-4 space-y-4">
            <h3 className="text-[10px] font-black uppercase text-[#00ff41] border-b border-[#222] pb-2 flex items-center gap-2"><PenTool size={12}/> Инструменты</h3>
            
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'ink', label: 'Тушь', icon: PenTool },
                { id: 'eraser', label: 'Ластик', icon: Eraser },
                { id: 'dotted', label: 'Пунктир', icon: Layers },
                { id: 'ceramics', label: 'Керамика', icon: PenTool },
              ].map(tool => (
                <button 
                  key={tool.id}
                  onClick={() => setMode(tool.id as any)}
                  className={`p-2 text-[9px] uppercase font-bold border transition-all flex flex-col items-center gap-1 ${mode === tool.id ? 'bg-[#00ff41] border-[#00ff41] text-black' : 'border-[#222] text-[#555] hover:border-[#444]'}`}
                >
                  <tool.icon size={14} />
                  {tool.label}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <label className="text-[9px] uppercase text-[#555] flex justify-between">Толщина линии <span>{brushWidth}px</span></label>
              <input 
                type="range" min="1" max="15" value={brushWidth} 
                onChange={e => setBrushWidth(parseInt(e.target.value))}
                className="w-full accent-[#00ff41] h-1 bg-[#222] appearance-none" 
              />
            </div>
          </div>

          <div className="bg-[#111] border border-[#222] p-4 space-y-4">
            <h3 className="text-[10px] font-black uppercase text-[#00d4ff] border-b border-[#222] pb-2 flex items-center gap-2"><Cpu size={12}/> ИИ Помощник</h3>
            
            <input type="file" id="sketch-file" className="hidden" onChange={handleUpload} accept="image/*" />
            <label htmlFor="sketch-file" className="w-full bg-[#222] border border-[#333] p-3 text-[10px] font-bold uppercase flex items-center justify-center gap-2 cursor-pointer hover:bg-[#333] transition-colors">
              <Upload size={12} /> Загрузить подложку
            </label>

            {overlay && (
              <div className="space-y-3 pt-2">
                <button 
                  onClick={applySobel}
                  disabled={isProcessing}
                  className="w-full bg-[#00d4ff]/10 border border-[#00d4ff] text-[#00d4ff] p-2 text-[10px] font-bold uppercase hover:bg-[#00d4ff] hover:text-black transition-all disabled:opacity-50"
                >
                  Векторизовать фото
                </button>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase text-[#555]">Прозрачность слоя</label>
                  <input 
                    type="range" min="0" max="100" value={opacity * 100} 
                    onChange={e => setOpacity(parseInt(e.target.value) / 100)}
                    className="w-full accent-[#00d4ff] h-1 bg-[#222] appearance-none" 
                  />
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={() => {
              const ctx = canvasRef.current?.getContext('2d');
              if (!ctx) return;
              ctx.strokeStyle = "#000"; ctx.lineWidth = 2; ctx.setLineDash([]);
              ctx.beginPath(); ctx.moveTo(760, 80); ctx.lineTo(760, 40); ctx.lineTo(750, 55); 
              ctx.moveTo(760, 40); ctx.lineTo(770, 55); ctx.stroke();
              ctx.fillStyle = "#000"; ctx.font = "bold 14px serif"; ctx.fillText("N", 755, 95);
              onUpdate(canvasRef.current!.toDataURL());
            }}
            className="w-full mt-auto bg-[#222] border border-[#333] p-3 text-[10px] font-bold uppercase flex items-center justify-center gap-2 hover:text-[#ffb100] transition-colors"
          >
            <Compass size={14} /> Добавить розу ветров
          </button>
        </div>
      </div>
    </div>
  );
};

export default SketchBoard;
