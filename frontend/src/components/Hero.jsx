import React from 'react';
import { ArrowRight, Download, CheckCircle2, Star } from 'lucide-react';
import { Button } from './ui/button';
import IPDetectionCard from './IPDetectionCard';

export default function Hero() {
  return (
    <section id="inicio" className="relative pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden">
      {/* subtle background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-slate-50 via-white to-white" />
      <div className="absolute inset-0 -z-10 opacity-[0.35]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(15,23,42,0.08) 1px, transparent 0)', backgroundSize: '24px 24px' }} />
      <div className="absolute -top-20 -right-32 w-[520px] h-[520px] rounded-full bg-amber-200/40 blur-3xl -z-10" />
      <div className="absolute top-40 -left-32 w-[420px] h-[420px] rounded-full bg-blue-200/40 blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto px-5 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-xs font-medium text-slate-700 mb-6">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Servidores activos en Venezuela · Online ahora
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.05]">
            VPN con <span className="relative inline-block"><span className="relative z-10">IP Real</span><span className="absolute inset-x-0 bottom-1 h-3 bg-amber-300/70 -z-0 rounded-sm" /></span> de Venezuela
          </h1>
          <p className="mt-6 text-lg text-slate-600 leading-relaxed max-w-2xl">
            En menos de <strong className="text-slate-900">cinco minutos</strong>, navegarás desde tu ordenador o móvil, en cualquier parte del mundo, como si estuvieras localmente en Venezuela.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Button asChild size="lg" className="bg-slate-900 hover:bg-slate-800 text-white font-semibold h-12 px-6 shadow-lg hover:shadow-xl transition-all">
              <a href="#servicios">Comenzar desde $1.75 <ArrowRight className="ml-2 h-4 w-4" /></a>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-12 px-6 border-slate-300 hover:bg-slate-50 font-semibold">
              <a href="#openvpn"><Download className="mr-2 h-4 w-4" /> Descargar OpenVPN</a>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
            <div className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Sin registro</div>
            <div className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Garantía 15 días</div>
            <div className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Soporte 365 días</div>
          </div>

          <div className="mt-10 flex items-center gap-4">
            <div className="flex -space-x-2">
              {[1,2,3,4].map(i => (
                <div key={i} className={`h-9 w-9 rounded-full border-2 border-white bg-gradient-to-br ${['from-amber-300 to-amber-500','from-blue-300 to-blue-500','from-emerald-300 to-emerald-500','from-rose-300 to-rose-500'][i-1]}`} />
              ))}
            </div>
            <div>
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_,i) => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
              </div>
              <p className="text-xs text-slate-600 mt-0.5">+500 venezolanos confían en nosotros</p>
            </div>
          </div>
        </div>

        {/* Right visual: IP Detection */}
        <div className="lg:col-span-5 relative">
          <IPDetectionCard />
        </div>
      </div>
    </section>
  );
}
