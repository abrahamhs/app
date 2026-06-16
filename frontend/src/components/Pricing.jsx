import React, { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { prepaidPlans, rechargePlans, membership } from '../mock';
import { useToast } from '../hooks/use-toast';

function PlanCard({ plan, accent }) {
  const { toast } = useToast();
  const isPopular = !!plan.badge;
  return (
    <div className={`relative rounded-2xl p-7 transition-all duration-300 ${isPopular ? 'bg-slate-900 text-white shadow-2xl scale-[1.02] border-2 border-amber-400' : 'bg-white border border-slate-200 hover:border-slate-300 hover:shadow-lg'}`}>
      {plan.badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-amber-400 text-slate-900 text-xs font-bold tracking-wide flex items-center gap-1 shadow-md">
          <Sparkles className="h-3 w-3" /> {plan.badge}
        </div>
      )}
      <h3 className={`text-lg font-semibold tracking-tight ${isPopular ? 'text-white' : 'text-slate-900'}`}>{plan.name}</h3>
      <p className={`mt-1 text-sm ${isPopular ? 'text-slate-300' : 'text-slate-500'}`}>{plan.description || plan.saving}</p>

      <div className="mt-5 flex items-baseline gap-1">
        <span className={`text-xs font-semibold ${isPopular ? 'text-amber-400' : 'text-slate-500'}`}>$</span>
        <span className={`text-5xl font-bold tracking-tight ${isPopular ? 'text-white' : 'text-slate-900'}`}>{plan.price}</span>
        <span className={`text-sm ${isPopular ? 'text-slate-400' : 'text-slate-500'}`}>{plan.period}</span>
      </div>

      <ul className="mt-6 space-y-2.5">
        {plan.features.map((f, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm">
            <Check className={`h-4 w-4 mt-0.5 flex-shrink-0 ${isPopular ? 'text-amber-400' : 'text-emerald-600'}`} strokeWidth={2.5} />
            <span className={isPopular ? 'text-slate-200' : 'text-slate-700'}>{f}</span>
          </li>
        ))}
      </ul>

      <Button
        onClick={() => toast({ title: '¡Plan seleccionado!', description: `Has elegido ${plan.name}. Te redirigiríamos al checkout.` })}
        className={`mt-7 w-full h-11 font-semibold ${isPopular ? 'bg-amber-400 hover:bg-amber-500 text-slate-900' : 'bg-slate-900 hover:bg-slate-800 text-white'}`}
      >
        Lo Quiero
      </Button>
    </div>
  );
}

export default function Pricing() {
  const [tab, setTab] = useState('prepago');
  return (
    <section id="servicios" className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-sm font-semibold text-amber-600 tracking-wider uppercase">Nuestros Planes</span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            Falta poco para que disfrutes de tu <span className="text-amber-500">IP en Venezuela</span>
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            Seguro tenemos un plan que se adapta a ti. Elige el que mejor se ajuste a tus necesidades.
          </p>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="mt-12">
          <TabsList className="mx-auto grid w-full max-w-md grid-cols-2 h-11 bg-slate-100 p-1">
            <TabsTrigger value="prepago" className="data-[state=active]:bg-white data-[state=active]:shadow data-[state=active]:text-slate-900 font-semibold">Prepago sin registro</TabsTrigger>
            <TabsTrigger value="registrado" className="data-[state=active]:bg-white data-[state=active]:shadow data-[state=active]:text-slate-900 font-semibold">Cliente registrado</TabsTrigger>
          </TabsList>

          <TabsContent value="prepago" className="mt-10">
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {prepaidPlans.map((p, i) => <PlanCard key={i} plan={p} />)}
            </div>
            <p className="text-center text-sm text-slate-500 mt-8">Recibes un serial con usuario y contraseña aleatorios para conectarte de inmediato.</p>
          </TabsContent>

          <TabsContent value="registrado" className="mt-10">
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {rechargePlans.map((p, i) => <PlanCard key={i} plan={p} />)}
            </div>
          </TabsContent>
        </Tabs>

        {/* Membership add-on */}
        <div className="mt-16 rounded-3xl bg-gradient-to-br from-slate-50 to-amber-50/40 border border-slate-200 p-8 lg:p-10 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <span className="inline-block text-xs font-bold tracking-wider text-amber-700 bg-amber-200/60 px-2.5 py-1 rounded-full uppercase">Nueva Membresía</span>
            <h3 className="mt-4 text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">{membership.name}</h3>
            <p className="mt-2 text-slate-600">{membership.description}</p>
            <ul className="mt-5 grid sm:grid-cols-2 gap-2">
              {membership.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" strokeWidth={2.5} />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col items-center lg:items-end">
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-semibold text-slate-500">$</span>
              <span className="text-6xl font-bold text-slate-900 tracking-tight">{membership.price}</span>
              <span className="text-slate-500">{membership.period}</span>
            </div>
            <Button size="lg" className="mt-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold h-12 px-8">Activar Membresía</Button>
          </div>
        </div>

        {/* Payment methods */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-500">
          <span>Aceptamos:</span>
          <span className="px-3 py-1.5 rounded-full bg-slate-100 font-semibold text-slate-700">Binance</span>
          <span className="px-3 py-1.5 rounded-full bg-slate-100 font-semibold text-slate-700">AirTM</span>
          <span className="px-3 py-1.5 rounded-full bg-slate-100 font-semibold text-slate-700">PayPal</span>
          <span className="px-3 py-1.5 rounded-full bg-slate-100 font-semibold text-slate-700">Transferencia</span>
        </div>
      </div>
    </section>
  );
}
