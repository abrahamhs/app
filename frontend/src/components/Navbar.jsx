import React, { useState, useEffect } from 'react';
import { Menu, X, Shield, LogOut, LayoutDashboard, User as UserIcon } from 'lucide-react';
import { Button } from './ui/button';
import { navLinks } from '../mock';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from './ui/dropdown-menu';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, openAuth, logout } = useAuth();
  const navigate = useNavigate();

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
          {navLinks.map((l) => {
            const isInternalRoute = l.href.startsWith('/');
            return (
              <li key={l.href}>
                {isInternalRoute ? (
                  <a href={l.href} className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors">{l.label}</a>
                ) : (
                  <a href={l.href} className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors">{l.label}</a>
                )}
              </li>
            );
          })}
        </ul>

        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-amber-400 flex items-center justify-center font-semibold text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-slate-700">{user.name.split(' ')[0]}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="font-semibold">{user.name}</div>
                  <div className="text-xs font-normal text-slate-500">{user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                  <LayoutDashboard className="h-4 w-4 mr-2" /> Mi Panel
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                  <UserIcon className="h-4 w-4 mr-2" /> Mi Perfil
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-rose-600 focus:text-rose-600">
                  <LogOut className="h-4 w-4 mr-2" /> Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <button onClick={() => openAuth('login')} className="text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors">Iniciar Sesión</button>
              <Button onClick={() => openAuth('register')} className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold shadow-sm hover:shadow-md transition-all">
                Crear Cuenta
              </Button>
            </>
          )}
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
          {user ? (
            <>
              <Button onClick={() => { navigate('/dashboard'); setOpen(false); }} className="w-full bg-slate-900 text-white">Mi Panel</Button>
              <Button onClick={() => { logout(); setOpen(false); }} variant="outline" className="w-full">Salir</Button>
            </>
          ) : (
            <>
              <Button onClick={() => { openAuth('login'); setOpen(false); }} variant="outline" className="w-full">Iniciar Sesión</Button>
              <Button onClick={() => { openAuth('register'); setOpen(false); }} className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold">Crear Cuenta</Button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
