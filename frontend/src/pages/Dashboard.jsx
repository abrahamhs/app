import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { subsApi, authApi } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Shield, Copy, LogOut, User, KeyRound, History, CheckCircle2, Clock, Wifi, Loader2, Eye, EyeOff } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { Toaster } from '../components/ui/toaster';

function CredentialField({ label, value, mono = false }) {
  const { toast } = useToast();
  const [show, setShow] = useState(false);
  const isPwd = label.toLowerCase().includes('contrase');
  const display = isPwd && !show ? '•'.repeat(value.length) : value;
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase tracking-wider">{label}</div>
      <div className="mt-1 flex items-center gap-2">
        <code className={`flex-1 px-3 py-2 rounded-lg bg-slate-100 text-slate-900 ${mono ? 'font-mono' : ''} text-sm`}>{display}</code>
        {isPwd && (
          <button onClick={() => setShow(!show)} className="h-9 w-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
            {show ? <EyeOff className="h-4 w-4 text-slate-600" /> : <Eye className="h-4 w-4 text-slate-600" />}
          </button>
        )}
        <button onClick={() => { navigator.clipboard.writeText(value); toast({ title: 'Copiado', description: `${label} copiado al portapapeles.` }); }} className="h-9 w-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
          <Copy className="h-4 w-4 text-slate-600" />
        </button>
      </div>
    </div>
  );
}

