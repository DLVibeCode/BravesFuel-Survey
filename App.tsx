/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BarChart3, ClipboardList } from 'lucide-react';
import SurveyEngine from './components/SurveyEngine';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import { SurveyProvider } from './context/SurveyContext';

export default function App() {
  const [view, setView] = useState<'survey' | 'dashboard'>('survey');

  return (
    <SurveyProvider>
      <div className={`min-h-[100dvh] font-sans flex flex-col transition-colors duration-300 ${view === 'survey' ? 'bg-[#050505] text-stone-100' : 'bg-[#050505] text-stone-100'}`}>
        <nav className="bg-[#050505] border-stone-800 text-stone-50 p-4 border-b z-50 transition-colors duration-300 relative">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-sm flex items-center justify-center font-black bg-[#FDB913] text-black">
                BF
              </div>
              <h1 className="text-xl font-bold tracking-tight uppercase italic">BravesFuel</h1>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setView('survey')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors text-sm font-semibold tracking-wide uppercase ${
                  view === 'survey' 
                    ? 'bg-stone-800 text-[#FDB913]' 
                    : 'text-stone-500 hover:text-white hover:bg-stone-900'
                }`}
              >
                <ClipboardList size={16} />
                <span>Survey</span>
              </button>
              <button
                onClick={() => setView('dashboard')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors text-sm font-semibold tracking-wide uppercase ${
                  view === 'dashboard' 
                    ? 'bg-stone-800 text-[#FDB913]' 
                    : 'text-stone-500 hover:text-white hover:bg-stone-900'
                }`}
              >
                <BarChart3 size={16} />
                <span>Dashboard</span>
              </button>
            </div>
          </div>
        </nav>

        <main className={`flex-1 flex flex-col ${view === 'survey' ? '' : 'p-6 max-w-7xl mx-auto w-full'}`}>
          {view === 'survey' ? <SurveyEngine /> : <ExecutiveDashboard />}
        </main>
      </div>
    </SurveyProvider>
  );
}
