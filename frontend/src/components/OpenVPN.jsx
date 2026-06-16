import React from 'react';
import { Download, Smartphone, Monitor, Apple, Check, Zap, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { upcomingFeatures } from '../mock';

export default function OpenVPN() {
  return (
    <section id="openvpn" className="py-20 lg:py-28 bg-slate-900 text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)', backgroundSize: '20px 20px' }} />
      <div className="absolute top-0 -right-32 w-[500px] h-[500px] rounded-full bg-amber-500/10 blur-3xl" />

      <div className="max-w-7xl mx-auto px-5 lg:px-8 grid lg:grid-cols-2 gap-12 items-center relative">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium">
            <span className="flex gap-0.5">{Array.from({length:5}).map((_,i) => <span key={i} className="text-amber-400">★</span>)}</span>
            Protocolo OpenVPN · Recomendado
          </div>
          <h2 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1]">
            Conéctate con <span className="text-amber-400">OpenVPN Connect</span>
          </h2>
          <p className="mt-5 text-slate-300 text-lg leading-relaxed max-w-xl">
            Instalación rápida y sencilla con la aplicación oficial <strong className="text-white">OpenVPN Connect</strong>, disponible para Windows, macOS, iOS y Android. Descarga el perfil <code className="text-amber-300 font-mono text-base">.ovpn</code> desde tu panel y conéctate en segundos.
          </p>

          <div className="mt-8 grid sm:grid-cols-3 gap-3 max-w-lg">
            {[
              { icon: Monitor, label: 'Windows / macOS' },
              { icon: Apple, label: 'iOS' },
              { icon: Smartphone, label: 'Android' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="rounded-xl bg-white/5 border border-white/10 p-4 hover:bg-white/10 transition-colors">
                <Icon className="h-5 w-5 text-amber-400" />
                <div className="mt-2 text-sm font-semibold">{label}</div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Button asChild size="lg" className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold h-12 px-6">
              <a href="https://openvpn.net/client/" target="_blank" rel="noopener noreferrer"><Download className="mr-2 h-4 w-4" /> Descargar OpenVPN Connect</a>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-12 px-6 bg-transparent border-white/20 hover:bg-white/10 text-white hover:text-white font-semibold">
              <a href="/cliente/dashboard">Obtener perfil .ovpn</a>
            </Button>
          </div>

          <ul className="mt-8 space-y-2">
            {['Encriptación AES-256-CBC + SHA256', 'Compatible con Windows, macOS, iOS y Android', 'Perfil .ovpn descargable desde tu panel cliente'].map((p,i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <Check className="h-4 w-4 text-amber-400 mt-0.5" strokeWidth={2.5} /> {p}
              </li>
            ))}
          </ul>
        </div>

        {/* Mock phone screen */}
        <div className="flex justify-center lg:justify-end">
          <div className="relative">
            <div className="absolute -inset-6 bg-gradient-to-tr from-amber-500/20 to-blue-500/20 blur-3xl rounded-full" />
            <div className="relative w-[280px] h-[560px] bg-slate-950 rounded-[2.5rem] border-[10px] border-slate-800 shadow-2xl overflow-hidden">
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-5 bg-slate-900 rounded-b-2xl z-10" />
              <div className="absolute inset-0 bg-gradient-to-b from-slate-900 to-slate-950 p-6 pt-12 flex flex-col">
                <div className="text-center">
                  <div className="text-xs text-slate-400 uppercase tracking-wider">OpenVPN Connect</div>
                  <div className="mt-1 text-xl font-bold">MicrolinkVPN</div>
                </div>
                <div className="mt-12 flex flex-col items-center">
                  <div className="relative h-32 w-32 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-[0_0_40px_rgba(251,191,36,0.5)]">
                    <div className="absolute inset-3 rounded-full border-2 border-white/30" />
                    <Check className="h-12 w-12 text-slate-900" strokeWidth={3} />
                  </div>
                  <div className="mt-6 text-emerald-400 text-sm font-semibold">CONECTADO</div>
                  <div className="mt-1 text-xs text-slate-400">Caracas, Venezuela 🇻🇪</div>
                </div>
                <div className="mt-auto space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Sube</span><span className="font-mono text-emerald-400">1.2 MB/s</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Baja</span><span className="font-mono text-emerald-400">3.8 MB/s</span>
                  </div>
                  <button className="w-full mt-3 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-sm font-semibold">Desconectar</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Coming soon banner */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 mt-16 relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/20 border border-amber-400/30 text-xs font-bold text-amber-300 uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" /> Próximamente
          </div>
          <h3 className="mt-3 text-2xl lg:text-3xl font-bold tracking-tight">Lo que estamos construyendo</h3>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {upcomingFeatures.map((u, i) => {
            const Icon = u.icon === 'Smartphone' ? Smartphone : Zap;
            return (
              <div key={i} className="group rounded-2xl bg-white/5 border border-white/10 p-6 hover:bg-white/10 transition-all">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center flex-shrink-0">
                    <Icon className="h-6 w-6 text-amber-400" strokeWidth={2.2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-lg">{u.title}</h4>
                      <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[10px] font-bold tracking-wider">{u.badge}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">{u.text}</p>
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Progreso de desarrollo</span>
                        <span className="font-mono text-amber-400">{u.progress}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-amber-400 to-amber-500" style={{ width: `${u.progress}%` }} />
                      </div>
                    </div>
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
