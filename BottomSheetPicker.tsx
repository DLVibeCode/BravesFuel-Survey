import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  options: string[];
  selectedValue: string;
  onSelect: (val: string) => void;
  title: string;
}

export default function BottomSheetPicker({ isOpen, onClose, options, selectedValue, onSelect, title }: Props) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-0 left-0 right-0 z-[70] smoked-glass border-t border-white/10 rounded-t-3xl max-h-[85dvh] flex flex-col shadow-[0_-20px_50px_rgba(0,0,0,0.5)]"
          >
            <div className="flex justify-between items-center p-6 border-b border-white/10 shrink-0">
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">{title}</h3>
              <button onClick={onClose} className="p-2 bg-white/5 rounded-full text-stone-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="overflow-y-auto p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] space-y-2 custom-scrollbar">
              {options.map(opt => (
                <button
                  key={opt}
                  onClick={() => { onSelect(opt); onClose(); }}
                  className={`w-full flex justify-between items-center p-5 rounded-xl text-left transition-all tactile-tile ${selectedValue === opt ? 'selected' : ''}`}
                >
                  <span className={`font-display text-lg uppercase tracking-wider ${selectedValue === opt ? 'kinetic-gold-text' : 'text-white'}`}>{opt}</span>
                  {selectedValue === opt && <Check size={20} className="text-[#D4AF37]" />}
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
