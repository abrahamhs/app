import React, { useEffect, useState } from 'react';
import { MapPin, Wifi, Users, Activity, Zap, ArrowRight } from 'lucide-react';
import { venezuelaServers } from '../mock';

export default function InteractiveMap() {
  const [selected, setSelected] = useState(venezuelaServers[0]);
  const [pulseTick, setPulseTick] = useState(0);

  // Animate metrics over time for selected server
  useEffect(() => {
    const id = setInterval(() => setPulseTick((t) => t + 1), 2500);
    return () => clearInterval(id);
  }, []);

  const liveLatency = selected.latency + ((pulseTick * 7) % 9) - 4;
  const liveUsers = selected.users + ((pulseTick * 13) % 23) - 11;

  return (
    <section className="py-20 lg:py-28 bg-gradient-to-b from-white to-slate-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-sm font-semibold text-amber-600 tracking-wider uppercase">Red en Venezuela</span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            Servidores reales en <span className="text-amber-500">6 ciudades</span> del país
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            Selecciona la ciudad más cercana y obtén una IP real desde allí. Latencia y carga en tiempo real.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 items-center">
          {/* Map */}
          <div className="lg:col-span-3 relative">
            <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 lg:p-10 border border-slate-200 shadow-2xl overflow-hidden">
              {/* Grid background */}
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)', backgroundSize: '24px 24px' }} />
              <div className="absolute top-0 left-1/3 w-96 h-96 bg-amber-500/10 blur-3xl rounded-full" />

              {/* Stylized Venezuela shape */}
              <div className="relative aspect-[16/10]">
                <svg viewBox="0 0 100 60" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                  {/* Simplified Venezuela path */}
                  <path
                    d="M10,22 L18,18 L24,17 L32,15 L38,18 L42,17 L48,15 L54,12 L60,11 L65,13 L70,15 L75,17 L80,20 L84,24 L86,30 L84,36 L80,40 L75,42 L70,44 L64,46 L58,48 L52,49 L46,48 L40,47 L34,45 L30,43 L26,40 L22,36 L18,32 L14,28 L11,25 Z"
                    fill="rgba(251,191,36,0.08)"
                    stroke="rgba(251,191,36,0.4)"
                    strokeWidth="0.4"
                    strokeDasharray="1,0.5"
                  />
                  {/* Connection lines from CCS to other cities */}
                  {venezuelaServers.slice(1).map((s, i) => (
                    <line
                      key={s.id}
                      x1={venezuelaServers[0].x}
                      y1={venezuelaServers[0].y * 0.85}
                      x2={s.x}
                      y2={s.y * 0.85}
                      stroke="rgba(251,191,36,0.3)"
                      strokeWidth="0.2"
                      strokeDasharray="0.5,0.3"
                    />
                  ))}
                </svg>

                {/* City pins */}
                {venezuelaServers.map((s) => {
                  const isActive = s.id === selected.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSelected(s)}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group"
                      style={{ left: `${s.x}%`, top: `${s.y * 1.5}%` }}
                    >
                      <div className="relative">
                        {isActive && <div className="absolute -inset-3 rounded-full bg-amber-400/30 animate-ping" />}
                        <div className={`relative h-3 w-3 rounded-full border-2 transition-all ${isActive ? 'bg-amber-400 border-white scale-150 shadow-lg shadow-amber-500/50' : 'bg-emerald-400 border-emerald-200 group-hover:scale-125'}`} />
                      </div>
                      <div className={`absolute left-1/2 -translate-x-1/2 mt-1.5 px-2 py-0.5 rounded-md whitespace-nowrap text-[10px] font-semibold transition-all ${isActive ? 'bg-amber-400 text-slate-900' : 'bg-white/10 text-white group-hover:bg-white/20'}`}>
                        {s.name}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" /> Seleccionado</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Online</span>
                </div>
                <span>{venezuelaServers.length} nodos activos</span>
              </div>
            </div>
          </div>

          {/* Selected city panel */}
          <div className="lg:col-span-2">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-lg overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-500">Servidor seleccionado</div>
                  <h3 className="mt-1 text-xl font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-amber-500" /> {selected.name}
                  </h3>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">{selected.code}</div>
                </div>
                {selected.primary && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold tracking-wider">PRINCIPAL</span>
                )}
              </div>

              <div className="px-6 py-5 grid grid-cols-3 gap-3">
                <Metric icon={Zap} label="Latencia" value={`${Math.max(8, liveLatency)}ms`} color="text-emerald-600" />
                <Metric icon={Activity} label="Carga" value={`${selected.load}%`} color={selected.load > 70 ? 'text-rose-600' : selected.load > 40 ? 'text-amber-600' : 'text-emerald-600'} />
                <Metric icon={Users} label="Conectados" value={Math.max(0, liveUsers)} color="text-slate-900" />
              </div>

              <div className="px-6 pb-3">
                <div className="text-[11px] uppercase tracking-wider text-slate-500">Carga del servidor</div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full transition-all duration-1000 ${selected.load > 70 ? 'bg-rose-500' : selected.load > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${selected.load}%` }} />
                </div>
              </div>

              <div className="px-6 py-5 border-t border-slate-100 bg-slate-50">
                <a href="#servicios" className="flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold transition-colors">
                  <Wifi className="h-4 w-4" /> Conectar a {selected.name} <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {venezuelaServers.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelected(s)}
                  className={`px-2 py-2 rounded-lg text-xs font-semibold transition-all ${s.id === selected.id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'}`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Metric({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-slate-500">{label}</span>
        <Icon className={`h-3.5 w-3.5 ${color}`} />
      </div>
      <div className={`mt-1 text-lg font-bold ${color}`}>{value}</div>
    </div>
  );
}
