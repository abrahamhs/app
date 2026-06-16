import React, { useEffect, useState } from 'react';
import { ShoppingCart, X, Users } from 'lucide-react';
import { liveActivities } from '../mock';

export default function LiveActivity() {
  const [current, setCurrent] = useState(null);
  const [counter, setCounter] = useState(1247);
  const [dismissed, setDismissed] = useState(false);

  // Live user counter slow drift
  useEffect(() => {
    const id = setInterval(() => {
      setCounter(c => c + Math.floor(Math.random() * 5) - 2);
    }, 4000);
    return () => clearInterval(id);
  }, []);

  // Rotate activity toasts
  useEffect(() => {
    if (dismissed) return;
    let idx = 0;
    const show = () => {
      setCurrent({ ...liveActivities[idx % liveActivities.length], ts: Date.now() });
      idx++;
      setTimeout(() => setCurrent(null), 5500);
    };
    const t0 = setTimeout(show, 3500);
    const id = setInterval(show, 9000);
    return () => { clearTimeout(t0); clearInterval(id); };
  }, [dismissed]);

  return (
    <div className="fixed left-4 bottom-4 z-40 flex flex-col gap-2 pointer-events-none">
      {/* Live counter */}
      <div className="pointer-events-auto rounded-full bg-white shadow-lg border border-slate-200 pl-3 pr-4 py-1.5 flex items-center gap-2 text-xs font-semibold text-slate-700 backdrop-blur">
        <span className="relative flex h-2 w-2">
          <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <Users className="h-3.5 w-3.5 text-slate-500" />
        <span className="font-mono text-slate-900">{counter.toLocaleString('es-VE')}</span>
        <span className="text-slate-500 hidden sm:inline">venezolanos conectados</span>
        <span className="text-slate-500 sm:hidden">conectados</span>
      </div>

      {/* Activity toast */}
      {current && !dismissed && (
        <div key={current.ts} className="pointer-events-auto rounded-2xl bg-white shadow-xl border border-slate-200 p-3 pr-9 max-w-xs flex items-center gap-3 animate-in slide-in-from-left duration-500 relative">
          <button onClick={() => setDismissed(true)} className="absolute top-2 right-2 text-slate-400 hover:text-slate-600">
            <X className="h-3.5 w-3.5" />
          </button>
          <div className="text-2xl flex-shrink-0">{current.flag}</div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 truncate">{current.name} en {current.city}</div>
            <div className="text-xs text-slate-600 truncate flex items-center gap-1 mt-0.5">
              <ShoppingCart className="h-3 w-3" /> adquirió <span className="font-semibold text-amber-600">{current.plan}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Hace unos segundos</div>
          </div>
        </div>
      )}
    </div>
  );
}
