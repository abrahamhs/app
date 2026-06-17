import React, { useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import UseCases from './components/UseCases';
import Features from './components/Features';
import Pricing from './components/Pricing';
import Benefits from './components/Benefits';
import Testimonials from './components/Testimonials';
import OpenVPN from './components/OpenVPN';
import CTA from './components/CTA';
import Footer from './components/Footer';
import AuthDialog from './components/AuthDialog';
import InteractiveMap from './components/InteractiveMap';
import PlanCalculator from './components/PlanCalculator';
import LiveActivity from './components/LiveActivity';
import FAQ from './components/FAQ';
import FAQJsonLd from './components/FAQJsonLd';
import Dashboard from './pages/Dashboard';
import ClienteDashboard from './pages/ClienteDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Contact from './pages/Contact';
import { Toaster } from './components/ui/toaster';
import { AuthProvider } from './context/AuthContext';

function Home() {
  useEffect(() => {
    document.title = 'MicrolinkVPN — VPN con IP Real de Venezuela';
  }, []);
  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased">
      <Navbar />
      <main>
        <Hero />
        <UseCases />
        <InteractiveMap />
        <Features />
        <PlanCalculator />
        <Pricing />
        <Benefits />
        <OpenVPN />
        <Testimonials />
        <FAQ />
        <CTA />
      </main>
      <Footer />
      <Toaster />
      <AuthDialog />
      <LiveActivity />
      <FAQJsonLd />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/cliente/dashboard" element={<ClienteDashboard />} />
          <Route path="/admin/admin-core" element={<AdminDashboard />} />
          <Route path="/contacto" element={<Contact />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
