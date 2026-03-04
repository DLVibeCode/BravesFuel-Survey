import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSurvey } from '../context/SurveyContext';
import { Zap, ArrowRight, Loader2, Check, ShieldCheck } from 'lucide-react';
import WelcomeScreen from './WelcomeScreen';
import BottomSheetPicker from './BottomSheetPicker';
import TactileSlider from './TactileSlider';

const STEPS = [
  { id: 'stats-1', phase: '01', title: 'STATS' },
  { id: 'stats-2', phase: '01', title: 'STATS' },
  { id: 'stats-3', phase: '01', title: 'STATS' },
  { id: 'friction-1', phase: '02', title: 'THE FRICTION' },
  { id: 'friction-2', phase: '02', title: 'THE FRICTION' },
  { id: 'friction-3', phase: '02', title: 'THE FRICTION' },
  { id: 'friction-4', phase: '02', title: 'THE FRICTION' },
  { id: 'reveal', phase: '', title: 'THE REVEAL' },
  { id: 'loadout-1', phase: '03', title: 'THE LOADOUT' },
  { id: 'loadout-2', phase: '03', title: 'THE LOADOUT' },
  { id: 'economics-1', phase: '04', title: 'ECONOMICS' },
  { id: 'economics-2', phase: '04', title: 'ECONOMICS' },
  { id: 'economics-3', phase: '04', title: 'ECONOMICS' },
  { id: 'economics-4', phase: '04', title: 'ECONOMICS' },
  { id: 'verdict-1', phase: '05', title: 'THE VERDICT' },
  { id: 'verdict-2', phase: '05', title: 'THE VERDICT' },
  { id: 'finale', phase: '', title: 'ATHLETE PROFILE' }
];

const springTransition = { type: "spring", stiffness: 400, damping: 30 };

const cardVariants = {
  initial: { opacity: 0, x: 50, scale: 0.95 },
  animate: { opacity: 1, x: 0, scale: 1, transition: springTransition },
  exit: { opacity: 0, x: -50, scale: 0.95, transition: { duration: 0.2 } }
};

