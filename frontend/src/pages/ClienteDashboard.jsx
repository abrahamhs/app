import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Search, KeyRound, Calendar, Wifi, WifiOff, Download, QrCode, X, Copy, Eye, EyeOff, ShoppingCart, Activity, Signal, Loader2, AlertCircle } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { useToast } from '../hooks/use-toast';
import { Toaster } from '../components/ui/toaster';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { pinesApi, plansApi, downloadOvpn } from '../lib/api';
import { QRCodeCanvas } from 'qrcode.react';

function CredField({ label, value, mono = true, password = false }) {
  const [show, setShow] = useState(false);
  const { toast } = useToast();
  const display = password && !show ? '•'.repeat(value.length) : value;
  return (
    <div>
      <div className="text-[11px] text-slate-500 uppercase tracking-wider">{label}</div>
      <div className="mt-1 flex items-center gap-2">
        <code className={`flex-1 px-3 py-2 rounded-lg bg-slate-100 text-slate-900 text-sm ${mono ? 'font-mono' : ''}`}>{display}</code>
        {password && (
          <button onClick={() => setShow(!show)} className="h-9 w-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center">
            {show ? <EyeOff className="h-4 w-4 text-slate-600" /> : <Eye className="h-4 w-4 text-slate-600" />}
          </button>
        )}
        <button onClick={() => { navigator.clipboard.writeText(value); toast({ title: 'Copiado', description: `${label} copiado.` }); }} className="h-9 w-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center">
          <Copy className="h-4 w-4 text-slate-600" />
        </button>
      </div>
    </div>
  );
}

