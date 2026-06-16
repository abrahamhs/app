import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

const OLD_IMAGES = [
  'https://i2.wp.com/www.microlinkvpn.com/wp-content/uploads/2021/01/BDVenlinea.jpg?resize=850%2C400&ssl=1',
  'https://i2.wp.com/www.microlinkvpn.com/wp-content/uploads/2018/05/hostcluster_bank_setup-1.png?resize=1000%2C400&ssl=1',
  'https://i1.wp.com/www.microlinkvpn.com/wp-content/uploads/2019/10/bank_secure.png?resize=924%2C401&ssl=1',
];

export default function EvolutionShowcase() {
  return (
    <section className="py-20 lg:py-24 bg-gradient-to-b from-white to-slate-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-200 text-xs font-semibold text-amber-800 mb-4">
            <Sparkles className="h-3.5 w-3.5" /> Misma esencia · Nueva experiencia
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            14 años conectando venezolanos, ahora <span className="text-amber-500">renovado</span>
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            La misma plataforma que ha confiado nuestra comunidad desde 2018, con el panel y la tecnología que mereces hoy.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 items-center">
          {/* Antes */}
          <div className="relative">
            <div className="absolute -top-3 left-4 z-10 px-3 py-1 rounded-full bg-slate-200 text-slate-700 text-xs font-bold tracking-wider">ANTES (2018–2021)</div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-md">
              <div className="rounded-xl overflow-hidden bg-slate-50">
                <img src={OLD_IMAGES[0]} alt="Banca venezolana antes" className="w-full h-64 object-cover grayscale-[0.4]" loading="lazy" />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {OLD_IMAGES.slice(1).map((src, i) => (
                  <div key={i} className="rounded-lg overflow-hidden bg-slate-50">
                    <img src={src} alt="Original" className="w-full h-32 object-cover grayscale-[0.4]" loading="lazy" />
                  </div>
                ))}
              </div>
              <div className="mt-4 px-2 text-xs text-slate-500 italic">Diseño WordPress clásico, sin panel en tiempo real, sin app móvil dedicada.</div>
            </div>
          </div>

          {/* Ahora */}
          <div className="relative">
            <div className="absolute -top-3 left-4 z-10 px-3 py-1 rounded-full bg-amber-400 text-slate-900 text-xs font-bold tracking-wider shadow">AHORA · 2026</div>
            <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-slate-900 to-slate-800 p-3 shadow-2xl">
              <div className="rounded-xl overflow-hidden">
                <div className="bg-slate-950 p-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>cliente/dashboard</span>
                    <span className="text-emerald-400">● online</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    {[
                      { l: 'LATENCIA', v: '28ms', c: 'text-emerald-400' },
                      { l: 'CONSUMO', v: '34%', c: 'text-amber-400' },
                      { l: 'DÍAS', v: '4', c: 'text-blue-400' },
                    ].map((m) => (
                      <div key={m.l} className="rounded-lg bg-white/5 py-3 border border-white/10">
                        <div className={`text-lg font-bold ${m.c}`}>{m.v}</div>
                        <div className="text-[10px] text-slate-400 tracking-wider mt-0.5">{m.l}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 rounded-lg bg-white/5 border border-white/10 p-3">
                    <div className="text-[11px] text-slate-400 uppercase tracking-wider">PIN Activo</div>
                    <div className="font-mono text-amber-400 text-base mt-0.5">MCR-A1B2C3</div>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {[
                      { ip: '186.95.142.21', s: 'MLV-01', d: '14m' },
                      { ip: '190.205.78.14', s: 'MLV-02', d: '8m' },
                      { ip: '200.74.158.99', s: 'MLV-03', d: '32m' },
                    ].map((r, i) => (
                      <div key={i} className="flex items-center justify-between text-xs px-2 py-1.5 rounded bg-white/5">
                        <span className="font-mono text-slate-300">{r.ip}</span>
                        <span className="text-slate-400">{r.s}</span>
                        <span className="text-emerald-400">{r.d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-3 px-2 text-xs text-slate-300 italic">Panel en vivo · QR code · descarga .ovpn · admin tools.</div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a href="/cliente/dashboard" className="inline-flex items-center gap-2 px-6 h-12 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition-colors">
            Probar panel cliente <ArrowRight className="h-4 w-4" />
          </a>
          <a href="/admin/admin-core" className="inline-flex items-center gap-2 px-6 h-12 rounded-xl bg-white border border-slate-300 text-slate-900 font-semibold hover:bg-slate-50 transition-colors">
            Vista admin (demo)
          </a>
        </div>
      </div>
    </section>
  );
}
