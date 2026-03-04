import React from 'react';

interface Props {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  label: string;
  colorHex: string;
}

export default function TactileSlider({ value, min, max, step, onChange, label, colorHex }: Props) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="relative pt-6 pb-12 touch-pan-y" onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex justify-between items-end mb-6">
        <label className="text-lg font-display font-bold text-white uppercase tracking-wide">{label}</label>
      </div>
      
      <div className="relative w-full h-16 flex items-center">
        {/* Track Background (Mixer Slot) */}
        <div className="absolute left-0 right-0 h-3 bg-[#050505] rounded-full overflow-hidden shadow-[inset_0_4px_8px_rgba(0,0,0,0.8),inset_0_-1px_1px_rgba(255,255,255,0.05)] border border-black/50">
           {/* Active Track Glow */}
           <div 
             className="h-full transition-all duration-75 opacity-80" 
             style={{ width: `${percentage}%`, backgroundColor: colorHex, boxShadow: `0 0 20px ${colorHex}` }}
           />
        </div>
        
        {/* Native Range Input (Invisible but functional) */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
        />

        {/* Custom Thumb (Mixer Fader) & Floating Label */}
        <div 
          className="absolute top-1/2 -translate-y-1/2 -ml-4 w-8 h-16 bg-gradient-to-b from-stone-300 via-stone-400 to-stone-500 rounded-sm shadow-[0_10px_20px_rgba(0,0,0,0.8),inset_0_2px_2px_rgba(255,255,255,0.8),inset_0_-2px_2px_rgba(0,0,0,0.4)] z-10 flex flex-col items-center justify-center pointer-events-none transition-transform duration-75 border border-stone-600"
          style={{ left: `${percentage}%` }}
        >
          {/* Fader Grip Lines */}
          <div className="w-full h-0.5 bg-stone-600 mb-1 shadow-[0_1px_0_rgba(255,255,255,0.4)]" />
          <div className="w-full h-0.5 bg-stone-600 mb-1 shadow-[0_1px_0_rgba(255,255,255,0.4)]" />
          <div className="w-full h-0.5 bg-stone-600 shadow-[0_1px_0_rgba(255,255,255,0.4)]" />

          <div 
            className="absolute -bottom-16 px-4 py-2 bg-[#0A0A0C] border border-white/10 rounded-none text-2xl font-display font-black shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
            style={{ color: colorHex }}
          >
            ${value.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}
