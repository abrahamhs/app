import React from 'react';
import { features, stats, vpnUses } from '../mock';
import { CheckCircle2 } from 'lucide-react';

export default function Features() {
  return (
    <section id="beneficios" className="py-20 lg:py-28 bg-slate-50 relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-20">
          {stats.map((s, i) => (
            <div key={i} className="rounded-2xl bg-white border border-slate-200 p-6 text-center hover:shadow-md transition-shadow">
              <div className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">{s.value}</div>
              <div className="mt-1 text-sm text-slate-600">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="text-center max-w-3xl mx-auto">
          <span className="text-sm font-semibold text-amber-600 tracking-wider uppercase">Hacemos tu vida más fácil</span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            Diseñado para ayudarte con <span className="text-amber-500">VPNConector</span> y OpenVPN
          </h2>
        </div>

        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="group rounded-2xl bg-white p-6 border border-slate-200 hover:border-amber-300 hover:-translate-y-1 transition-all duration-300">
                <div className="h-12 w-12 rounded-xl bg-slate-900 flex items-center justify-center group-hover:bg-amber-400 transition-colors duration-300">
                  <Icon className="h-6 w-6 text-amber-400 group-hover:text-slate-900 transition-colors" strokeWidth={2} />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900 tracking-tight">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.text}</p>
              </div>
            );
          })}
        </div>

        {/* VPN Uses */}
        <div className="mt-20 rounded-3xl bg-white border border-slate-200 p-8 lg:p-12 shadow-sm">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="text-sm font-semibold text-amber-600 tracking-wider uppercase">Con una conexión VPN</span>
              <h3 className="mt-3 text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">¿Qué puedes hacer con MicrolinkVPN?</h3>
              <p className="mt-4 text-slate-600 leading-relaxed">Y un par más de utilidades sin contar, que ofrece una conexión de este tipo.</p>
            </div>
            <ul className="space-y-3">
              {vpnUses.map((use, i) => (
                <li key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="mt-0.5 h-6 w-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <span className="text-slate-700">{use}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
