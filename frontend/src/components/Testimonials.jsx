import React, { useEffect, useState } from 'react';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { testimonials } from '../mock';

export default function Testimonials() {
  const [page, setPage] = useState(0);
  const perPage = 3;
  const pages = Math.ceil(testimonials.length / perPage);

  useEffect(() => {
    const id = setInterval(() => setPage(p => (p + 1) % pages), 6500);
    return () => clearInterval(id);
  }, [pages]);

  const visible = testimonials.slice(page * perPage, page * perPage + perPage);

  return (
    <section id="testimonios" className="py-20 lg:py-28 bg-slate-50 relative overflow-hidden">
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-amber-100/40 blur-3xl rounded-full" />
      <div className="max-w-7xl mx-auto px-5 lg:px-8 relative">
        <div className="flex items-end justify-between flex-wrap gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-sm font-semibold text-amber-600 tracking-wider uppercase">Testimonios</span>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
              Así opinan nuestros clientes
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setPage((page - 1 + pages) % pages)} className="h-11 w-11 rounded-full bg-white border border-slate-200 hover:border-slate-300 hover:shadow flex items-center justify-center transition-all" aria-label="prev">
              <ChevronLeft className="h-5 w-5 text-slate-700" />
            </button>
            <button onClick={() => setPage((page + 1) % pages)} className="h-11 w-11 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center transition-colors" aria-label="next">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((t, i) => (
            <div key={`${page}-${i}`} className="rounded-2xl bg-white border border-slate-200 p-6 hover:shadow-lg transition-all duration-300 relative">
              <Quote className="absolute top-5 right-5 h-7 w-7 text-amber-200" strokeWidth={1.5} />
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-amber-400 flex items-center justify-center font-bold text-sm">
                  {t.name.replace('@','').slice(0,1).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-slate-900 text-sm">{t.name}</div>
                  <div className="text-xs text-slate-500">{t.platform} · {t.date}</div>
                </div>
              </div>
              <div className="flex gap-0.5 mt-4">
                {[...Array(t.rating)].map((_,i) => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
              </div>
              <p className="mt-3 text-slate-700 text-sm leading-relaxed">“{t.text}”</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex items-center justify-center gap-2">
          {Array.from({ length: pages }).map((_, i) => (
            <button key={i} onClick={() => setPage(i)} className={`h-1.5 rounded-full transition-all ${i === page ? 'w-8 bg-slate-900' : 'w-1.5 bg-slate-300 hover:bg-slate-400'}`} aria-label={`go to page ${i+1}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
