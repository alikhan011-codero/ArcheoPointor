
import React from 'react';

interface EditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  language: 'html' | 'css' | 'typescript';
}

export const Editor: React.FC<EditorProps> = ({ label, value, onChange, placeholder, language }) => {
  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800/50 border-b border-slate-700">
        <span className="text-xs font-bold uppercase tracking-widest text-slate-400">{label}</span>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
        </div>
      </div>
      <textarea
        className="flex-1 p-4 bg-transparent text-slate-300 code-font text-sm focus:outline-none resize-none placeholder:text-slate-600"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        spellCheck={false}
      />
    </div>
  );
};
