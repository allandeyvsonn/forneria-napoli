import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TRANSITIONS } from './lib/motion';
import { Loader } from './components/Loader/Loader';
import { Navbar } from './components/Navbar/Navbar';
import { Hero } from './components/Hero/Hero';
import { Differentials } from './components/Differentials/Differentials';
import { Menu } from './components/Menu/Menu';
import { About } from './components/About/About';
import { HowItWorks } from './components/HowItWorks/HowItWorks';
import { Testimonials } from './components/Testimonials/Testimonials';
import { Gallery } from './components/Gallery/Gallery';
import { PromoBanner } from './components/PromoBanner/PromoBanner';
import { FinalCTA } from './components/FinalCTA/FinalCTA';
import { Footer } from './components/Footer/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp/FloatingWhatsApp';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate page load
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="app">
      <AnimatePresence mode="wait">
        {isLoading ? (
          <Loader />
        ) : (
          <motion.main
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITIONS.page}
          >
            <Navbar />
            <Hero />
            <Differentials />
            <Menu />
            <About />
            <HowItWorks />
            <Testimonials />
            <Gallery />
            <PromoBanner />
            <FinalCTA />
            <Footer />
            <FloatingWhatsApp />
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