function SubCard({ sub, primary }) {
  const isActive = sub.status === 'active';
  return (
    <div className={`rounded-2xl border p-6 ${primary ? 'bg-slate-900 text-white border-amber-400 border-2 shadow-xl' : 'bg-white border-slate-200'}`}>
      <div className="flex items-start justify-between">
        <div>
          <div className={`text-xs font-semibold uppercase tracking-wider ${primary ? 'text-amber-400' : 'text-amber-600'}`}>{primary ? 'Suscripción Activa' : sub.plan_name}</div>
          {primary && <h3 className="mt-1 text-xl font-bold">{sub.plan_name}</h3>}
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
          {isActive ? 'Activa' : 'Expirada'}
        </span>
      </div>

      <div className="mt-5 grid sm:grid-cols-2 gap-4">
        <div className={`rounded-xl p-3 ${primary ? 'bg-white/5' : 'bg-slate-50'}`}>
          <div className={`text-[11px] uppercase tracking-wider ${primary ? 'text-slate-400' : 'text-slate-500'}`}>Días restantes</div>
          <div className="mt-1 text-2xl font-bold">{sub.days_left}</div>
        </div>
        <div className={`rounded-xl p-3 ${primary ? 'bg-white/5' : 'bg-slate-50'}`}>
          <div className={`text-[11px] uppercase tracking-wider ${primary ? 'text-slate-400' : 'text-slate-500'}`}>Datos usados</div>
          <div className="mt-1 text-2xl font-bold">{sub.data_used_mb} MB{sub.data_limit_mb ? ` / ${sub.data_limit_mb}` : ''}</div>
        </div>
      </div>

      <div className={`mt-5 space-y-3 ${primary ? '[&_code]:bg-white/10 [&_code]:text-white [&_button]:bg-white/10 [&_button:hover]:bg-white/20' : ''}`}>
        <CredentialField label="Usuario VPN" value={sub.vpn_username} mono />
        <CredentialField label="Contraseña VPN" value={sub.vpn_password} mono />
      </div>

      <div className={`mt-4 text-xs ${primary ? 'text-slate-400' : 'text-slate-500'}`}>
        Activa hasta {new Date(sub.expires_at).toLocaleString('es-VE', { dateStyle: 'long', timeStyle: 'short' })}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, logout, refresh } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [subs, setSubs] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState(user?.name || '');
  const [pwdForm, setPwdForm] = useState({ old: '', new: '' });

  useEffect(() => {
    if (!user) { navigate('/'); return; }
    setName(user.name);
    (async () => {
      try {
        const [list, act] = await Promise.all([subsApi.mine(), subsApi.active()]);
        setSubs(list);
        setActive(act);
      } finally { setLoading(false); }
    })();
  }, [user, navigate]);

  if (!user) return null;

  const saveProfile = async () => {
    try {
      await authApi.updateProfile({ name });
      await refresh();
      toast({ title: 'Perfil actualizado' });
    } catch (e) { toast({ title: 'Error', description: 'No se pudo actualizar', variant: 'destructive' }); }
  };

  const changePwd = async () => {
    try {
      await authApi.changePassword({ old_password: pwdForm.old, new_password: pwdForm.new });
      toast({ title: 'Contraseña actualizada' });
      setPwdForm({ old: '', new: '' });
    } catch (e) { toast({ title: 'Error', description: e?.response?.data?.detail || 'No se pudo cambiar', variant: 'destructive' }); }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#0a2540] to-[#1e40af] flex items-center justify-center">
              <Shield className="h-5 w-5 text-amber-400" strokeWidth={2.5} />
            </div>
            <div className="font-bold text-slate-900">Microlink<span className="text-amber-500">VPN</span></div>
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-sm text-slate-600">Hola, <span className="font-semibold text-slate-900">{user.name}</span></div>
            <Button variant="outline" size="sm" onClick={() => { logout(); navigate('/'); }}>
              <LogOut className="h-4 w-4 mr-1.5" /> Salir
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Mi Panel</h1>
          <p className="mt-1 text-slate-600">Gestiona tus credenciales VPN, suscripciones y perfil.</p>
        </div>

        <Tabs defaultValue="vpn" className="">
          <TabsList className="bg-white border border-slate-200 p-1 h-11">
            <TabsTrigger value="vpn" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white"><Wifi className="h-4 w-4 mr-1.5" /> VPN Activa</TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white"><History className="h-4 w-4 mr-1.5" /> Historial</TabsTrigger>
            <TabsTrigger value="profile" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white"><User className="h-4 w-4 mr-1.5" /> Perfil</TabsTrigger>
            <TabsTrigger value="security" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white"><KeyRound className="h-4 w-4 mr-1.5" /> Seguridad</TabsTrigger>
          </TabsList>

          <TabsContent value="vpn" className="mt-6">
            {loading ? (
              <div className="flex items-center gap-2 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" /> Cargando...</div>
            ) : active ? (
              <SubCard sub={active} primary />
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center">
                <Clock className="h-10 w-10 text-slate-400 mx-auto" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">Sin suscripción activa</h3>
                <p className="mt-1 text-sm text-slate-600">Adquiere un plan para obtener tus credenciales VPN.</p>
                <Button onClick={() => navigate('/#servicios')} className="mt-5 bg-slate-900 hover:bg-slate-800 text-white">Ver Planes</Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            {loading ? (
              <div className="flex items-center gap-2 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" /> Cargando...</div>
            ) : subs.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">No tienes compras todavía.</div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {subs.map((s) => <SubCard key={s.id} sub={s} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 max-w-lg">
              <h3 className="font-semibold text-slate-900">Información del perfil</h3>
              <div className="mt-5 space-y-4">
                <div>
                  <Label>Email</Label>
                  <Input value={user.email} disabled className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="name">Nombre</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" />
                </div>
                <div className="text-xs text-slate-500">Miembro desde {new Date(user.created_at).toLocaleDateString('es-VE')}</div>
                <Button onClick={saveProfile} className="bg-slate-900 hover:bg-slate-800 text-white"><CheckCircle2 className="h-4 w-4 mr-1.5" /> Guardar</Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="security" className="mt-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 max-w-lg">
              <h3 className="font-semibold text-slate-900">Cambiar contraseña</h3>
              <div className="mt-5 space-y-4">
                <div>
                  <Label>Contraseña actual</Label>
                  <Input type="password" value={pwdForm.old} onChange={(e) => setPwdForm({...pwdForm, old: e.target.value})} className="mt-1.5" />
                </div>
                <div>
                  <Label>Nueva contraseña</Label>
                  <Input type="password" value={pwdForm.new} onChange={(e) => setPwdForm({...pwdForm, new: e.target.value})} minLength={6} className="mt-1.5" />
                </div>
                <Button onClick={changePwd} disabled={!pwdForm.old || pwdForm.new.length < 6} className="bg-slate-900 hover:bg-slate-800 text-white">Actualizar</Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
      <Toaster />
    </div>
  );
}
