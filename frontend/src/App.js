import React, { useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import EvolutionShowcase from './components/EvolutionShowcase';
import Dashboard from './pages/Dashboard';
import ClienteDashboard from './pages/ClienteDashboard';
import AdminDashboard from './pages/AdminDashboard';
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
        <EvolutionShowcase />
        <Features />
        <Pricing />
        <Benefits />
        <OpenVPN />
        <Testimonials />
        <CTA />
      </main>
      <Footer />
      <Toaster />
      <AuthDialog />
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
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
