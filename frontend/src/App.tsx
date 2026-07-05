import React, { useRef, useState, useEffect } from 'react';
import { useBusinessStore } from './store/useBusinessStore';
import { Dashboard } from './components/Dashboard';
import { Workspace } from './components/Workspace';
import { 
  BarChart3, Upload, FileSpreadsheet, AlertCircle, Play, Sparkles, BrainCircuit, Activity, BookOpen
} from 'lucide-react';



export const App: React.FC = () => {
  const { 
    data, isLoading, error, isDemoLoaded, activeIssue, loadDemoBusiness, devAiMode, checkAiStatus 
  } = useBusinessStore();

  const [showDemoModal, setShowDemoModal] = useState(false);

  // Check AI connection status on mount
  useEffect(() => {
    checkAiStatus();
  }, []);

  // Scroll to top of the page when navigating between views
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [data, activeIssue]);

  // 1. Landing / Selection Screen
  if (!data) {
    return (
      <div className="h-screen bg-grid-pattern relative flex flex-col justify-between overflow-y-auto overflow-x-hidden selection:bg-brand-500/20 selection:text-brand-300">
        
        {/* Glow backgrounds */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-500/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/3 blur-[120px] pointer-events-none" />

        <header className="px-6 py-5 md:px-12 flex justify-between items-center z-10">
          <div className="flex items-center gap-2.5">
            <div className="bg-brand-500 p-2 rounded-xl text-white shadow-lg shadow-brand-500/10 flex items-center justify-center">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight leading-none block">PulseIQ</span>
              <span className="text-[10px] text-zinc-500 font-semibold tracking-wider uppercase">AI-Powered Business Intelligence</span>
            </div>
          </div>
        </header>

        {/* Hero Area */}
        <main className="flex-1 max-w-5xl mx-auto w-full px-6 flex flex-col justify-center gap-12 z-10 py-12">
          
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white font-sans leading-[1.1]">
              Understand Your <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-400 via-indigo-300 to-emerald-400">
                Business with PulseIQ
              </span>
            </h1>
            <p className="text-zinc-400 text-sm md:text-base leading-relaxed max-w-xl mx-auto">
              PulseIQ analyzes business performance, identifies important issues, explains possible causes, and recommends the best actions to improve business outcomes.
            </p>
          </div>

          {/* Setup Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch max-w-3xl mx-auto w-full">
            
            {/* Demo Option */}
            <div className="glass-card glass-card-hover p-8 flex flex-col justify-between relative group overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <BookOpen className="h-32 w-32 text-white" />
              </div>
              
              <div>
                <span className="text-[10px] font-bold text-brand-400 uppercase tracking-wider bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
                  Demo
                </span>
                <h3 className="text-xl font-bold text-white mt-4">Explore PulseIQ</h3>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  Monitor retail business performance with live sales trends, inventory insights, active issues, and AI-powered action plans.
                </p>
              </div>

              <div className="mt-8 pt-4">
                <button
                  disabled={isLoading}
                  onClick={loadDemoBusiness}
                  className="w-full py-3 px-4 rounded-xl font-semibold text-xs text-white bg-brand-600 hover:bg-brand-500 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap"
                >
                  {isLoading ? 'Loading Performance...' : 'Launch Dashboard'}
                  <Play className="h-3 w-3 fill-current" />
                </button>
              </div>
            </div>

            {/* Custom Upload Option */}
            <div 
              onClick={() => setShowDemoModal(true)}
              className="glass-card glass-card-hover p-8 flex flex-col justify-between relative group cursor-pointer border-dashed border-zinc-800 hover:border-zinc-700"
            >
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <FileSpreadsheet className="h-32 w-32 text-white" />
              </div>

              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  Enterprise Plan
                </span>
                <h3 className="text-xl font-bold text-white mt-4">Connect Data Sources</h3>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  Integrate your custom databases, ERP systems, or live spreadsheets to monitor metrics and automate analysis across your team.
                </p>
              </div>

              <div className="mt-8 pt-4">
                <button
                  disabled={isLoading}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDemoModal(true);
                  }}
                  className="w-full py-3 px-4 rounded-xl font-semibold text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Request Integration
                </button>
              </div>
            </div>

          </div>

          {/* Loader and Error States */}
          <div className="max-w-md mx-auto w-full text-center">
            {isLoading && (
              <div className="space-y-3 animate-fade-in">
                <div className="flex items-center justify-center gap-2 text-zinc-400 text-xs">
                  <BrainCircuit className="h-4 w-4 text-brand-400 animate-spin" />
                  <span>Analyzing Performance...</span>
                </div>
                <div className="w-full bg-zinc-900 h-1 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-500 rounded-full w-2/3 animate-pulse" />
                </div>
              </div>
            )}

            {error && (
              <div className="bg-rose-950/20 border border-rose-500/30 text-rose-300 rounded-xl p-4 text-xs flex gap-3 text-left items-start animate-fade-in">
                <AlertCircle className="h-4.5 w-4.5 shrink-0 text-rose-400 mt-0.5" />
                <div>
                  <span className="font-bold block text-sm text-white">Error</span>
                  <span className="leading-relaxed mt-1 block opacity-95">{error}</span>
                </div>
              </div>
            )}
          </div>

        </main>

        {/* Modal Overlay */}
        {showDemoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in">
            <div className="glass-card max-w-md w-full p-6 space-y-6 shadow-2xl border border-zinc-800 bg-zinc-900/95 relative overflow-hidden">
              <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-brand-500/10 blur-[80px] pointer-events-none" />
              
              <div className="space-y-3">
                <h3 className="text-xl font-bold text-white">Enterprise Data Connections</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Connecting custom data sources is an Enterprise Feature. PulseIQ integrates with PostgreSQL, Google BigQuery, Salesforce, Snowflake, and custom worksheets.
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  To evaluate this application, you can use our pre-loaded Retail Performance dataset, which demonstrates the complete analytics and automated recommendation suite.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800/80">
                <button
                  onClick={() => setShowDemoModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-transparent border border-zinc-800 hover:bg-zinc-800 rounded-xl transition-all whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowDemoModal(false);
                    loadDemoBusiness();
                  }}
                  className="px-5 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-500 active:scale-[0.98] rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap"
                >
                  Explore Demo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="py-6 border-t border-zinc-900/60 text-center text-[10px] text-zinc-600">
          PulseIQ — AI-Powered Business Intelligence. Insights generated using AI.
        </footer>
      </div>
    );
  }

  // 2. Main Dashboard & Workspace Screen
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950">
      
      {/* Top Navbar */}
      <header className="px-4 py-3 md:px-6 md:py-4 border-b border-zinc-900 bg-zinc-900/20 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-3 md:gap-4">
          
          {/* Logo & Branding */}
          <div className="flex items-center gap-2.5">
            <div className="bg-brand-600 p-1.5 rounded-lg text-white shrink-0 flex items-center justify-center">
              <Activity className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="font-bold text-sm md:text-base text-white leading-none block">PulseIQ</span>
              <span className="text-[9px] text-zinc-500 font-medium tracking-wider uppercase block mt-1">
                AI-Powered Business Intelligence
              </span>
            </div>
          </div>

          {/* Dataset Selector & AI Toggle controls */}
          <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto border-t border-zinc-900/40 md:border-none pt-2.5 md:pt-0">
            <span className="text-[9px] md:text-[10px] font-semibold px-2 py-0.5 rounded-full border border-zinc-850 text-zinc-400 bg-zinc-900/40 shrink-0">
              {isDemoLoaded ? 'Retail Operations' : 'Custom Dataset'}
            </span>
            
            {/* Clean AI Analysis Toggle */}
            <div className="flex items-center gap-1.5 bg-zinc-900/60 p-1 rounded-lg border border-zinc-800/60 text-xs shrink-0">
              <span className="text-[9px] text-zinc-400 font-bold px-1.5 uppercase tracking-wider">AI Analysis</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => useBusinessStore.getState().setDevAiMode('ON')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${devAiMode === 'ON' ? 'bg-brand-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-400'}`}
                >
                  ON
                </button>
                <button
                  onClick={() => useBusinessStore.getState().setDevAiMode('OFF')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${devAiMode === 'OFF' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-400'}`}
                >
                  OFF
                </button>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* Primary Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        {activeIssue ? <Workspace /> : <Dashboard />}
      </main>

    </div>
  );
};
export default App;
