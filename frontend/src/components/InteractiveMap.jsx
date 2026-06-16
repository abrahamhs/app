import React, { useEffect, useState } from 'react';
import { MapPin, Wifi, Users, Activity, Zap, ArrowRight, Globe2 } from 'lucide-react';
import { venezuelaServers as servers } from '../mock';

export default function InteractiveMap() {
  const [selected, setSelected] = useState(servers[0]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 2500);
    return () => clearInterval(id);
  }, []);

  const liveLatency = selected.latency + ((tick * 7) % 9) - 4;
  const liveUsers = selected.users + ((tick * 13) % 23) - 11;

  return (
    <section id="servidores" className="py-20 lg:py-28 bg-gradient-to-b from-white to-slate-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-sm font-semibold text-amber-600 tracking-wider uppercase">Red Global MicrolinkVPN</span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            Servidores en <span className="text-amber-500">4 países estratégicos</span>
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            Tu IP real en Venezuela + nodos en Europa y Norteamérica para mínima latencia desde cualquier lugar del mundo.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 items-center">
          {/* World Map */}
          <div className="lg:col-span-3 relative">
            <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 lg:p-8 border border-slate-200 shadow-2xl overflow-hidden">
              {/* Globe icon top-left */}
              <div className="absolute top-4 left-4 flex items-center gap-2 text-xs font-semibold text-slate-400 z-10">
                <Globe2 className="h-4 w-4 text-amber-400" /> RED GLOBAL
              </div>
              <div className="absolute top-4 right-4 text-xs font-mono text-slate-500 z-10">v2026.1.0</div>

              {/* Map background — dotted world (continents as scattered dots) */}
              <div className="relative aspect-[16/9] mt-2">
                <svg viewBox="0 0 100 56" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
                  {/* Continent dot pattern - North America */}
                  <ContinentDots cx={22} cy={28} rx={14} ry={10} density={120} />
                  {/* South America */}
                  <ContinentDots cx={30} cy={45} rx={7} ry={11} density={80} />
                  {/* Europe */}
                  <ContinentDots cx={50} cy={25} rx={7} ry={6} density={60} />
                  {/* Africa */}
                  <ContinentDots cx={52} cy={38} rx={8} ry={11} density={90} />
                  {/* Asia */}
                  <ContinentDots cx={70} cy={26} rx={18} ry={10} density={140} />
                  {/* Oceania */}
                  <ContinentDots cx={82} cy={45} rx={6} ry={4} density={30} />

                  {/* Connection lines from primary (Caracas) to others */}
                  {servers.slice(1).map((s) => (
                    <line
                      key={s.id}
                      x1={servers[0].x}
                      y1={servers[0].y * 0.85}
                      x2={s.x}
                      y2={s.y * 0.85}
                      stroke="rgba(251,191,36,0.35)"
                      strokeWidth="0.18"
                      strokeDasharray="0.6,0.4"
                      className="animate-pulse"
                    />
                  ))}
                </svg>

                {/* City pins */}
                {servers.map((s) => {
                  const isActive = s.id === selected.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSelected(s)}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group"
                      style={{ left: `${s.x}%`, top: `${s.y * 1.5}%` }}
                    >
                      <div className="relative">
                        {isActive && <div className="absolute -inset-4 rounded-full bg-amber-400/30 animate-ping" />}
                        <div className={`relative h-3 w-3 rounded-full border-2 transition-all ${isActive ? 'bg-amber-400 border-white scale-150 shadow-lg shadow-amber-500/50' : s.primary ? 'bg-amber-500 border-amber-200 group-hover:scale-125' : 'bg-emerald-400 border-emerald-200 group-hover:scale-125'}`} />
                      </div>
                      <div className={`absolute left-1/2 -translate-x-1/2 mt-1.5 px-2 py-0.5 rounded-md whitespace-nowrap text-[10px] font-semibold flex items-center gap-1 transition-all ${isActive ? 'bg-amber-400 text-slate-900' : 'bg-white/10 text-white backdrop-blur group-hover:bg-white/20'}`}>
                        <span>{s.flag}</span> {s.name}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-3 flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-white/10">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" /> Seleccionado</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" /> Principal</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Online</span>
                </div>
                <span>{servers.length} nodos · {servers.reduce((a, s) => a + s.users, 0)} usuarios</span>
              </div>
            </div>
          </div>

          {/* Selected server panel */}
          <div className="lg:col-span-2">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-lg overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-500">Servidor seleccionado</div>
                  <h3 className="mt-1 text-xl font-bold text-slate-900 flex items-center gap-2">
                    <span className="text-2xl">{selected.flag}</span> {selected.name}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">{selected.country} · <span className="font-mono">{selected.code}</span></div>
                </div>
                {selected.primary && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold tracking-wider">PRINCIPAL</span>
                )}
              </div>

              <div className="px-6 py-5 grid grid-cols-3 gap-3">
                <Metric icon={Zap} label="Latencia" value={`${Math.max(8, liveLatency)}ms`} color={liveLatency < 50 ? 'text-emerald-600' : liveLatency < 120 ? 'text-amber-600' : 'text-rose-600'} />
                <Metric icon={Activity} label="Carga" value={`${selected.load}%`} color={selected.load > 70 ? 'text-rose-600' : selected.load > 40 ? 'text-amber-600' : 'text-emerald-600'} />
                <Metric icon={Users} label="Usuarios" value={Math.max(0, liveUsers)} color="text-slate-900" />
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

            <div className="mt-4 grid grid-cols-2 gap-2">
              {servers.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelected(s)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${s.id === selected.id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'}`}
                >
                  <span>{s.flag}</span>
                  <span className="truncate">{s.name}</span>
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

// Generates a cluster of dots representing a continent
function ContinentDots({ cx, cy, rx, ry, density = 60 }) {
  const dots = [];
  // deterministic pseudo-random
  let seed = cx * 1000 + cy;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let i = 0; i < density; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 1;
    const px = cx + Math.cos(a) * r * rx;
    const py = cy + Math.sin(a) * r * ry;
    dots.push(<circle key={i} cx={px} cy={py} r="0.22" fill="rgba(148,163,184,0.35)" />);
  }
  return <g>{dots}</g>;
}
