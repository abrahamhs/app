import React, { useState, useEffect } from 'react';
import { Menu, X, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { navLinks } from '../mock';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${scrolled ? 'bg-white/85 backdrop-blur-md border-b border-slate-200/70 shadow-sm' : 'bg-transparent'}`}>
      <nav className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
        <a href="#inicio" className="flex items-center gap-2 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#0a2540] to-[#1e40af] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <Shield className="h-5 w-5 text-amber-400" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-slate-900 text-[15px] tracking-tight">Microlink<span className="text-amber-500">VPN</span></div>
            <div className="text-[10px] text-slate-500 -mt-0.5 tracking-wider">IP REAL · VENEZUELA</div>
          </div>
        </a>

        <ul className="hidden lg:flex items-center gap-1">
          {navLinks.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors">{l.label}</a>
            </li>
          ))}
        </ul>

        <div className="hidden lg:flex items-center gap-3">
          <a href="#login" className="text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors">Iniciar Sesión</a>
          <Button asChild className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold shadow-sm hover:shadow-md transition-all">
            <a href="#servicios">Ver Planes</a>
          </Button>
        </div>

        <button onClick={() => setOpen(!open)} className="lg:hidden p-2 rounded-md hover:bg-slate-100 transition-colors" aria-label="menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-5 py-4 space-y-2 shadow-lg">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-700 hover:text-slate-900">{l.label}</a>
          ))}
          <Button asChild className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold mt-2">
            <a href="#servicios" onClick={() => setOpen(false)}>Ver Planes</a>
          </Button>
        </div>
      )}
    </header>
  );
}
