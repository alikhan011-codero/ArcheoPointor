import React, { useState } from 'react';
import { Database, Lock, User, Loader2, ArrowRight } from 'lucide-react';

interface Props {
  onLogin: (token: string, user: any) => void;
}

const Auth: React.FC<Props> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      onLogin(data.token, data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-[#ffb100]/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-[#ffb100]/20 shadow-[0_0_30px_rgba(255,177,0,0.15)]">
            <Database className="text-[#ffb100]" size={40} />
          </div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter italic text-gradient">
            ArcheoPoint<span className="text-[#ffb100]">PRO</span>
          </h1>
          <p className="text-slate-500 text-xs font-black uppercase tracking-[0.3em] mt-2">
            Идентификация сотрудника
          </p>
        </div>

        <div className="glass-card p-8 rounded-3xl border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#ffb100] to-transparent opacity-50" />
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold uppercase p-4 rounded-xl text-center animate-in slide-in-from-top-2">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User size={18} className="text-slate-500 group-focus-within:text-[#ffb100] transition-colors" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-[#ffb100]/50 transition-all text-sm font-medium"
                  placeholder="Логин (ID исследователя)"
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock size={18} className="text-slate-500 group-focus-within:text-[#ffb100] transition-colors" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-[#ffb100]/50 transition-all text-sm font-medium"
                  placeholder="Пароль доступа"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg disabled:opacity-70 disabled:scale-100"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  {isLogin ? 'Войти в систему' : 'Зарегистрировать профиль'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-slate-500 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors"
            >
              {isLogin ? 'Нет аккаунта? Регистрация' : 'Уже есть профиль? Войти'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