export default function SurveyEngine() {
  const { surveyData, updateSurveyData, submitSurvey } = useSurvey();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  
  const [localSport, setLocalSport] = useState('');
  const [localYear, setLocalYear] = useState('');
  const [localGender, setLocalGender] = useState('');
  const [multiSelect, setMultiSelect] = useState<string[]>([]);
  const [prices, setPrices] = useState({ steal: 5, fair: 8, expensive: 10, hardPass: 12 });
  const [textInput, setTextInput] = useState('');
  const [leadInput, setLeadInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCheckmark, setShowCheckmark] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [activePicker, setActivePicker] = useState<'sport' | 'year' | 'gender' | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentStep = STEPS[currentStepIndex];

  const advance = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
      setSelectedOption(null);
      setMultiSelect([]);
      setTextInput('');
    }
  };

  const goBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
      setSelectedOption(null);
      setMultiSelect([]);
      setTextInput('');
    }
  };

  const handleDragEnd = (e: any, { offset, velocity }: any) => {
    const swipeThreshold = 50;
    if (offset.x < -swipeThreshold) {
      advance();
    } else if (offset.x > swipeThreshold) {
      goBack();
    }
  };

  const handleAutoAdvance = (section: any, key: string, value: any) => {
    setSelectedOption(value);
    updateSurveyData(section, { [key]: value });
    setTimeout(advance, 300);
  };

  const toggleMultiSelect = (item: string, max: number = 3) => {
    setMultiSelect(prev => {
      if (prev.includes(item)) return prev.filter(i => i !== item);
      if (prev.length < max) return [...prev, item];
      return prev;
    });
  };

  const renderStepContent = () => {
    switch (currentStep.id) {
      case 'stats-1':
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Who are we <span className="kinetic-gold-text">fueling?</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">Select your primary sport and academic year.</p>
            </div>
            <div className="space-y-4">
              <button
                onClick={() => setActivePicker('gender')}
                className="w-full p-6 tactile-tile rounded-xl text-xl font-display uppercase tracking-wide text-left flex justify-between items-center"
              >
                <span className={localGender ? 'text-white' : 'text-stone-500'}>
                  {localGender || 'Select Gender'}
                </span>
                <span className="text-[#D4AF37]">▼</span>
              </button>

              <button
                onClick={() => setActivePicker('sport')}
                className="w-full p-6 tactile-tile rounded-xl text-xl font-display uppercase tracking-wide text-left flex justify-between items-center"
              >
                <span className={localSport ? 'text-white' : 'text-stone-500'}>
                  {localSport || 'Select Sport'}
                </span>
                <span className="text-[#D4AF37]">▼</span>
              </button>

              <button
                onClick={() => setActivePicker('year')}
                className="w-full p-6 tactile-tile rounded-xl text-xl font-display uppercase tracking-wide text-left flex justify-between items-center"
              >
                <span className={localYear ? 'text-white' : 'text-stone-500'}>
                  {localYear || 'Select Year'}
                </span>
                <span className="text-[#D4AF37]">▼</span>
              </button>

              <button
                disabled={!localSport || !localYear || !localGender}
                onClick={() => {
                  updateSurveyData('stats', { sport: localSport, year: localYear, gender: localGender });
                  advance();
                }}
                className="w-full py-6 mt-4 kinetic-gold text-black font-display font-bold text-xl uppercase tracking-widest rounded-xl transition-transform active:scale-95 disabled:opacity-50 disabled:grayscale disabled:active:scale-100 shadow-[0_0_30px_rgba(212,175,55,0.3)]"
              >
                Confirm Profile
              </button>
            </div>

            <BottomSheetPicker
              isOpen={activePicker === 'gender'}
              onClose={() => setActivePicker(null)}
              title="Select Gender"
              options={['Men', 'Women', 'Non-Binary', 'Prefer not to say']}
              selectedValue={localGender}
              onSelect={setLocalGender}
            />
            <BottomSheetPicker
              isOpen={activePicker === 'sport'}
              onClose={() => setActivePicker(null)}
              title="Select Sport"
              options={[
                'Baseball', 'Basketball', 'Beach Volleyball', 'Bowling', 'Cheer', 
                'Cross Country', 'Dance', 'Esports', 'Flag Football', 'Football', 
                'Golf', 'Lacrosse', 'Soccer', 'Softball', 'Tennis', 
                'Track & Field', 'Volleyball', 'Wrestling'
              ]}
              selectedValue={localSport}
              onSelect={setLocalSport}
            />
            <BottomSheetPicker
              isOpen={activePicker === 'year'}
              onClose={() => setActivePicker(null)}
              title="Academic Year"
              options={['Freshman', 'Sophomore', 'Junior', 'Senior', 'Grad']}
              selectedValue={localYear}
              onSelect={setLocalYear}
            />
          </div>
        );

      case 'stats-2':
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Days in the <span className="kinetic-gold-text">trenches?</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">(Lifts + Practices per week)</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, '8+'].map((days) => {
                const isSelected = selectedOption === String(days);
                return (
                  <button
                    key={days}
                    onClick={() => handleAutoAdvance('stats', 'daysTraining', days)}
                    className={`p-6 text-center rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <span className={`text-5xl font-display ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{days}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'stats-3':
        const diets = ['None', 'Dairy-Free', 'Vegan', 'Gluten-Free', 'Nut Allergy'];
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Dietary <span className="kinetic-gold-text">Restrictions?</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">Select all that apply.</p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {diets.map((diet) => {
                const isSelected = multiSelect.includes(diet);
                return (
                  <button
                    key={diet}
                    onClick={() => {
                      if (diet === 'None') {
                        setMultiSelect(['None']);
                      } else {
                        setMultiSelect(prev => {
                          const filtered = prev.filter(i => i !== 'None');
                          if (filtered.includes(diet)) return filtered.filter(i => i !== diet);
                          return [...filtered, diet];
                        });
                      }
                    }}
                    className={`w-full p-6 text-left rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <span className={`text-3xl font-display uppercase tracking-wide ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{diet}</span>
                  </button>
                );
              })}
            </div>
            <button
              disabled={multiSelect.length === 0}
              onClick={() => {
                updateSurveyData('stats', { dietaryRestrictions: multiSelect });
                advance();
              }}
              className="w-full py-6 mt-4 kinetic-gold text-black font-display font-bold text-xl uppercase tracking-widest rounded-xl transition-transform active:scale-95 disabled:opacity-50 disabled:grayscale disabled:active:scale-100 shadow-[0_0_30px_rgba(212,175,55,0.3)]"
            >
              Confirm Diet
            </button>
          </div>
        );

      case 'friction-1':
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Be brutally <span className="kinetic-gold-text">honest.</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">When you finish a heavy session and the campus food isn't cutting it, what is your backup plan?</p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {['Gas station garbage', 'Overpriced off-campus food', 'Starve until dining hall opens', 'Settle for fast food'].map((plan) => {
                const isSelected = selectedOption === plan;
                return (
                  <button
                    key={plan}
                    onClick={() => handleAutoAdvance('friction', 'backupPlan', plan)}
                    className={`w-full p-6 text-left rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <span className={`text-2xl font-display uppercase tracking-wide ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{plan}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'friction-2':
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                The <span className="kinetic-gold-text">Desperation</span> Time.
              </h2>
              <p className="text-stone-400 text-lg font-sans">When are you most desperate for a clean 30g+ protein shake?</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { time: '7am-11am', label: 'Morning Grind' },
                { time: '11am-3pm', label: 'Midday Refuel' },
                { time: '3pm-6pm', label: 'Afternoon Lift' },
                { time: '6pm-9pm', label: 'Night Shift' },
                { time: 'All Day', label: 'Whenever I need it' }
              ].map((slot) => {
                const isSelected = selectedOption === slot.time;
                return (
                  <button
                    key={slot.time}
                    onClick={() => handleAutoAdvance('friction', 'desperationTime', slot.time)}
                    className={`p-6 text-left rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <div className={`text-3xl font-display uppercase ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{slot.time}</div>
                    <div className="text-sm font-sans text-stone-500 mt-1 uppercase tracking-widest">{slot.label}</div>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'friction-3':
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Critical <span className="kinetic-gold-text">Window.</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">What is your primary use case for this shake?</p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {['Pre-workout Energy', 'Post-workout Recovery', 'Meal Replacement', 'Late Night Fuel'].map((window) => {
                const isSelected = selectedOption === window;
                return (
                  <button
                    key={window}
                    onClick={() => handleAutoAdvance('friction', 'criticalWindow', window)}
                    className={`w-full p-6 text-left rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <span className={`text-2xl font-display uppercase tracking-wide ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{window}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'friction-4':
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                The <span className="kinetic-gold-text">Starbucks</span> Factor.
              </h2>
              <p className="text-stone-400 text-lg font-sans">BravesFuel is taking over the campus Starbucks. How often are you currently in there?</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['Every Day', 'A few times a week', 'Rarely', 'Never (Until now)'].map((freq) => {
                const isSelected = selectedOption === freq;
                return (
                  <button
                    key={freq}
                    onClick={() => handleAutoAdvance('friction', 'starbucksFrequency', freq)}
                    className={`p-6 text-center rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <span className={`text-2xl font-display uppercase tracking-wide ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{freq}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'reveal':
        return (
          <div className="flex flex-col h-full justify-center items-center text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0.5, opacity: 0, y: 30 }}
              animate={{ 
                scale: 1, 
                opacity: 1, 
                y: 0,
                filter: ["drop-shadow(0 0 20px rgba(212,175,55,0.2))", "drop-shadow(0 0 80px rgba(212,175,55,0.9))", "drop-shadow(0 0 20px rgba(212,175,55,0.2))"]
              }}
              transition={{ 
                duration: 0.8, ease: "easeOut", delay: 0.1,
                filter: { duration: 2.5, repeat: Infinity, ease: "easeInOut" }
              }}
              className="mb-6 flex justify-center w-full"
            >
              <img 
                src="/logo.png" 
                alt="BravesFuel Logo" 
                className="w-[30rem] md:w-[50rem] object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fallback = document.getElementById('logo-fallback');
                  if (fallback) fallback.classList.remove('hidden');
                }}
              />
              <div id="logo-fallback" className="hidden w-48 h-48 bg-black/60 border border-[#D4AF37]/30 backdrop-blur-xl rounded-full flex items-center justify-center">
                <Zap size={96} className="text-[#D4AF37]" />
              </div>
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
              className="text-6xl md:text-9xl font-display text-white mb-2 uppercase tracking-tighter drop-shadow-2xl leading-none"
            >
              ENTER <br/><span className="kinetic-gold-text">BRAVESFUEL</span>
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
              className="text-lg md:text-3xl text-stone-400 max-w-3xl leading-tight font-sans mt-4"
            >
              Engineered specifically for your recovery. Exact macros. Premium isolate. Made to order. <span className="text-white font-bold">No more settling.</span>
            </motion.p>
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, duration: 0.8, ease: "easeOut" }}
              onClick={advance}
              className="mt-8 px-12 py-6 kinetic-gold text-black font-display font-bold text-2xl rounded-none transition-transform active:scale-95 flex items-center space-x-4 uppercase tracking-widest shadow-[0_0_40px_rgba(212,175,55,0.4)]"
            >
              <span>Continue</span>
              <ArrowRight size={32} />
            </motion.button>
          </div>
        );

      case 'loadout-1':
        const flavors = ['Vanilla Bean', 'Rich Chocolate', 'Peanut Butter', 'Strawberry', 'Iced Coffee', 'Cookies & Cream', 'Salted Caramel'];
        return (
          <div className="space-y-8 w-full max-w-3xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Draft your <span className="kinetic-gold-text">Core Flavors.</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">Select up to 3 options ({multiSelect.length}/3 selected)</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {flavors.map((flavor) => {
                const isSelected = multiSelect.includes(flavor);
                return (
                  <button
                    key={flavor}
                    onClick={() => toggleMultiSelect(flavor, 3)}
                    className={`px-6 py-4 rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <span className={`text-2xl font-display uppercase tracking-wide ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{flavor}</span>
                  </button>
                );
              })}
            </div>
            <button
              disabled={multiSelect.length === 0}
              onClick={() => {
                updateSurveyData('loadout', { coreFlavors: multiSelect });
                advance();
              }}
              className="w-full py-6 mt-4 kinetic-gold text-black font-display font-bold text-xl uppercase tracking-widest rounded-xl transition-transform active:scale-95 disabled:opacity-50 disabled:grayscale disabled:active:scale-100 shadow-[0_0_30px_rgba(212,175,55,0.3)]"
            >
              Confirm Flavors
            </button>
          </div>
        );

      case 'loadout-2':
        const addons = ['Creatine', 'Collagen', 'Electrolytes', 'BCAAs', 'L-Glutamine', 'Fiber', 'Peanut Butter', 'Espresso shot', 'Protein scoop'];
        return (
          <div className="space-y-8 w-full max-w-3xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Performance <span className="kinetic-gold-text">Upgrades.</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">Pick your Top 3 essential add-ons. ({multiSelect.length}/3 selected)</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {addons.map((addon) => {
                const isSelected = multiSelect.includes(addon);
                return (
                  <button
                    key={addon}
                    onClick={() => toggleMultiSelect(addon, 3)}
                    className={`px-6 py-4 rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <span className={`text-2xl font-display uppercase tracking-wide ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{addon}</span>
                  </button>
                );
              })}
            </div>
            <button
              disabled={multiSelect.length === 0}
              onClick={() => {
                updateSurveyData('loadout', { performanceUpgrades: multiSelect });
                advance();
              }}
              className="w-full py-6 mt-4 kinetic-gold text-black font-display font-bold text-xl uppercase tracking-widest rounded-xl transition-transform active:scale-95 disabled:opacity-50 disabled:grayscale disabled:active:scale-100 shadow-[0_0_30px_rgba(212,175,55,0.3)]"
            >
              Confirm Loadout
            </button>
          </div>
        );

      case 'economics-1':
        const sizes = [
          { size: '16oz Lean', desc: '30+ grams protein' },
          { size: '24oz Standard', desc: '35+ grams protein' },
          { size: '32oz Performance', desc: '40+ grams protein' },
          { size: '44oz Mass Gainer', desc: '50+ grams protein' }
        ];
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Select your <span className="kinetic-gold-text">Weapon.</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">What size fits your post-workout needs?</p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {sizes.map((s) => {
                const isSelected = selectedOption === s.size;
                return (
                  <button
                    key={s.size}
                    onClick={() => handleAutoAdvance('economics', 'size', s.size)}
                    className={`w-full p-6 text-left rounded-xl tactile-tile flex justify-between items-center ${isSelected ? 'selected' : ''}`}
                  >
                    <div>
                      <div className={`text-3xl font-display uppercase tracking-wide ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{s.size}</div>
                      <div className="text-sm font-sans text-stone-500 mt-1 uppercase tracking-widest">{s.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'economics-2':
        return (
          <div className="space-y-8 w-full max-w-3xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Value the <span className="kinetic-gold-text">Fuel.</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">Premium 30g+ protein shakes off-campus cost $10-$14. Tell us what you think is a steal, fair, pushing it, or a hard pass for an elite on-campus shake.</p>
            </div>
            <div className="space-y-16 py-8">
              <TactileSlider value={prices.steal} min={5} max={15} step={0.5} onChange={(v) => setPrices(p => ({...p, steal: v}))} label="Absolute Steal" colorHex="#34d399" />
              <TactileSlider value={prices.fair} min={5} max={15} step={0.5} onChange={(v) => setPrices(p => ({...p, fair: v}))} label="Fair Investment" colorHex="#60a5fa" />
              <TactileSlider value={prices.expensive} min={5} max={15} step={0.5} onChange={(v) => setPrices(p => ({...p, expensive: v}))} label="Pushing It" colorHex="#fb923c" />
              <TactileSlider value={prices.hardPass} min={5} max={15} step={0.5} onChange={(v) => setPrices(p => ({...p, hardPass: v}))} label="Hard Pass" colorHex="#ef4444" />
            </div>
            <button
              onClick={() => {
                updateSurveyData('economics', { 
                  vanWestendorp: {
                    tooCheap: prices.steal,
                    bargain: prices.fair,
                    gettingExpensive: prices.expensive,
                    tooExpensive: prices.hardPass
                  }
                });
                advance();
              }}
              className="w-full py-6 mt-4 kinetic-gold text-black font-display font-bold text-xl uppercase tracking-widest rounded-xl transition-transform active:scale-95 shadow-[0_0_30px_rgba(212,175,55,0.3)]"
            >
              Confirm Pricing
            </button>
          </div>
        );

      case 'economics-3':
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                The <span className="kinetic-gold-text">Game Changer.</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">If BravesFuel let you swipe your Dining Dollars, how many times a week are you getting a shake?</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['1-2x', '3-4x', '5+ times'].map((freq) => {
                const isSelected = selectedOption === freq;
                return (
                  <button
                    key={freq}
                    onClick={() => handleAutoAdvance('economics', 'diningDollarFrequency', freq)}
                    className={`p-8 text-center rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <span className={`text-4xl font-display uppercase tracking-wide ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{freq}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'economics-4':
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Off-Campus <span className="kinetic-gold-text">Fuel Spend.</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">How much do you currently spend per week on food and drinks outside of the dining hall?</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['$0-$20/wk', '$20-$50/wk', '$50-$100/wk', '$100+/wk'].map((share) => {
                const isSelected = selectedOption === share;
                return (
                  <button
                    key={share}
                    onClick={() => handleAutoAdvance('economics', 'externalFuelSpend', share)}
                    className={`p-6 text-center rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <span className={`text-3xl font-display uppercase tracking-wide ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{share}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'verdict-1':
        return (
          <div className="space-y-8 w-full max-w-2xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl">
            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                Bottom <span className="kinetic-gold-text">Line.</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">If we built this dedicated performance station on campus right now, how badly do you want it?</p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {['I need this yesterday.', 'Massive upgrade to my routine.', "Cool, but I'll survive without it."].map((verdict) => {
                const isSelected = selectedOption === verdict;
                return (
                  <button
                    key={verdict}
                    onClick={() => handleAutoAdvance('theVerdict', 'desireLevel', verdict)}
                    className={`w-full p-6 text-left rounded-xl tactile-tile ${isSelected ? 'selected' : ''}`}
                  >
                    <span className={`text-2xl font-display uppercase tracking-wide ${isSelected ? 'kinetic-gold-text' : 'text-white'}`}>{verdict}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'verdict-2':
        return (
          <div className="space-y-8 w-full max-w-3xl mx-auto smoked-glass p-8 md:p-12 rounded-3xl relative">
            <AnimatePresence>
              {showCheckmark && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md rounded-3xl"
                >
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1, rotate: 360 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="w-32 h-32 kinetic-gold rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(212,175,55,0.8)]"
                  >
                    <Check size={64} className="text-black" />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <h2 className="text-4xl md:text-6xl font-display text-white uppercase tracking-tight mb-4 drop-shadow-lg leading-none">
                The floor is <span className="kinetic-gold-text">yours.</span>
              </h2>
              <p className="text-stone-400 text-lg font-sans">Tell us why BravesFuel needs to exist.</p>
            </div>
            
            <textarea
              ref={textareaRef}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onFocus={() => {
                setTimeout(() => {
                  textareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 300);
              }}
              placeholder="Speak your mind..."
              enterKeyHint="done"
              className="w-full h-48 p-6 bg-black/60 border border-white/10 rounded-none text-white placeholder-stone-600 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] transition-all resize-none text-xl font-sans"
            />

            <button
              onClick={() => {
                setIsSubmitting(true);
                updateSurveyData('theVerdict', { openComm: textInput });
                setTimeout(() => {
                  submitSurvey(); // Submit to backend
                  setIsSubmitting(false);
                  setShowCheckmark(true);
                  setTimeout(() => {
                    setShowCheckmark(false);
                    advance(); // Go to finale
                  }, 1500);
                }, 1000);
              }}
              disabled={isSubmitting}
              className="w-full py-6 mt-4 kinetic-gold text-black font-display font-bold text-xl uppercase tracking-widest rounded-xl transition-transform active:scale-95 shadow-[0_0_30px_rgba(212,175,55,0.3)] disabled:opacity-80 disabled:active:scale-100"
            >
              {isSubmitting ? <Loader2 className="animate-spin mx-auto" size={28} /> : 'Submit Intel'}
            </button>
          </div>
        );

      case 'finale':
        return (
          <div className="flex flex-col h-full justify-center items-center text-center max-w-md mx-auto">
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={springTransition}
              className="w-full smoked-glass p-8 rounded-none border-t-4 border-t-[#D4AF37] shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <ShieldCheck size={120} />
              </div>
              <div className="relative z-10 text-left">
                <h3 className="text-sm font-sans text-stone-400 uppercase tracking-widest mb-1">Official Profile</h3>
                <h2 className="text-4xl font-display text-white uppercase tracking-tight mb-6">ATHLETE <span className="kinetic-gold-text">VERIFIED</span></h2>
                
                <div className="space-y-4 font-sans">
                  <div className="flex justify-between border-b border-white/10 pb-2">
                    <span className="text-stone-500 uppercase text-xs tracking-widest">Profile</span>
                    <span className="text-white font-bold">{surveyData.stats?.gender || 'N/A'} • {surveyData.stats?.sport || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-2">
                    <span className="text-stone-500 uppercase text-xs tracking-widest">Core Flavor</span>
                    <span className="text-white font-bold">{surveyData.loadout?.coreFlavors?.[0] || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-2">
                    <span className="text-stone-500 uppercase text-xs tracking-widest">Size</span>
                    <span className="text-white font-bold">{surveyData.economics?.size || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between pb-2">
                    <span className="text-stone-500 uppercase text-xs tracking-widest">Demand</span>
                    <span className="kinetic-gold-text font-bold">{surveyData.theVerdict?.desireLevel || 'N/A'}</span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 flex justify-center">
                  <img src="/logo.png" alt="BravesFuel" className="h-8 object-contain opacity-50" />
                </div>
              </div>
            </motion.div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-8 text-stone-500 font-sans text-sm"
            >
              Screenshot to save your profile. You may close this window.
            </motion.p>
          </div>
        );

      default:
        return null;
    }
  };

  // Calculate progress for the circular ring
  const totalPhasedSteps = STEPS.filter(s => s.phase).length;
  const currentPhasedIndex = STEPS.filter(s => s.phase).findIndex(s => s.id === currentStep.id);
  const progressPercentage = currentPhasedIndex >= 0 ? ((currentPhasedIndex + 1) / totalPhasedSteps) * 100 : 0;
  const circleRadius = 18;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circleCircumference - (progressPercentage / 100) * circleCircumference;

  return (
    <AnimatePresence mode="wait">
      {!hasStarted ? (
        <WelcomeScreen key="welcome" onStart={() => setHasStarted(true)} />
      ) : (
        <motion.div 
          key="survey"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative flex-1 w-full bg-[#0A0A0C] bg-noise overflow-hidden flex flex-col min-h-[100dvh]"
        >
          {/* Dynamic HUD */}
          {currentStep.phase && (
            <div className="relative z-20 w-full px-6 py-4 flex justify-between items-center">
              <div className="font-display text-white tracking-widest text-lg md:text-xl uppercase">
                PHASE <span className="kinetic-gold-text">{currentStep.phase}</span>
              </div>
              
              {/* Circular Progress Ring */}
              <div className="relative w-12 h-12 flex items-center justify-center">
                <svg className="transform -rotate-90 w-12 h-12">
                  <circle
                    cx="24"
                    cy="24"
                    r={circleRadius}
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="4"
                    fill="none"
                  />
                  <motion.circle
                    cx="24"
                    cy="24"
                    r={circleRadius}
                    stroke="url(#goldGradient)"
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                    initial={{ strokeDashoffset: circleCircumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    style={{ strokeDasharray: circleCircumference }}
                  />
                  <defs>
                    <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#BF953F" />
                      <stop offset="50%" stopColor="#FCF6BA" />
                      <stop offset="100%" stopColor="#AA771C" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <div className="relative z-10 flex-1 flex items-center justify-center p-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] md:p-12 overflow-y-auto custom-scrollbar">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep.id}
                variants={cardVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={handleDragEnd}
                className="w-full max-w-4xl py-6 cursor-grab active:cursor-grabbing"
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
