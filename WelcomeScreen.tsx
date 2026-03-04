import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
}

export default function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <motion.div 
      key="welcome"
      initial={{ y: 0 }}
      exit={{ y: '-100vh', opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0A0A0C] bg-noise"
    >
      {/* Background Zoom */}
      <motion.div 
        initial={{ scale: 1 }}
        animate={{ scale: 1.15 }}
        transition={{ duration: 15, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-20 mix-blend-luminosity"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop")' }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/80 to-transparent" />

      {/* Massive Watermark Logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.08, scale: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 pointer-events-none w-[225vw] md:w-[120vw] flex justify-center items-center"
      >
        <img 
          src="/logo.png" 
          alt="BravesFuel Watermark" 
          className="w-full h-auto object-contain filter drop-shadow-[0_0_100px_rgba(212,175,55,0.8)]" 
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            const fallback = document.getElementById('welcome-logo-fallback');
            if (fallback) fallback.classList.remove('hidden');
          }}
        />
        <div id="welcome-logo-fallback" className="hidden w-64 h-64 bg-black/60 border border-[#D4AF37]/30 backdrop-blur-xl rounded-full flex items-center justify-center mx-auto">
          <svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-[#D4AF37]"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
        </div>
      </motion.div>

      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center max-w-5xl mx-auto w-full mt-0 md:-mt-20">

        {/* Headline */}
        <motion.h1 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-6xl md:text-8xl lg:text-9xl font-display text-[#FFFFFF] uppercase tracking-tight mb-6 drop-shadow-2xl leading-[0.85]"
        >
          BUILT TO FUEL <br/><span className="kinetic-gold-text">EXCELLENCE.</span>
        </motion.h1>

        {/* Sub-text */}
        <motion.p 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-lg md:text-2xl lg:text-3xl text-stone-400 max-w-4xl leading-tight font-sans mb-12 font-medium"
        >
          The standard for OU campus nutrition is about to change. We are bringing elite, 30g-60g+ macro-transparent recovery to the Ottawa campus. <strong className="text-[#FFFFFF]">Your data is the key to making this a reality.</strong>
        </motion.p>

        {/* CTA Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          onClick={onStart}
          className="group relative px-6 py-4 md:px-8 md:py-5 kinetic-gold text-[#0A0A0C] font-display text-lg md:text-xl rounded-none overflow-hidden transition-transform hover:scale-105 active:scale-95 flex items-center space-x-4 uppercase tracking-widest mx-auto shadow-[0_0_40px_rgba(212,175,55,0.4)]"
        >
          <span className="relative z-10 font-bold">CLAIM YOUR SPOT ON THE ROSTER</span>
          <ArrowRight size={24} className="relative z-10 group-hover:translate-x-2 transition-transform" />
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
        </motion.button>
      </div>
    </motion.div>
  );
}
