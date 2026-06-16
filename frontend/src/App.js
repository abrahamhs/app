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
import { Toaster } from './components/ui/toaster';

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
        <Features />
        <Pricing />
        <Benefits />
        <OpenVPN />
        <Testimonials />
        <CTA />
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
