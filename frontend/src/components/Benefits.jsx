import React from 'react';
import { benefits } from '../mock';

export default function Benefits() {
  return (
    <section id="soporte" className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-sm font-semibold text-amber-600 tracking-wider uppercase">¿Por qué elegirnos?</span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            La diferencia está en los <span className="text-amber-500">detalles</span>
          </h2>
        </div>

        <div className="space-y-20">
          {benefits.map((b, i) => {
            const reverse = i % 2 === 1;
            return (
              <div key={i} className={`grid lg:grid-cols-2 gap-10 lg:gap-16 items-center ${reverse ? 'lg:[&>div:first-child]:order-2' : ''}`}>
                <div>
                  <div className="inline-flex items-center gap-2 mb-4">
                    <span className="h-8 w-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-sm">{String(i+1).padStart(2,'0')}</span>
                    <span className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Beneficio</span>
                  </div>
                  <h3 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">{b.title}</h3>
                  <p className="mt-4 text-slate-600 leading-relaxed text-base lg:text-lg">{b.text}</p>
                </div>
                <div className="relative">
                  <div className="absolute -inset-3 bg-gradient-to-tr from-amber-100 to-blue-100 rounded-3xl blur-xl opacity-70" />
                  <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-slate-200 shadow-xl bg-white">
                    <img src={b.image} alt={b.title} className="absolute inset-0 w-full h-full object-contain p-6 hover:scale-105 transition-transform duration-700" loading="lazy" />
                    {b.badge && (
                      <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur border border-slate-200 text-[11px] font-semibold text-slate-700 shadow-sm">
                        {b.badge}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
