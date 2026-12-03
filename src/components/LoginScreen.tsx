import React, { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Lock, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { SyncBackendMode } from '../lib/data-store';

interface LoginScreenProps {
  syncMode: SyncBackendMode;
  onSignIn: (email: string, password: string) => { ok: true } | { ok: false; error: string };
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ syncMode, onSignIn }) => {
  const [email, setEmail] = useState('teacher@chunks.app');
  const [password, setPassword] = useState('teacher123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = onSignIn(email, password);
    if (!result.ok) {
      setError(result.error);
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="h-11 w-11 rounded-xl bg-red-700 font-display text-base font-bold text-white flex items-center justify-center shadow-sm">
            C
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Chunks Scoring
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Sign in to access Focus &amp; Awareness observation workspaces
            </p>
          </div>
        </div>

        {/* Main Card */}
        <div className="rounded-xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
          <div className="min-h-10 px-5 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="font-display text-sm font-semibold text-slate-900">
              Staff Sign In
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-slate-600">
              {syncMode === 'supabase' ? 'Supabase' : 'Local only'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-slate-700"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@chunks.app"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-red-700 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-9 pr-10 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-red-700 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-red-700 hover:bg-red-800 text-sm font-semibold text-white transition-colors shadow-xs"
            >
              Sign In
            </button>
          </form>

          {/* Quick-fill demo accounts */}
          <div className="px-5 py-4 bg-slate-50/70 border-t border-slate-100 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Quick-Fill Demo Accounts
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('admin@chunks.app', 'admin123')}
                className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-colors ${
                  email.toLowerCase() === 'admin@chunks.app'
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold">Admin Demo</div>
                  <div className="font-mono text-[10px] text-slate-500 truncate">
                    admin@chunks.app
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">
                    admin123
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => fillDemo('teacher@chunks.app', 'teacher123')}
                className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-colors ${
                  email.toLowerCase() === 'teacher@chunks.app'
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                }`}
              >
                <UserCheck className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold">Teacher Demo</div>
                  <div className="font-mono text-[10px] text-slate-500 truncate">
                    teacher@chunks.app
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">
                    teacher123
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