function IdentityCard({ pin, onQR, onOvpn }) {
  const isActive = pin.status === 'active';
  return (
    <div className="rounded-2xl bg-slate-900 text-white p-6 border-2 border-amber-400 shadow-2xl">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs text-amber-400 font-semibold tracking-wider uppercase">PIN MicrolinkVPN</div>
          <div className="mt-1 text-3xl font-bold font-mono tracking-tight">{pin.code}</div>
          <div className="mt-1 text-sm text-slate-400">Grupo <span className="text-white font-semibold">{pin.grupo}</span> · {pin.plan_name}</div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}`}>
            {isActive ? 'ACTIVO' : 'EXPIRADO'}
          </span>
          {pin.sesion_activa ? (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" /> Sesión activa
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-700/40 text-slate-400 border border-slate-600">
              Sin sesión
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 grid sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Token</div>
          <div className="mt-1 text-sm font-mono text-amber-400 truncate">{pin.token}</div>
        </div>
        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Días restantes</div>
          <div className="mt-1 text-2xl font-bold">{pin.days_left}</div>
        </div>
        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Expira</div>
          <div className="mt-1 text-sm font-semibold">{new Date(pin.expires_at).toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
        </div>
      </div>

      <div className="mt-6 grid sm:grid-cols-2 gap-3">
        <div className="bg-white text-slate-900 rounded-xl p-3">
          <CredField label="Usuario VPN" value={pin.vpn_username} />
        </div>
        <div className="bg-white text-slate-900 rounded-xl p-3">
          <CredField label="Contraseña VPN" value={pin.vpn_password} password />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button onClick={onQR} className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold">
          <QrCode className="h-4 w-4 mr-1.5" /> Mostrar QR
        </Button>
        <Button onClick={onOvpn} variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white">
          <Download className="h-4 w-4 mr-1.5" /> Descargar .ovpn
        </Button>
      </div>
    </div>
  );
}

function MetricsRow({ pin }) {
  // Mock latency, traffic — animated
  const [latency, setLatency] = useState(28);
  const [rx, setRx] = useState(0);
  const [tx, setTx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setLatency(20 + Math.round(Math.random() * 30));
      setRx(r => r + Math.random() * 0.5);
      setTx(t => t + Math.random() * 0.15);
    }, 2000);
    return () => clearInterval(id);
  }, []);
  const items = [
    { label: 'Latencia', value: `${latency} ms`, icon: Signal, color: latency < 40 ? 'text-emerald-600' : 'text-amber-600', sub: 'mock' },
    { label: 'Tráfico ↓', value: `${rx.toFixed(2)} MB`, icon: Activity, color: 'text-blue-600', sub: 'mock · sesión' },
    { label: 'Tráfico ↑', value: `${tx.toFixed(2)} MB`, icon: Activity, color: 'text-rose-600', sub: 'mock · sesión' },
    { label: 'Grupo', value: pin.grupo, icon: KeyRound, color: 'text-slate-900', sub: pin.plan_name },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map((m) => {
        const Icon = m.icon;
        return (
          <div key={m.label} className="rounded-xl bg-white border border-slate-200 p-4 hover:shadow transition-shadow">
            <div className="flex items-center justify-between">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">{m.label}</div>
              <Icon className={`h-4 w-4 ${m.color}`} />
            </div>
            <div className={`mt-1 text-2xl font-bold ${m.color}`}>{m.value}</div>
            <div className="text-[10px] text-slate-400 mt-1">{m.sub}</div>
          </div>
        );
      })}
    </div>
  );
}

function ConsumoBar({ pin }) {
  if (!pin.data_limit_mb) {
    return (
      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
        <div className="text-sm font-semibold text-emerald-800">Conexión ilimitada</div>
        <div className="text-xs text-emerald-700 mt-1">Sin límite de datos para este grupo ({pin.grupo}).</div>
      </div>
    );
  }
  const pct = pin.consumo_pct;
  const colorBar = pct > 80 ? 'bg-rose-500' : pct > 50 ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div className="rounded-xl bg-white border border-slate-200 p-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-slate-900">Consumo</span>
        <span className="text-slate-600">{pin.data_used_mb.toFixed(0)} MB / {pin.data_limit_mb} MB</span>
      </div>
      <div className="mt-2 h-2.5 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full ${colorBar} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1.5 text-xs text-slate-500">{pct.toFixed(1)}% utilizado</div>
    </div>
  );
}

function SesionesCard({ pin }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef(null);

  const load = async () => {
    try {
      const s = await pinesApi.sesiones(pin.code);
      setSessions(s);
    } catch (e) { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => {
    load();
    intervalRef.current = setInterval(load, 10000);
    return () => clearInterval(intervalRef.current);
  }, [pin.code]);

  return (
    <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <div>
          <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Activity className="h-4 w-4 text-slate-700" /> Últimas sesiones</h3>
          <div className="text-xs text-slate-500 mt-0.5">Actualiza cada 10s · {sessions.length} sesiones</div>
        </div>
        {loading && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
      </div>
      {sessions.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">Sin sesiones registradas todavía.</div>
      ) : (
        <div className="divide-y divide-slate-100 max-h-96 overflow-auto">
          {sessions.map((s) => {
            const active = !s.ended_at;
            return (
              <div key={s.id} className="px-4 py-3 grid grid-cols-12 gap-2 text-sm hover:bg-slate-50">
                <div className="col-span-3 font-mono text-slate-700">{s.ip}</div>
                <div className="col-span-2 text-slate-600">{s.server}</div>
                <div className="col-span-2 text-right text-emerald-600 font-mono text-xs">↓ {s.rx_mb.toFixed(1)} MB</div>
                <div className="col-span-2 text-right text-rose-600 font-mono text-xs">↑ {s.tx_mb.toFixed(1)} MB</div>
                <div className="col-span-2 text-right text-slate-500 text-xs">{s.duration_min}m</div>
                <div className="col-span-1 text-right">
                  {active ? <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="activa" /> :
                    <span className="inline-block h-2 w-2 rounded-full bg-slate-300" title="cerrada" />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ComprarPases() {
  const [plans, setPlans] = useState([]);
  useEffect(() => {
    const fn = () => plansApi.list().then(setPlans).catch(() => {});
    fn();
    const id = setInterval(fn, 60000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="rounded-xl bg-white border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2"><ShoppingCart className="h-4 w-4" /> Comprar más tiempo</h3>
        <Link to="/#servicios" className="text-xs font-semibold text-amber-600 hover:text-amber-700">Ver todos →</Link>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {plans.slice(0, 6).map((p) => (
          <Link key={p.id} to="/#servicios" className="rounded-xl border border-slate-200 hover:border-amber-300 hover:shadow-md transition-all p-4 group">
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase">{p.grupo}</div>
            <div className="mt-1 font-semibold text-slate-900">{p.name}</div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-xs font-semibold text-slate-500">$</span>
              <span className="text-2xl font-bold text-slate-900">{p.price}</span>
              <span className="text-xs text-slate-500">{p.period}</span>
            </div>
            <div className="mt-2 text-xs text-amber-600 group-hover:text-amber-700 font-semibold">Comprar →</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function ClienteDashboard() {
  const [pin, setPin] = useState(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [qrOpen, setQrOpen] = useState(false);
  const { toast } = useToast();
  const intervalRef = useRef(null);

  const validatePin = async (code) => {
    setLoading(true);
    setError(null);
    try {
      const p = await pinesApi.get(code);
      setPin(p);
      localStorage.setItem('mlvpn_pin', p.code);
    } catch (e) {
      setError(e?.response?.status === 404 ? 'PIN no encontrado' : 'Error validando PIN');
      setPin(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('mlvpn_pin');
    if (saved) {
      setInput(saved);
      validatePin(saved);
    }
  }, []);

  // Auto-refresh PIN data every 30s if loaded
  useEffect(() => {
    if (!pin) return;
    intervalRef.current = setInterval(() => {
      pinesApi.get(pin.code).then(setPin).catch(() => {});
    }, 30000);
    return () => clearInterval(intervalRef.current);
  }, [pin?.code]);

  const onSubmit = (e) => {
    e.preventDefault();
    const code = input.trim().toUpperCase();
    if (!/^MCR-[A-Z0-9]{6}$/.test(code)) {
      setError('Formato inválido. Debe ser MCR-XXXXXX');
      return;
    }
    validatePin(code);
  };

  const onOvpn = () => {
    downloadOvpn(pin);
    toast({ title: 'Descarga iniciada', description: `Perfil OpenVPN para ${pin.code}` });
  };

  const onLogout = () => {
    localStorage.removeItem('mlvpn_pin');
    setPin(null);
    setInput('');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#0a2540] to-[#1e40af] flex items-center justify-center">
              <Shield className="h-5 w-5 text-amber-400" strokeWidth={2.5} />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-slate-900 text-[15px]">Microlink<span className="text-amber-500">VPN</span></div>
              <div className="text-[10px] text-slate-500 -mt-0.5 tracking-wider">PANEL CLIENTE</div>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            {pin && (
              <>
                <div className="hidden sm:flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                  {pin.sesion_activa ? <><Wifi className="h-3.5 w-3.5 text-emerald-600" /> Sesión activa</> : <><WifiOff className="h-3.5 w-3.5 text-slate-400" /> Sin sesión</>}
                </div>
                <Link to="/#servicios" className="text-sm font-semibold text-amber-600 hover:text-amber-700">/comprar</Link>
                <Button size="sm" variant="outline" onClick={onLogout}>Cerrar PIN</Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 lg:px-8 py-10">
        {!pin ? (
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex h-14 w-14 rounded-2xl bg-slate-900 items-center justify-center mb-4">
                <KeyRound className="h-7 w-7 text-amber-400" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Ingresa tu PIN</h1>
              <p className="mt-2 text-slate-600">Introduce el código <span className="font-mono font-semibold">MCR-XXXXXX</span> que te enviamos al comprar tu plan.</p>
            </div>

            <form onSubmit={onSubmit} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
              <label className="text-sm font-semibold text-slate-700">Código PIN</label>
              <div className="mt-2 flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value.toUpperCase())}
                  placeholder="MCR-A1B2C3"
                  className="font-mono text-lg h-12 tracking-wider uppercase"
                  maxLength={10}
                  autoFocus
                />
                <Button type="submit" disabled={loading} className="h-12 px-5 bg-slate-900 hover:bg-slate-800 text-white">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                </Button>
              </div>
              {error && (
                <div className="mt-3 flex items-start gap-2 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-3">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" /> {error}
                </div>
              )}
              <div className="mt-4 text-xs text-slate-500">
                ¿No tienes un PIN? <Link to="/#servicios" className="text-amber-600 font-semibold hover:text-amber-700">Adquiere un plan aquí</Link>.
              </div>
            </form>

            <div className="mt-6 grid sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-white border border-slate-200 p-4">
                <KeyRound className="h-5 w-5 text-amber-500" />
                <div className="mt-2 text-sm font-semibold text-slate-900">PIN único</div>
                <div className="text-xs text-slate-500 mt-0.5">Sin cuenta requerida</div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-4">
                <QrCode className="h-5 w-5 text-amber-500" />
                <div className="mt-2 text-sm font-semibold text-slate-900">QR para tu app</div>
                <div className="text-xs text-slate-500 mt-0.5">Escanea y conecta</div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-4">
                <Download className="h-5 w-5 text-amber-500" />
                <div className="mt-2 text-sm font-semibold text-slate-900">Perfil .ovpn</div>
                <div className="text-xs text-slate-500 mt-0.5">Descarga directa</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Hola 👋</h1>
                <p className="text-sm text-slate-600">PIN <span className="font-mono font-semibold text-slate-900">{pin.code}</span> · Grupo {pin.grupo}</p>
              </div>
              <Button onClick={() => validatePin(pin.code)} variant="outline">
                <Loader2 className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refrescar
              </Button>
            </div>

            <IdentityCard pin={pin} onQR={() => setQrOpen(true)} onOvpn={onOvpn} />
            <MetricsRow pin={pin} />
            <ConsumoBar pin={pin} />
            <SesionesCard pin={pin} />
            <ComprarPases />
          </div>
        )}
      </main>

      {/* QR Modal */}
      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">Escanear con la app MicrolinkVPN</DialogTitle>
          </DialogHeader>
          {pin && (
            <div className="flex flex-col items-center mt-2">
              <div className="p-4 rounded-2xl bg-white border-4 border-slate-900">
                <QRCodeCanvas value={`microlink://token/${pin.code}?t=${pin.token}`} size={220} level="M" includeMargin={false} />
              </div>
              <div className="mt-4 text-center">
                <div className="font-mono text-amber-600 font-bold">{pin.code}</div>
                <div className="text-xs text-slate-500 mt-1 break-all px-4">microlink://token/{pin.code}</div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}
