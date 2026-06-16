import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/use-toast';
import { Shield, Loader2 } from 'lucide-react';

export default function AuthDialog() {
  const { authOpen, authMode, closeAuth, setAuthMode, login, register } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const isLogin = authMode === 'login';

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
        toast({ title: '¡Bienvenido de vuelta!', description: 'Has iniciado sesión correctamente.' });
      } else {
        await register(form.name, form.email, form.password);
        toast({ title: '¡Cuenta creada!', description: 'Bienvenido a MicrolinkVPN.' });
      }
      closeAuth();
      setForm({ name: '', email: '', password: '' });
    } catch (err) {
      toast({ title: 'Error', description: err?.response?.data?.detail || 'Algo salió mal', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={authOpen} onOpenChange={(o) => !o && closeAuth()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 flex items-center justify-center mb-2">
            <Shield className="h-6 w-6 text-amber-400" />
          </div>
          <DialogTitle className="text-center text-2xl">{isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}</DialogTitle>
          <DialogDescription className="text-center">
            {isLogin ? 'Accede a tu panel y credenciales VPN.' : 'Crea tu cuenta y obtén tu IP venezolana.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 mt-2">
          {!isLogin && (
            <div className="space-y-1.5">
              <Label htmlFor="name">Nombre</Label>
              <Input id="name" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="Tu nombre" />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="tucorreo@ejemplo.com" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Contraseña</Label>
            <Input id="password" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} placeholder="Mínimo 6 caracteres" />
          </div>
          <Button type="submit" disabled={submitting} className="w-full h-11 bg-slate-900 hover:bg-slate-800 text-white font-semibold">
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
          </Button>
          <p className="text-center text-sm text-slate-600">
            {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
            <button type="button" onClick={() => setAuthMode(isLogin ? 'register' : 'login')} className="text-amber-600 hover:text-amber-700 font-semibold">
              {isLogin ? 'Regístrate' : 'Inicia sesión'}
            </button>
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
