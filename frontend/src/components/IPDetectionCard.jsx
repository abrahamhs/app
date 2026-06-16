import React, { useEffect, useState } from 'react';
import { Globe2, AlertTriangle, ShieldCheck, Loader2, Wifi, MapPin } from 'lucide-react';

export default function IPDetectionCard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch('https://ipapi.co/json/')
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, []);

  const isVenezuela = data?.country_code === 'VE';
  const fallback = error || !data;

  return (
    <div className="relative mx-auto max-w-md">
      <div className="absolute -inset-4 bg-gradient-to-tr from-amber-200/40 to-blue-200/40 blur-2xl rounded-3xl" />
      <div className="relative rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-slate-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">Tu IP en tiempo real</span>
          </div>
          {loading ? <Loader2 className="h-4 w-4 animate-spin text-slate-400" /> : (
            <span className="flex items-center gap-1 text-[10px] text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> live
            </span>
          )}
        </div>

        {/* IP / Location */}
        <div className="px-6 py-5">
          <div className="text-[11px] uppercase tracking-wider text-slate-500">Tu IP actual</div>
          <div className="mt-1 text-3xl font-mono font-bold text-slate-900 tracking-tight">
            {loading ? <span className="text-slate-300">—.—.—.—</span> : fallback ? '186.95.0.0' : (data.ip || '—')}
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm">
            {loading ? <span className="text-slate-400">Detectando ubicación…</span> : (
              <>
                <span className="text-2xl">{fallback ? '🌍' : `${flagEmoji(data.country_code)}`}</span>
                <div>
                  <div className="font-semibold text-slate-900">{fallback ? 'Ubicación desconocida' : `${data.city || data.region || 'Desconocido'}, ${data.country_name || ''}`}</div>
                  <div className="text-xs text-slate-500">{fallback ? 'No pudimos detectar' : `${data.org || data.asn || 'ISP'} · ${data.timezone || ''}`}</div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Alert */}
        <div className={`mx-6 mb-5 rounded-2xl p-4 ${isVenezuela ? 'bg-emerald-50 border border-emerald-200' : 'bg-rose-50 border border-rose-200'}`}>
          {isVenezuela ? (
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-emerald-900">Ya estás en Venezuela 🇻🇪</div>
                <div className="text-xs text-emerald-800 mt-0.5">Tienes acceso directo a la banca y servicios locales.</div>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-rose-900">Tu IP no es venezolana</div>
                <div className="text-xs text-rose-800 mt-0.5">La banca y servicios locales pueden bloquearte. Con MicrolinkVPN aparecerás desde Venezuela en segundos.</div>
              </div>
            </div>
          )}
        </div>

        {/* Connect button */}
        <div className="px-6 pb-6">
          <a href="#servicios" className="flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold transition-colors">
            <Wifi className="h-4 w-4" /> {isVenezuela ? 'Reforzar privacidad' : 'Conectar como venezolano'}
          </a>
          <div className="mt-3 flex items-center justify-center gap-1 text-[11px] text-slate-500">
            <MapPin className="h-3 w-3" /> Servidores en Caracas, Valencia, Maracaibo y más
          </div>
        </div>
      </div>

      {/* Floating badge */}
      <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center">
          <ShieldCheck className="h-5 w-5 text-amber-600" />
        </div>
        <div>
          <div className="text-xs text-slate-500">Privacidad</div>
          <div className="text-sm font-semibold text-slate-900">AES-256</div>
        </div>
      </div>
    </div>
  );
}

function flagEmoji(code) {
  if (!code || code.length !== 2) return '🌍';
  const A = 0x1f1e6;
  const offset = 'A'.charCodeAt(0);
  return String.fromCodePoint(A + code.toUpperCase().charCodeAt(0) - offset, A + code.toUpperCase().charCodeAt(1) - offset);
}
