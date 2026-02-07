
import React from 'react';
import { TransformationResult } from '../types';
import { Check, Copy, Code, Sparkles, AlertCircle } from 'lucide-react';

interface ResultViewProps {
  result: TransformationResult | null;
  loading: boolean;
  error: string | null;
}

export const ResultView: React.FC<ResultViewProps> = ({ result, loading, error }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    if (result?.reactCode) {
      navigator.clipboard.writeText(result.reactCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4 animate-pulse">
        <div className="p-4 bg-indigo-500/20 rounded-full">
          <Sparkles className="w-12 h-12 text-indigo-400 animate-spin" />
        </div>
        <div className="text-center">
          <h3 className="text-xl font-bold text-white">Gemini is Thinking...</h3>
          <p className="text-slate-400 text-sm">Refactoring HTML structure and mapping CSS to Tailwind.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <AlertCircle className="w-16 h-16 text-red-400 mb-4" />
        <h3 className="text-xl font-bold text-white mb-2">Transformation Failed</h3>
        <p className="text-slate-400 max-w-md">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-12 opacity-50">
        <Code className="w-20 h-20 text-slate-700 mb-4" />
        <h3 className="text-2xl font-bold text-slate-600 italic">No output yet...</h3>
        <p className="text-slate-700">Paste your code and click transform to see the magic.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden space-y-6">
      {/* Code Header */}
      <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex-1 shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-800/80 border-b border-slate-700">
          <div className="flex items-center space-x-2">
            <Code className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold text-slate-300">Generated React Component</span>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1 px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <pre className="flex-1 p-6 overflow-auto bg-slate-950 text-emerald-400/90 code-font text-sm leading-relaxed whitespace-pre-wrap">
          {result.reactCode}
        </pre>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <h4 className="flex items-center gap-2 text-indigo-400 font-bold mb-3">
            <Sparkles className="w-4 h-4" /> Transformation Logic
          </h4>
          <p className="text-sm text-slate-400 leading-relaxed">{result.explanation}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <h4 className="flex items-center gap-2 text-amber-400 font-bold mb-3">
            <AlertCircle className="w-4 h-4" /> Recommended Improvements
          </h4>
          <ul className="space-y-2">
            {result.suggestions.map((s, idx) => (
              <li key={idx} className="text-sm text-slate-400 flex items-start gap-2">
                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-600 shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
