import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Activity, Cpu, HardDrive, Wifi, AlertCircle, Plus, Copy, Loader2, LogOut, Radio, Server, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { useToast } from '../hooks/use-toast';
import { Toaster } from '../components/ui/toaster';
import { adminApi, plansApi, authApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const TELEMETRIA_FALLBACK = {
  cpu_pct: 24.5, ram_pct: 41.2, ram_used_gb: 3.2, ram_total_gb: 8,
  disk_pct: 38, disk_used_gb: 25, disk_total_gb: 64,
  uptime_seconds: 86400, server_ip: '186.95.142.10', version: '2026.1.0',
  rx_today_gb: 0, tx_today_gb: 0, active_connections: 0,
};

function formatUptime(s) {
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d}d ${h}h ${m}m`;
}

function StatusDot({ ok }) {
  return <span className={`inline-block h-2 w-2 rounded-full ${ok ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />;
}

function KPI({ label, value, sub, icon: Icon, accent = 'amber' }) {
  const colors = {
    amber: 'text-amber-400',
    emerald: 'text-emerald-400',
    blue: 'text-blue-400',
    rose: 'text-rose-400',
  };
  return (
    <div className="rounded-xl bg-slate-900/60 border border-white/10 p-4 backdrop-blur">
      <div className="flex items-center justify-between">
        <div className="text-[11px] uppercase tracking-wider text-slate-400">{label}</div>
        {Icon && <Icon className={`h-4 w-4 ${colors[accent]}`} />}
      </div>
      <div className={`mt-1 text-2xl font-bold ${colors[accent]}`}>{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}

function Bar({ label, pct, used, total, unit = 'GB' }) {
  const color = pct > 80 ? 'bg-rose-500' : pct > 60 ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="text-slate-300 font-mono">{used} / {total} {unit}</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-white/5 overflow-hidden">
        <div className={`h-full ${color} transition-all`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
    </div>
  );
}

function TelemetriaPanel({ data }) {
  const t = data || TELEMETRIA_FALLBACK;
  return (
    <div className="rounded-2xl bg-slate-900 border border-white/10 p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-semibold text-white flex items-center gap-2"><Cpu className="h-4 w-4 text-amber-400" /> Telemetría del servidor</h3>
          <div className="text-xs text-slate-500 mt-0.5">SWR 3s · CPU/RAM/disk vía psutil · IP/versión mock</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-400">{t.server_ip}</div>
          <div className="text-[10px] text-slate-500">v{t.version}</div>
        </div>
      </div>
      <div className="space-y-4">
        <Bar label="CPU" pct={t.cpu_pct} used={t.cpu_pct.toFixed(1)} total={100} unit="%" />
        <Bar label="RAM" pct={t.ram_pct} used={t.ram_used_gb} total={t.ram_total_gb} />
        <Bar label="Disco" pct={t.disk_pct} used={t.disk_used_gb} total={t.disk_total_gb} />
        <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-3 text-xs">
          <div>
            <div className="text-slate-500 uppercase tracking-wider">Uptime</div>
            <div className="text-slate-200 font-mono mt-0.5">{formatUptime(t.uptime_seconds)}</div>
          </div>
          <div>
            <div className="text-slate-500 uppercase tracking-wider">Conexiones</div>
            <div className="text-emerald-400 font-mono mt-0.5">{t.active_connections}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RadarConexiones() {
  const [conexiones, setConexiones] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fn = () => adminApi.conexiones().then((c) => { setConexiones(c); setLoading(false); }).catch(() => setLoading(false));
    fn();
    const id = setInterval(fn, 5000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-slate-200">
        <div>
          <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Radio className="h-4 w-4 text-amber-600" /> Radar de conexiones activas</h3>
          <div className="text-xs text-slate-500 mt-0.5">SWR 5s · {conexiones.length} activas</div>
        </div>
        {loading && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
      </div>
      {conexiones.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">Sin conexiones activas en este momento.</div>
      ) : (
        <div className="max-h-72 overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2 text-left">PIN</th>
                <th className="px-4 py-2 text-left">IP</th>
                <th className="px-4 py-2 text-left">Grupo</th>
                <th className="px-4 py-2 text-left">Servidor</th>
                <th className="px-4 py-2 text-right">RX/TX</th>
                <th className="px-4 py-2 text-right">Inicio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {conexiones.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-mono text-amber-600 text-xs">{c.pin_code}</td>
                  <td className="px-4 py-2 font-mono text-slate-700 text-xs">{c.ip}</td>
                  <td className="px-4 py-2 text-slate-600 text-xs">{c.grupo || '—'}</td>
                  <td className="px-4 py-2 text-slate-600 text-xs">{c.server}</td>
                  <td className="px-4 py-2 text-right text-xs font-mono">
                    <span className="text-emerald-600">{c.rx_mb.toFixed(0)}</span>/<span className="text-rose-600">{c.tx_mb.toFixed(0)}</span> MB
                  </td>
                  <td className="px-4 py-2 text-right text-xs text-slate-500">{new Date(c.started_at).toLocaleTimeString('es-VE')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function GeneradorPines() {
  const [plans, setPlans] = useState([]);
  const [planId, setPlanId] = useState('');
  const [count, setCount] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    plansApi.list().then((p) => { setPlans(p); if (p.length) setPlanId(p[0].id); }).catch(() => {});
  }, []);

  const onGen = async () => {
    if (!planId) return;
    setGenerating(true);
    try {
      const pins = await adminApi.generarPines(planId, Number(count));
      setGenerated(pins);
      toast({ title: 'PINs generados', description: `${pins.length} PINs creados.` });
    } catch (e) {
      toast({ title: 'Error', description: e?.response?.data?.detail || 'No se pudo generar', variant: 'destructive' });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5">
      <h3 className="font-semibold text-slate-900 flex items-center gap-2 mb-4"><Plus className="h-4 w-4 text-amber-600" /> Generador de PINs</h3>
      <div className="grid sm:grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Plan</Label>
          <Select value={planId} onValueChange={setPlanId}>
            <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecciona plan" /></SelectTrigger>
            <SelectContent>
              {plans.map(p => <SelectItem key={p.id} value={p.id}>{p.name} ({p.grupo})</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Cantidad</Label>
          <Input type="number" min={1} max={100} value={count} onChange={(e) => setCount(e.target.value)} className="mt-1.5" />
        </div>
        <div className="flex items-end">
          <Button onClick={onGen} disabled={generating || !planId} className="w-full bg-slate-900 hover:bg-slate-800 text-white">
            {generating ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Plus className="h-4 w-4 mr-1.5" />} Generar
          </Button>
        </div>
      </div>

      {generated.length > 0 && (
        <div className="mt-5 rounded-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 flex items-center justify-between">
            <span>{generated.length} PIN(s) generados</span>
            <button onClick={() => { navigator.clipboard.writeText(generated.map(p => p.code).join('\n')); toast({ title: 'Copiado' }); }} className="text-amber-600 hover:text-amber-700 font-semibold flex items-center gap-1">
              <Copy className="h-3 w-3" /> Copiar todos
            </button>
          </div>
          <div className="max-h-64 overflow-auto divide-y divide-slate-100">
            {generated.map((p) => (
              <div key={p.code} className="px-4 py-2 flex items-center justify-between text-sm hover:bg-slate-50">
                <code className="font-mono text-slate-900 font-semibold">{p.code}</code>
                <span className="text-xs text-slate-500">Grupo {p.grupo}</span>
                <span className="text-xs text-slate-500">Vence {new Date(p.expires_at).toLocaleDateString('es-VE')}</span>
                <button onClick={() => { navigator.clipboard.writeText(p.code); toast({ title: 'Copiado', description: p.code }); }} className="text-slate-400 hover:text-slate-700">
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ActividadReciente() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const fn = () => adminApi.actividad().then(setItems).catch(() => {});
    fn();
    const id = setInterval(fn, 10000);
    return () => clearInterval(id);
  }, []);
  const iconFor = (t) => {
    if (t === 'conn') return { c: 'text-emerald-500', l: 'CONN' };
    if (t === 'disc') return { c: 'text-slate-400', l: 'DISC' };
    if (t === 'error') return { c: 'text-rose-500', l: 'ERR' };
    if (t === 'pin_gen') return { c: 'text-amber-500', l: 'PIN' };
    return { c: 'text-blue-500', l: 'SYS' };
  };
  return (
    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Activity className="h-4 w-4 text-amber-600" /> Actividad reciente</h3>
        <div className="text-xs text-slate-500 mt-0.5">SWR 10s · log de eventos</div>
      </div>
      <div className="max-h-80 overflow-auto divide-y divide-slate-100">
        {items.length === 0 && <div className="p-6 text-center text-sm text-slate-500">Sin eventos recientes.</div>}
        {items.map((it) => {
          const ic = iconFor(it.type);
          return (
            <div key={it.id} className="px-5 py-2.5 flex items-start gap-3 text-sm hover:bg-slate-50">
              <span className={`mt-1 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded ${ic.c} bg-current/10`} style={{ backgroundColor: 'rgba(0,0,0,0.04)' }}>{ic.l}</span>
              <div className="flex-1 min-w-0">
                <div className="text-slate-800 text-sm truncate">{it.message}</div>
                <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                  <span>{new Date(it.timestamp).toLocaleString('es-VE', { dateStyle: 'short', timeStyle: 'medium' })}</span>
                  {it.pin_code && <code className="font-mono text-amber-600">{it.pin_code}</code>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AdminLoginModal({ open, onClose }) {
  const [email, setEmail] = useState('admin@microlinkvpn.com');
  const [password, setPassword] = useState('admin123');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const u = await login(email, password);
      if (!u.is_admin) {
        toast({ title: 'Acceso denegado', description: 'Esta cuenta no es admin.', variant: 'destructive' });
        return;
      }
      onClose();
    } catch (err) {
      toast({ title: 'Error', description: err?.response?.data?.detail || 'Credenciales inválidas', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center">Acceso administrador</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3 mt-2">
          <div>
            <Label className="text-xs">Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Contraseña</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="mt-1" />
          </div>
          <Button type="submit" disabled={submitting} className="w-full bg-slate-900 hover:bg-slate-800 text-white">
            {submitting && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />} Entrar
          </Button>
          <div className="text-[11px] text-slate-500 text-center">Demo: admin@microlinkvpn.com / admin123</div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [telemetria, setTelemetria] = useState(null);
  const [apiOnline, setApiOnline] = useState(true);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    if (!user || !user.is_admin) {
      setLoginOpen(true);
      return;
    }
    setLoginOpen(false);
    const fn = () =>
      adminApi.telemetria()
        .then((t) => { setTelemetria(t); setApiOnline(true); })
        .catch(() => setApiOnline(false));
    fn();
    const id = setInterval(fn, 3000);
    return () => clearInterval(id);
  }, [user]);

  const t = telemetria || TELEMETRIA_FALLBACK;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-950 text-white border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
              <Shield className="h-5 w-5 text-slate-900" strokeWidth={2.5} />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-[15px]">Microlink<span className="text-amber-400">VPN</span></div>
              <div className="text-[10px] text-slate-400 -mt-0.5 tracking-wider">ADMIN CORE</div>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs">
              <StatusDot ok={apiOnline} /> <span className="text-slate-300">API {apiOnline ? 'online' : 'offline'}</span>
            </div>
            {user?.is_admin && (
              <>
                <div className="text-sm text-slate-300 hidden sm:block">{user.email}</div>
                <Button size="sm" variant="outline" className="bg-transparent border-white/20 hover:bg-white/10 text-white hover:text-white" onClick={() => { logout(); navigate('/'); }}>
                  <LogOut className="h-4 w-4 mr-1.5" /> Salir
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {user?.is_admin ? (
        <main className="max-w-7xl mx-auto px-5 lg:px-8 py-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Core</h1>
            <p className="text-sm text-slate-600">Monitoreo de servidor, telemetría, conexiones, generación de PINs y log de actividad.</p>
          </div>

          {/* KPI Strip */}
          <div className="rounded-2xl bg-slate-950 p-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <KPI label="Rx hoy" value={`${t.rx_today_gb} GB`} sub="entrada" icon={Wifi} accent="emerald" />
            <KPI label="Tx hoy" value={`${t.tx_today_gb} GB`} sub="salida" icon={Wifi} accent="rose" />
            <KPI label="Conexiones activas" value={t.active_connections} sub="en vivo" icon={Activity} accent="amber" />
            <KPI label="Servidor" value={t.server_ip} sub={`v${t.version}`} icon={Server} accent="blue" />
          </div>

          <div className="grid lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-5">
              <RadarConexiones />
              <GeneradorPines />
            </div>
            <div className="space-y-5">
              <TelemetriaPanel data={telemetria} />
              <ActividadReciente />
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-sm">
            <AlertCircle className="h-4 w-4 text-amber-700 mt-0.5 flex-shrink-0" />
            <div>
              <strong className="text-amber-900">Mock/Fallback:</strong>
              <span className="text-amber-800"> TelemetriaPanel usa <code>TELEMETRIA_FALLBACK</code> si la API está offline (Fase 6 con Prometheus). MetricsRow cliente usa latencia y tráfico mock.</span>
            </div>
          </div>
        </main>
      ) : (
        <main className="max-w-md mx-auto px-5 py-20 text-center">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-slate-900 items-center justify-center mb-4">
            <Shield className="h-7 w-7 text-amber-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Área restringida</h2>
          <p className="mt-2 text-slate-600">Necesitas iniciar sesión como administrador.</p>
          <Button onClick={() => setLoginOpen(true)} className="mt-6 bg-slate-900 hover:bg-slate-800 text-white">Iniciar sesión <ChevronRight className="h-4 w-4 ml-1" /></Button>
        </main>
      )}

      <AdminLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      <Toaster />
    </div>
  );
}
