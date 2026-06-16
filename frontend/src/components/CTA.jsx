import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from './ui/button';

export default function CTA() {
  return (
    <section className="py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-50 to-amber-50/50 border border-slate-200 p-10 lg:p-16">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-200/40 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-200/40 rounded-full blur-3xl" />
          <div className="relative text-center max-w-3xl mx-auto">
            <span className="text-sm font-semibold text-amber-600 tracking-wider uppercase">Toma acción</span>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
              Conéctate y navega <span className="text-amber-500">libremente</span> desde cualquier parte del mundo
            </h2>
            <p className="mt-5 text-lg text-slate-600">
              Seguro tenemos un plan que se adapta a ti. Empieza desde $1.75 sin compromiso alguno.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg" className="bg-slate-900 hover:bg-slate-800 text-white font-semibold h-12 px-7 shadow-lg">
                <a href="#servicios">Visita nuestros planes <ArrowRight className="ml-2 h-4 w-4" /></a>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 px-7 border-slate-300 hover:bg-white font-semibold">
                <a href="#openvpn">Descargar OpenVPN</a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
