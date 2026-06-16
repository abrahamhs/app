import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, RotateCcw, Check, Clock, Calendar, CalendarDays, Repeat, Banknote, Tv, Zap, Router, Smartphone, Laptop, Users } from 'lucide-react';
import { calculatorQuestions } from '../mock';
import { plansApi } from '../lib/api';

const ICONS = { Clock, Calendar, CalendarDays, Repeat, Banknote, Tv, Zap, Router, Smartphone, Laptop, Users };

function recommend(answers, plans) {
  if (!plans?.length) return null;
  const dur = answers.duration;
  // Map durations
  let slug;
  if (dur === '2') slug = 'prepago-2d';
  else if (dur === '5') slug = 'prepago-5d';
  else if (dur === '30') slug = answers.use === 'router' ? 'membresia-30gb' : 'prepago-30d';
  else if (dur === '180') slug = answers.devices === '1' ? 'recarga-semestral' : 'recarga-anual';
  const found = plans.find(p => p.slug === slug);
  return found || plans.find(p => p.slug === 'prepago-5d') || plans[0];
}

export default function PlanCalculator() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [plans, setPlans] = useState([]);
  const [done, setDone] = useState(false);

  useEffect(() => { plansApi.list().then(setPlans).catch(() => {}); }, []);

  const total = calculatorQuestions.length;
  const progress = done ? 100 : Math.round((step / total) * 100);

  const onSelect = (qid, value) => {
    const next = { ...answers, [qid]: value };
    setAnswers(next);
    if (step + 1 >= total) {
      setDone(true);
    } else {
      setStep(step + 1);
    }
  };

  const reset = () => { setStep(0); setAnswers({}); setDone(false); };

  const rec = recommend(answers, plans);
  const q = calculatorQuestions[step];

  return (
    <section id="calculadora" className="py-20 lg:py-28 bg-white">
      <div className="max-w-5xl mx-auto px-5 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-200 text-xs font-semibold text-amber-800 mb-4">
            <Sparkles className="h-3.5 w-3.5" /> Recomendador inteligente
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            ¿Qué plan necesitas?
          </h2>
          <p className="mt-4 text-lg text-slate-600">3 preguntas rápidas y te recomendamos el plan perfecto para tu caso.</p>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-white border border-slate-200 shadow-lg overflow-hidden">
          {/* Progress */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {done ? 'Resultado' : `Paso ${step + 1} de ${total}`}
            </div>
            <div className="flex-1 mx-4 h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <div className="text-xs font-mono text-slate-500">{progress}%</div>
          </div>

          {!done && q && (
            <div className="p-6 lg:p-10">
              <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{q.title}</h3>
              <p className="mt-2 text-slate-600">{q.subtitle}</p>

              <div className="mt-7 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {q.options.map((opt) => {
                  const Icon = ICONS[opt.icon] || Sparkles;
                  const selected = answers[q.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => onSelect(q.id, opt.value)}
                      className={`group text-left rounded-2xl border-2 p-5 transition-all ${selected ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white hover:border-slate-300 hover:-translate-y-0.5 hover:shadow-md'}`}
                    >
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center transition-colors ${selected ? 'bg-amber-400 text-slate-900' : 'bg-slate-900 text-amber-400 group-hover:bg-amber-400 group-hover:text-slate-900'}`}>
                        <Icon className="h-5 w-5" strokeWidth={2.2} />
                      </div>
                      <div className="mt-3 font-semibold text-slate-900">{opt.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{opt.detail}</div>
                    </button>
                  );
                })}
              </div>

              {step > 0 && (
                <button onClick={() => setStep(step - 1)} className="mt-7 text-sm text-slate-500 hover:text-slate-700 inline-flex items-center gap-1.5">
                  ← Atrás
                </button>
              )}
            </div>
          )}

          {done && rec && (
            <div className="p-6 lg:p-10 grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-800 mb-4">
                  <Check className="h-3.5 w-3.5" /> Tu plan perfecto
                </div>
                <h3 className="text-3xl font-bold text-slate-900 tracking-tight">{rec.name}</h3>
                <p className="mt-2 text-slate-600">{rec.description}</p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-sm font-semibold text-slate-500">$</span>
                  <span className="text-5xl font-bold text-slate-900 tracking-tight">{rec.price}</span>
                  <span className="text-slate-500">{rec.period}</span>
                </div>
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <a href="#servicios" className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold transition-colors">
                    Comprar este plan <ArrowRight className="h-4 w-4" />
                  </a>
                  <button onClick={reset} className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors">
                    <RotateCcw className="h-4 w-4" /> Recalcular
                  </button>
                </div>
              </div>
              <div className="rounded-2xl bg-slate-900 text-white p-6 border border-amber-400/30">
                <div className="text-[11px] uppercase tracking-wider text-amber-400">Tus respuestas</div>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {calculatorQuestions.map((qq) => {
                    const opt = qq.options.find(o => o.value === answers[qq.id]);
                    return (
                      <li key={qq.id} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="text-slate-300 text-xs">{qq.title.replace('?','')}?</div>
                          <div className="font-semibold">{opt?.label || '—'}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <ul className="mt-5 pt-5 border-t border-white/10 space-y-2 text-xs text-slate-300">
                  {rec.features.slice(0, 4).map((f, i) => (
                    <li key={i} className="flex items-start gap-2"><Check className="h-3.5 w-3.5 text-amber-400 mt-0.5" /> {f}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
