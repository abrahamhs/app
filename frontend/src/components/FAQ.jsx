import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { faqs } from '../mock';

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="py-20 lg:py-28 bg-white">
      <div className="max-w-4xl mx-auto px-5 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-200 text-xs font-semibold text-amber-800 mb-4">
            <HelpCircle className="h-3.5 w-3.5" /> Preguntas frecuentes
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            Todo lo que necesitas saber sobre <span className="text-amber-500">MicrolinkVPN</span>
          </h2>
          <p className="mt-4 text-lg text-slate-600">Respuestas claras a las dudas más comunes de venezolanos en el extranjero.</p>
        </div>

        <div className="space-y-3" itemScope itemType="https://schema.org/FAQPage">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <article
                key={i}
                className={`rounded-2xl border transition-all ${isOpen ? 'border-amber-300 bg-amber-50/30 shadow-md' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                itemScope
                itemProp="mainEntity"
                itemType="https://schema.org/Question"
              >
                <button
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="w-full px-5 py-4 flex items-start justify-between gap-4 text-left"
                  aria-expanded={isOpen}
                >
                  <h3 className="font-semibold text-slate-900 text-base sm:text-lg leading-tight pr-2" itemProp="name">
                    {f.q}
                  </h3>
                  <ChevronDown className={`h-5 w-5 text-slate-500 flex-shrink-0 transition-transform mt-0.5 ${isOpen ? 'rotate-180 text-amber-600' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5" itemScope itemProp="acceptedAnswer" itemType="https://schema.org/Answer">
                    <div className="text-slate-700 leading-relaxed" itemProp="text">{f.a}</div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm text-slate-600">
            ¿Más preguntas? Escríbenos a <a href="mailto:soporte@microlinkvpn.com" className="text-amber-600 font-semibold hover:text-amber-700">soporte@microlinkvpn.com</a> · Soporte 365 días.
          </p>
        </div>
      </div>
    </section>
  );
}
