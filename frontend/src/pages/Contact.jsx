import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Send, RefreshCw, Loader2, CheckCircle2, AlertCircle, Mail, MessageSquare, HelpCircle } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import Footer from '../components/Footer';
import { Toaster } from '../components/ui/toaster';
import { useToast } from '../hooks/use-toast';
import { contactApi } from '../lib/api';

export default function Contact() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [captcha, setCaptcha] = useState({ token: '', question: '', answer: '' });
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    document.title = 'Contacto — MicrolinkVPN';
    loadCaptcha();
    startTimeRef.current = Date.now();
  }, []);

  const loadCaptcha = async () => {
    try {
      const c = await contactApi.getCaptcha();
      setCaptcha({ token: c.token, question: c.question, answer: '' });
    } catch (e) {
      setError('No se pudo cargar el captcha. Recarga la página.');
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const elapsed = Date.now() - startTimeRef.current;
      const res = await contactApi.submit({
        name: form.name,
        email: form.email,
        subject: form.subject,
        message: form.message,
        captcha_token: captcha.token,
        captcha_answer: parseInt(captcha.answer, 10) || 0,
        elapsed_ms: elapsed,
        website, // honeypot
      });
      setSuccess(true);
      toast({
        title: '¡Mensaje enviado!',
        description: res?.mock ? 'Recibido (SMTP en modo mock — admin recibirá en panel).' : 'Te responderemos pronto a tu correo.',
      });
      setForm({ name: '', email: '', subject: '', message: '' });
      setWebsite('');
      loadCaptcha();
    } catch (err) {
      const detail = err?.response?.data?.detail || 'Error al enviar el mensaje';
      setError(detail);
      loadCaptcha();
      toast({ title: 'Error', description: detail, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#0a2540] to-[#1e40af] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Shield className="h-5 w-5 text-amber-400" strokeWidth={2.5} />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-slate-900 text-[15px]">Microlink<span className="text-amber-500">VPN</span></div>
              <div className="text-[10px] text-slate-500 -mt-0.5 tracking-wider">CONTACTO</div>
            </div>
          </Link>
          <Link to="/" className="text-sm font-medium text-slate-700 hover:text-slate-900">← Volver al inicio</Link>
        </div>
      </header>

      <section className="py-16 lg:py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-5 gap-10">
          {/* Info side */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-200 text-xs font-semibold text-amber-800 mb-4">
                <MessageSquare className="h-3.5 w-3.5" /> Contáctanos
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
                Estamos para <span className="text-amber-500">ayudarte</span>
              </h1>
              <p className="mt-4 text-lg text-slate-600 leading-relaxed">
                Soporte técnico, ventas o cualquier duda. Te respondemos en menos de 24 horas, los 365 días del año.
              </p>
            </div>

            <div className="space-y-3">
              <InfoCard icon={Send} title="Respuesta rápida" text="Tu mensaje llega directamente a nuestro equipo de soporte." />
              <InfoCard icon={Shield} title="Privacidad garantizada" text="No mostramos correos en la web ni los compartimos con terceros." />
              <InfoCard icon={HelpCircle} title="Soporte 365 días" text="Estamos disponibles incluso fines de semana y festivos." />
            </div>

            <div className="rounded-2xl bg-slate-900 text-white p-5">
              <div className="text-xs uppercase tracking-wider text-amber-400 font-semibold">¿Tienes un PIN activo?</div>
              <p className="mt-2 text-sm text-slate-300">Para soporte rápido, ingresa a tu panel cliente con tu PIN MCR-XXXXXX y revisa tu estado en tiempo real.</p>
              <Link to="/cliente/dashboard" className="mt-3 inline-flex items-center text-sm font-semibold text-amber-400 hover:text-amber-300">
                Ir al panel cliente →
              </Link>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            {success ? (
              <div className="rounded-3xl bg-emerald-50 border border-emerald-200 p-10 text-center">
                <div className="inline-flex h-14 w-14 rounded-2xl bg-emerald-500 items-center justify-center mb-4">
                  <CheckCircle2 className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-emerald-900">¡Mensaje enviado!</h3>
                <p className="mt-2 text-emerald-800">Gracias por contactarnos. Te responderemos a tu correo en menos de 24 horas.</p>
                <Button onClick={() => setSuccess(false)} className="mt-6 bg-slate-900 hover:bg-slate-800 text-white">Enviar otro mensaje</Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="rounded-3xl bg-white border border-slate-200 shadow-lg p-6 lg:p-8 space-y-5">
                {/* Honeypot - ocult al usuario, visible a bots */}
                <div className="absolute -left-[9999px]" aria-hidden="true">
                  <label>Sitio web (no llenar)</label>
                  <input
                    type="text"
                    name="website"
                    tabIndex="-1"
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name" className="text-sm font-semibold">Nombre completo *</Label>
                    <Input id="name" required minLength={2} maxLength={80} value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="Ej. Carlos Pérez" className="mt-1.5 h-11" />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-sm font-semibold">Tu email *</Label>
                    <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="tucorreo@ejemplo.com" className="mt-1.5 h-11" />
                  </div>
                </div>

                <div>
                  <Label htmlFor="subject" className="text-sm font-semibold">Asunto *</Label>
                  <Input id="subject" required minLength={3} maxLength={120} value={form.subject} onChange={(e) => setForm({...form, subject: e.target.value})} placeholder="Ej. Problema conectando desde España" className="mt-1.5 h-11" />
                </div>

                <div>
                  <Label htmlFor="message" className="text-sm font-semibold">Mensaje *</Label>
                  <Textarea id="message" required minLength={10} maxLength={3000} rows={6} value={form.message} onChange={(e) => setForm({...form, message: e.target.value})} placeholder="Cuéntanos en qué te ayudamos. Incluye detalles como tu sistema operativo o el PIN si tienes uno..." className="mt-1.5 resize-y" />
                  <div className="mt-1 text-xs text-slate-500 text-right">{form.message.length}/3000</div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Label htmlFor="captcha" className="text-sm font-semibold flex items-center gap-1.5">
                      <Shield className="h-4 w-4 text-amber-600" /> Verificación anti-spam *
                    </Label>
                    <button type="button" onClick={loadCaptcha} className="text-xs text-amber-600 hover:text-amber-700 font-semibold flex items-center gap-1">
                      <RefreshCw className="h-3 w-3" /> Cambiar
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold font-mono text-lg tracking-wider select-none">
                      {captcha.question || 'Cargando…'}
                    </div>
                    <Input
                      id="captcha"
                      type="number"
                      required
                      value={captcha.answer}
                      onChange={(e) => setCaptcha({...captcha, answer: e.target.value})}
                      placeholder="Respuesta"
                      className="max-w-[140px] h-11 text-center font-mono font-bold"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <Button type="submit" disabled={submitting || !captcha.token} className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-base">
                  {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Enviando…</> : <><Send className="h-4 w-4 mr-2" /> Enviar mensaje</>}
                </Button>

                <p className="text-xs text-slate-500 text-center leading-relaxed">
                  Al enviar este formulario aceptas que procesemos tu información para responderte. No compartimos tus datos con terceros.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />
      <Toaster />
    </div>
  );
}

function InfoCard({ icon: Icon, title, text }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-slate-200">
      <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
        <Icon className="h-5 w-5 text-amber-600" />
      </div>
      <div>
        <div className="font-semibold text-slate-900">{title}</div>
        <div className="text-sm text-slate-600 mt-0.5">{text}</div>
      </div>
    </div>
  );
}
