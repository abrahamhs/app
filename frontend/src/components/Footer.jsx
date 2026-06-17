import React from 'react';
import { Shield, Facebook, Instagram, Youtube, Mail, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#0a2540] to-[#1e40af] flex items-center justify-center">
                <Shield className="h-5 w-5 text-amber-400" strokeWidth={2.5} />
              </div>
              <div>
                <div className="font-bold text-white text-[15px]">Microlink<span className="text-amber-400">VPN</span></div>
                <div className="text-[10px] text-slate-500 tracking-wider">IP REAL · VENEZUELA</div>
              </div>
            </div>
            <p className="mt-5 text-sm text-slate-400 leading-relaxed max-w-md">
              Servidores VPN venezolanos con IP real en Venezuela y soporte OpenVPN. Evita intermediarios y administra tus cuentas de forma segura.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {[Facebook, Instagram, Youtube, Mail, MessageCircle].map((Icon, i) => (
                <a key={i} href="#" className="h-9 w-9 rounded-lg bg-white/5 hover:bg-amber-400 hover:text-slate-900 flex items-center justify-center transition-colors">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm tracking-wide">Producto</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href="#servicios" className="hover:text-amber-400 transition-colors">Servicios</a></li>
              <li><a href="#openvpn" className="hover:text-amber-400 transition-colors">OpenVPN</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">VPNConector</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Configuraciones</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm tracking-wide">Empresa</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href="#" className="hover:text-amber-400 transition-colors">Sobre nosotros</a></li>
              <li><a href="#testimonios" className="hover:text-amber-400 transition-colors">Testimonios</a></li>
              <li><a href="#faq" className="hover:text-amber-400 transition-colors">FAQ</a></li>
              <li><a href="/contacto" className="hover:text-amber-400 transition-colors">Contacto</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm tracking-wide">Soporte</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href="/contacto" className="hover:text-amber-400 transition-colors">Formulario de contacto</a></li>
              <li><a href="/cliente/dashboard" className="hover:text-amber-400 transition-colors">Panel cliente (PIN)</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Términos</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Privacidad</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} MicrolinkVPN. Todos los derechos reservados.</p>
          <p className="text-xs text-slate-500">Hecho con ❤ para venezolanos en el extranjero 🇻🇪</p>
        </div>
      </div>
    </footer>
  );
}
