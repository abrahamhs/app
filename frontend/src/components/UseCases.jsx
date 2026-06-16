import React from 'react';
import { useCases } from '../mock';

export default function UseCases() {
  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="max-w-3xl">
          <span className="text-sm font-semibold text-amber-600 tracking-wider uppercase">¿Puede ser que…?</span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            Sabemos cuáles son tus problemas, porque <span className="text-slate-500">fueron los nuestros una vez</span>.
          </h2>
          <p className="mt-5 text-lg text-slate-600 leading-relaxed">
            Como venezolanos fuera del país, entendemos las dificultades para administrar cuentas, facturas y gestiones online cuando los servicios están geo-bloqueados.
          </p>
        </div>

        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {useCases.map((u, i) => {
            const Icon = u.icon;
            return (
              <div key={i} className="group relative rounded-2xl bg-white border border-slate-200 p-6 hover:border-slate-300 hover:shadow-lg transition-all duration-300">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200/60 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Icon className="h-6 w-6 text-amber-600" strokeWidth={2} />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900 tracking-tight">{u.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{u.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
