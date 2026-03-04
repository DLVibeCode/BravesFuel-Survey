import React, { useState, useMemo, useEffect } from 'react';
import { Lock, ShieldCheck, Download, MessageSquareQuote, Delete, Activity, Users, DollarSign, Zap } from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, ReferenceDot,
  BarChart, Bar, PieChart, Pie, Cell, ReferenceArea
} from 'recharts';

const CustomBarTooltip = ({ active, payload, label, total }: any) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    const pct = total ? ((val / total) * 100).toFixed(1) : null;
    return (
      <div className="bg-[#0B0B0F] border border-white/10 p-4 rounded-xl shadow-2xl">
        <p className="text-stone-400 text-xs uppercase tracking-wider mb-1">{label || payload[0].name}</p>
        <div className="flex items-end space-x-2">
          <p className="text-white font-display font-bold text-3xl leading-none">{val}</p>
          {pct && <p className="text-[#D4AF37] font-bold text-sm mb-1">({pct}%)</p>}
        </div>
      </div>
    );
  }
  return null;
};

const VWTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0B0B0F] border border-white/10 p-4 rounded-xl shadow-2xl min-w-[220px]">
        <p className="text-white font-display font-bold text-xl border-b border-white/10 pb-2 mb-3">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex justify-between items-center py-1.5">
            <span style={{ color: entry.color }} className="text-sm font-medium uppercase tracking-wide">{entry.name}</span>
            <span className="text-white font-bold text-lg">{entry.value}%</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function ExecutiveDashboard() {
  const [pin, setPin] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(false);
  const [dbData, setDbData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const CORRECT_PIN = '13972846';
  const ALT_PIN = '2026';

  useEffect(() => {
    if (isAuthenticated) {
      fetch('/api/analytics')
        .then(res => res.json())
        .then(data => {
          setDbData(data);
          setIsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setIsLoading(false);
        });
    }
  }, [isAuthenticated]);

  const handlePinSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (pin === CORRECT_PIN || pin === ALT_PIN) {
      setIsAuthenticated(true);
      setError(false);
    } else {
      setError(true);
      setPin('');
    }
  };

  const handleKeypad = (num: string) => {
    if (pin.length < 8) {
      setPin(prev => prev + num);
      setError(false);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError(false);
  };

  const metrics = useMemo(() => {
    if (!dbData.length) return { demandSignal: 0, diningDollarMultiplier: 0, optimalPricePoint: '0.00' };
    
    const demandSignal = Math.round((dbData.filter(r => r.theVerdict?.desireLevel === 'I need this yesterday.').length / dbData.length) * 100) || 0;
    const diningDollarMultiplier = Math.round((dbData.filter(r => ['5+ times', '3-4x'].includes(r.economics?.diningDollarFrequency)).length / dbData.length) * 100) || 0;
    
    const allBargains = dbData.map(r => r.economics?.vanWestendorp?.bargain).filter(Boolean).sort((a,b) => a-b);
    const allPushingIt = dbData.map(r => r.economics?.vanWestendorp?.gettingExpensive).filter(Boolean).sort((a,b) => a-b);
    
    let optimalPricePoint = '0.00';
    if (allBargains.length > 0 && allPushingIt.length > 0) {
      const medianBargain = allBargains[Math.floor(allBargains.length / 2)];
      const medianPushingIt = allPushingIt[Math.floor(allPushingIt.length / 2)];
      optimalPricePoint = ((medianBargain + medianPushingIt) / 2).toFixed(2);
    }

    return { demandSignal, diningDollarMultiplier, optimalPricePoint };
  }, [dbData]);

  const vwData = useMemo(() => {
    if (!dbData.length) return [];
    const prices = [];
    for (let p = 5; p <= 15; p += 0.5) {
      prices.push(p);
    }
    
    return prices.map(price => {
      const validData = dbData.filter(r => r.economics?.vanWestendorp);
      if (!validData.length) return { price: `$${price.toFixed(2)}`, priceNum: price, 'Too Cheap': 0, 'Bargain': 0, 'Getting Expensive': 0, 'Too Expensive': 0 };

      const tooCheap = validData.filter(r => price <= r.economics.vanWestendorp.tooCheap).length / validData.length * 100;
      const bargain = validData.filter(r => price <= r.economics.vanWestendorp.bargain).length / validData.length * 100;
      const expensive = validData.filter(r => price >= r.economics.vanWestendorp.gettingExpensive).length / validData.length * 100;
      const tooExpensive = validData.filter(r => price >= r.economics.vanWestendorp.tooExpensive).length / validData.length * 100;
      
      return {
        price: `$${price.toFixed(2)}`,
        priceNum: price,
        'Too Cheap': Math.round(tooCheap),
        'Bargain': Math.round(bargain),
        'Getting Expensive': Math.round(expensive),
        'Too Expensive': Math.round(tooExpensive)
      };
    });
  }, [dbData]);

  const intersectionPoint = useMemo(() => {
    if (!vwData.length) return null;
    let minDiff = 100;
    let optimalPoint = vwData[0];
    vwData.forEach(d => {
      const diff = Math.abs(d['Too Cheap'] - d['Too Expensive']);
      if (diff < minDiff) {
        minDiff = diff;
        optimalPoint = d;
      }
    });
    return optimalPoint;
  }, [vwData]);

  const frictionData = useMemo(() => {
    const counts = dbData.reduce((acc, r) => {
      if (r.friction?.backupPlan) {
        acc[r.friction.backupPlan] = (acc[r.friction.backupPlan] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [dbData]);

  const windowData = useMemo(() => {
    const counts = dbData.reduce((acc, r) => {
      if (r.friction?.desperationTime) {
        acc[r.friction.desperationTime] = (acc[r.friction.desperationTime] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [dbData]);

  const flavorData = useMemo(() => {
    const counts: Record<string, number> = {};
    dbData.forEach(r => {
      r.loadout?.coreFlavors?.forEach((f: string) => {
        counts[f] = (counts[f] || 0) + 1;
      });
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [dbData]);

  const addonData = useMemo(() => {
    const counts: Record<string, number> = {};
    dbData.forEach(r => {
      r.loadout?.performanceUpgrades?.forEach((a: string) => {
        counts[a] = (counts[a] || 0) + 1;
      });
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [dbData]);

  const sizeData = useMemo(() => {
    const counts: Record<string, number> = {};
    dbData.forEach(r => {
      if (r.economics?.size) {
        const shortName = r.economics.size.split(' ')[0]; // e.g., "16oz"
        counts[shortName] = (counts[shortName] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [dbData]);

  const starbucksData = useMemo(() => {
    const counts: Record<string, number> = {};
    dbData.forEach(r => {
      if (r.friction?.starbucksFrequency) {
        counts[r.friction.starbucksFrequency] = (counts[r.friction.starbucksFrequency] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [dbData]);

  const spendData = useMemo(() => {
    const counts: Record<string, number> = {};
    dbData.forEach(r => {
      if (r.economics?.externalFuelSpend) {
        counts[r.economics.externalFuelSpend] = (counts[r.economics.externalFuelSpend] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [dbData]);

  const genderData = useMemo(() => {
    const counts: Record<string, number> = {};
    dbData.forEach(r => {
      if (r.stats?.gender) {
        counts[r.stats.gender] = (counts[r.stats.gender] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [dbData]);

  const exportToCSV = () => {
    if (!dbData.length) return;

    const headers = [
      'ID', 'Timestamp', 'Sport', 'Year', 'Gender', 'Days Training', 'Dietary Restrictions',
      'Backup Plan', 'Desperation Time', 'Critical Window', 'Starbucks Frequency',
      'Core Flavors', 'Performance Upgrades', 'Size', 
      'VW Too Cheap', 'VW Bargain', 'VW Getting Expensive', 'VW Too Expensive',
      'Dining Dollar Frequency', 'External Fuel Spend', 'Desire Level', 'Open Comm'
    ];

    const escapeCSV = (str: any) => {
      if (str === null || str === undefined) return '';
      const stringified = String(str);
      if (stringified.includes(',') || stringified.includes('"') || stringified.includes('\n')) {
        return `"${stringified.replace(/"/g, '""')}"`;
      }
      return stringified;
    };

    const rows = dbData.map(row => [
      row.id,
      row.timestamp || row._createdAt,
      row.stats?.sport,
      row.stats?.year,
      row.stats?.gender,
      row.stats?.daysTraining,
      row.stats?.dietaryRestrictions?.join(' | '),
      row.friction?.backupPlan,
      row.friction?.desperationTime,
      row.friction?.criticalWindow,
      row.friction?.starbucksFrequency,
      row.loadout?.coreFlavors?.join(' | '),
      row.loadout?.performanceUpgrades?.join(' | '),
      row.economics?.size,
      row.economics?.vanWestendorp?.tooCheap?.toFixed(2),
      row.economics?.vanWestendorp?.bargain?.toFixed(2),
      row.economics?.vanWestendorp?.gettingExpensive?.toFixed(2),
      row.economics?.vanWestendorp?.tooExpensive?.toFixed(2),
      row.economics?.diningDollarFrequency,
      row.economics?.externalFuelSpend,
      row.theVerdict?.desireLevel,
      row.theVerdict?.openComm
    ].map(escapeCSV));

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bravesfuel_intel_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const quotes = useMemo(() => dbData.filter(r => r.theVerdict?.openComm).map(r => r.theVerdict.openComm), [dbData]);

  const COLORS = ['#D4AF37', '#800000', '#334155', '#475569', '#1E293B'];

  if (!isAuthenticated) {
    return (
      <div className="min-h-[100dvh] bg-[#050505] flex items-center justify-center p-4 w-full relative overflow-hidden">
        <div className="absolute inset-0 z-0 bg-black/85" />
        <div className="max-w-md w-full bg-black/40 border border-white/10 backdrop-blur-xl p-8 rounded-3xl shadow-2xl text-center relative z-10">
          <div className="w-16 h-16 bg-[#D4AF37]/20 border border-[#D4AF37]/50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="text-[#D4AF37]" size={32} />
          </div>
          <h2 className="text-3xl font-display font-bold text-white mb-2 uppercase tracking-tight">Secure Gateway</h2>
          <p className="text-stone-400 mb-8 font-sans">Enter authorization PIN to access executive analytics.</p>
          
          <div className="flex justify-center space-x-3 mb-6 h-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className={`w-3 h-3 rounded-full transition-all duration-300 ${i < pin.length ? 'bg-[#D4AF37] scale-125 shadow-[0_0_10px_rgba(212,175,55,0.8)]' : 'bg-white/10'}`} />
            ))}
          </div>
          <div className="h-6 mb-6">
            {error && <p className="text-red-500 text-sm font-sans animate-pulse">Invalid PIN. Access denied.</p>}
          </div>
          
          <div className="grid grid-cols-3 gap-4 md:gap-6 max-w-[280px] mx-auto mb-8">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <button key={num} onClick={() => handleKeypad(num.toString())} className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-3xl font-display font-light text-white hover:bg-white/20 active:bg-white/30 transition-colors active:scale-95">
                {num}
              </button>
            ))}
            <div />
            <button onClick={() => handleKeypad('0')} className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-3xl font-display font-light text-white hover:bg-white/20 active:bg-white/30 transition-colors active:scale-95">
              0
            </button>
            <button onClick={handleDelete} className="w-20 h-20 rounded-full flex items-center justify-center text-stone-400 hover:text-white hover:bg-white/10 active:bg-white/20 transition-colors active:scale-95">
              <Delete size={28} />
            </button>
          </div>
          <button onClick={() => handlePinSubmit()} className="w-full py-4 bg-[#D4AF37] text-black font-bold uppercase tracking-widest rounded-full hover:bg-white transition-colors active:scale-95">
            Authenticate
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center text-[#D4AF37] flex-col space-y-4">
        <div className="w-16 h-16 border-4 border-[#D4AF37]/30 border-t-[#D4AF37] rounded-full animate-spin" />
        <h2 className="text-xl font-display font-bold uppercase tracking-widest animate-pulse">Decrypting Intel...</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-slate-100 p-4 md:p-8 w-full font-sans">
      <div className="max-w-[1400px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <ShieldCheck className="text-[#D4AF37]" size={36} />
              <h1 className="text-3xl md:text-5xl font-display font-black tracking-tighter uppercase text-white drop-shadow-lg">Executive <span className="text-[#D4AF37]">Terminal</span></h1>
            </div>
            <p className="text-stone-400 text-lg">Live BravesFuel Validation Metrics & Pitch Deck Data.</p>
          </div>
          <button 
            onClick={exportToCSV}
            className="flex items-center space-x-2 px-6 py-3 bg-[#D4AF37] text-black rounded-xl hover:bg-white transition-all active:scale-95 font-bold text-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] uppercase tracking-wide"
          >
            <Download size={18} />
            <span>Export CSV</span>
          </button>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-black/40 p-6 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity"><Users size={48} className="text-[#D4AF37]" /></div>
            <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Total Intel</h3>
            <div className="text-4xl md:text-5xl font-display font-black text-white">{dbData.length}</div>
            <p className="text-xs text-stone-500 mt-2 uppercase tracking-wide">Athletes Surveyed</p>
          </div>
          <div className="bg-black/40 p-6 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity"><Zap size={48} className="text-[#D4AF37]" /></div>
            <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Demand Signal</h3>
            <div className="text-4xl md:text-5xl font-display font-black text-[#D4AF37]">{metrics.demandSignal}%</div>
            <p className="text-xs text-stone-500 mt-2 uppercase tracking-wide">"Need this yesterday"</p>
          </div>
          <div className="bg-black/40 p-6 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity"><Activity size={48} className="text-[#D4AF37]" /></div>
            <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Dining Multiplier</h3>
            <div className="text-4xl md:text-5xl font-display font-black text-white">{metrics.diningDollarMultiplier}%</div>
            <p className="text-xs text-stone-500 mt-2 uppercase tracking-wide">3+ visits/week</p>
          </div>
          <div className="bg-black/40 p-6 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity"><DollarSign size={48} className="text-[#D4AF37]" /></div>
            <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Optimal Price</h3>
            <div className="text-4xl md:text-5xl font-display font-black text-emerald-400">${metrics.optimalPricePoint}</div>
            <p className="text-xs text-stone-500 mt-2 uppercase tracking-wide">Margin Maximized</p>
          </div>
        </div>

        {/* Main Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Van Westendorp */}
          <div className="lg:col-span-2 bg-black/40 p-6 md:p-8 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl">
            <div className="mb-6">
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">Price Sensitivity (Van Westendorp)</h3>
              <p className="text-stone-400 text-sm">Intersection of "Too Cheap" and "Too Expensive" indicates optimal pricing.</p>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={vwData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="price" stroke="#94a3b8" fontSize={12} tickMargin={10} axisLine={false} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(val) => `${val}%`} axisLine={false} tickLine={false} />
                  <RechartsTooltip content={<VWTooltip />} />
                  <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
                  
                  {/* Highlight the optimal pricing zone */}
                  {intersectionPoint && (
                    <ReferenceArea 
                      x1={vwData[0].price} 
                      x2={intersectionPoint.price} 
                      fill="#10b981" 
                      fillOpacity={0.05} 
                    />
                  )}
                  {intersectionPoint && (
                    <ReferenceArea 
                      x1={intersectionPoint.price} 
                      x2={vwData[vwData.length - 1].price} 
                      fill="#ef4444" 
                      fillOpacity={0.05} 
                    />
                  )}

                  <Line type="monotone" dataKey="Too Cheap" stroke="#10b981" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="Bargain" stroke="#3b82f6" strokeWidth={3} dot={false} strokeDasharray="5 5" />
                  <Line type="monotone" dataKey="Getting Expensive" stroke="#f59e0b" strokeWidth={3} dot={false} strokeDasharray="5 5" />
                  <Line type="monotone" dataKey="Too Expensive" stroke="#ef4444" strokeWidth={3} dot={false} />
                  
                  {intersectionPoint && (
                    <ReferenceDot 
                      x={intersectionPoint.price} 
                      y={intersectionPoint['Too Expensive']} 
                      r={6} 
                      fill="#D4AF37" 
                      stroke="#0B0B0F" 
                      strokeWidth={2}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Flavor Matrix */}
          <div className="bg-black/40 p-6 md:p-8 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl">
            <div className="mb-6">
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">Top Core Flavors</h3>
              <p className="text-stone-400 text-sm">Most drafted base flavors.</p>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={flavorData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.3} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} width={80} tick={{fill: '#e2e8f0'}} axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<CustomBarTooltip total={dbData.length} />} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={24}>
                    {flavorData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#D4AF37' : '#334155'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Secondary Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Friction */}
          <div className="bg-black/40 p-6 md:p-8 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl">
            <div className="mb-6">
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">Capital Flight</h3>
              <p className="text-stone-400 text-sm">Where athletes go when campus food fails.</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={frictionData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.3} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} tick={{fill: '#e2e8f0'}} axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<CustomBarTooltip total={dbData.length} />} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                    {frictionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#800000' : '#334155'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Upgrades */}
          <div className="bg-black/40 p-6 md:p-8 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl">
            <div className="mb-6">
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">Top Upgrades</h3>
              <p className="text-stone-400 text-sm">Most requested performance add-ons.</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={addonData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.3} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} tick={{fill: '#e2e8f0'}} axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<CustomBarTooltip total={dbData.length} />} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                    {addonData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#334155'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Size Dist */}
          <div className="bg-black/40 p-6 md:p-8 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl">
            <div className="mb-6">
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">Size Distribution</h3>
              <p className="text-stone-400 text-sm">Preferred shake volume.</p>
            </div>
            <div className="h-64 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sizeData}
                    cx="50%"
                    cy="50%"
                    innerRadius="60%"
                    outerRadius="80%"
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {sizeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomBarTooltip total={dbData.length} />} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Tertiary Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Starbucks Frequency */}
          <div className="bg-black/40 p-6 md:p-8 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl">
            <div className="mb-6">
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">Starbucks Traffic</h3>
              <p className="text-stone-400 text-sm">Current frequency of visits.</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={starbucksData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.3} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} tick={{fill: '#e2e8f0'}} axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<CustomBarTooltip total={dbData.length} />} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                    {starbucksData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#334155'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* External Fuel Spend */}
          <div className="bg-black/40 p-6 md:p-8 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl">
            <div className="mb-6">
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">External Spend</h3>
              <p className="text-stone-400 text-sm">Weekly off-campus food budget.</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={spendData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.3} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} tick={{fill: '#e2e8f0'}} axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<CustomBarTooltip total={dbData.length} />} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                    {spendData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#f59e0b' : '#334155'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gender Dist */}
          <div className="bg-black/40 p-6 md:p-8 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl">
            <div className="mb-6">
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">Gender Split</h3>
              <p className="text-stone-400 text-sm">Demographics breakdown.</p>
            </div>
            <div className="h-64 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderData}
                    cx="50%"
                    cy="50%"
                    innerRadius="60%"
                    outerRadius="80%"
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {genderData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomBarTooltip total={dbData.length} />} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Qualitative Output */}
        <div className="bg-black/40 p-6 md:p-8 rounded-2xl border border-white/10 shadow-lg backdrop-blur-xl">
          <div className="mb-6 flex items-center space-x-3">
            <MessageSquareQuote className="text-[#D4AF37]" size={28} />
            <h3 className="text-2xl font-display font-bold text-white uppercase tracking-wide">The Voice of the Athlete</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
            {quotes.map((quote, idx) => (
              <div key={idx} className="p-6 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
                <p className="text-sm md:text-base text-stone-300 italic leading-relaxed">"{quote}"</p>
              </div>
            ))}
            {quotes.length === 0 && (
              <div className="col-span-full p-6 text-center text-stone-500 italic">No qualitative feedback available yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
