import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ParsingResult, ParserStep } from './types';
import { parseSqlWithGemini } from './services/geminiService';
import Visualization from './components/Visualization';
import StepControls from './components/StepControls';
import { BeakerIcon, CommandLineIcon } from '@heroicons/react/24/outline';

const SAMPLE_QUERIES = [
  "SELECT name FROM users",
  "SELECT id, email FROM customers WHERE active = 1",
  "SELECT count(*) FROM orders GROUP BY status",
];

const App: React.FC = () => {
  const [inputSql, setInputSql] = useState<string>("SELECT name FROM users");
  const [result, setResult] = useState<ParsingResult | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  
  // Ref to handle interval clearing properly
  // In a browser environment, setInterval returns a number ID.
  const timerRef = useRef<number | null>(null);

  const handleParse = async () => {
    if (!inputSql.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setResult(null);
    setIsPlaying(false);
    setCurrentStepIndex(0);

    const data = await parseSqlWithGemini(inputSql);
    
    setIsLoading(false);
    if (data.success) {
      setResult(data);
    } else {
      setError(data.error || "An unknown error occurred");
    }
  };

  const handleNext = useCallback(() => {
    if (!result) return;
    setCurrentStepIndex(prev => {
      if (prev < result.steps.length - 1) return prev + 1;
      setIsPlaying(false); // Stop playing if we hit the end
      return prev;
    });
  }, [result]);

  const handlePrev = useCallback(() => {
    setCurrentStepIndex(prev => Math.max(0, prev - 1));
  }, []);

  const handleReset = useCallback(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  // Effect for auto-play
  useEffect(() => {
    if (isPlaying && result) {
      timerRef.current = window.setInterval(() => {
        setCurrentStepIndex(prev => {
          if (prev >= result.steps.length - 1) {
            setIsPlaying(false);
            if (timerRef.current !== null) clearInterval(timerRef.current);
            return prev;
          }
          return prev + 1;
        });
      }, 1000); // 1 second per step
    } else {
      if (timerRef.current !== null) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current !== null) clearInterval(timerRef.current);
    };
  }, [isPlaying, result]);

  const currentStep = result ? result.steps[currentStepIndex] : null;
  const previousStep = result && currentStepIndex > 0 ? result.steps[currentStepIndex - 1] : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      {/* HEADER */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-900/20">
              <BeakerIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">SQL Shift-Reduce Parser</h1>
              <p className="text-xs text-slate-400">Interactive Visualization</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm font-mono text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Shift
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span> Reduce
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span> Accept
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        
        {/* INPUT SECTION */}
        <section className="mb-8">
          <div className="bg-slate-900 rounded-2xl p-1 border border-slate-800 shadow-xl max-w-3xl mx-auto">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <CommandLineIcon className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="text"
                value={inputSql}
                onChange={(e) => setInputSql(e.target.value)}
                placeholder="Enter SQL Query (e.g., SELECT * FROM table)"
                className="block w-full pl-12 pr-32 py-4 bg-transparent border-none text-white placeholder-slate-500 focus:ring-0 sm:text-lg font-mono"
                onKeyDown={(e) => e.key === 'Enter' && handleParse()}
              />
              <div className="absolute inset-y-0 right-1 flex items-center">
                 <button
                  onClick={handleParse}
                  disabled={isLoading}
                  className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Parsing...' : 'Visualize'}
                </button>
              </div>
            </div>
          </div>
          
          {/* SAMPLES */}
          <div className="flex flex-wrap justify-center gap-3 mt-4">
             {SAMPLE_QUERIES.map((q, i) => (
               <button 
                key={i}
                onClick={() => setInputSql(q)}
                className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-400 hover:text-blue-400 hover:border-blue-900 transition-colors"
               >
                 {q}
               </button>
             ))}
          </div>
        </section>

        {/* ERROR DISPLAY */}
        {error && (
          <div className="bg-red-900/20 border border-red-900/50 text-red-200 p-4 rounded-xl mb-8 text-center max-w-2xl mx-auto">
            {error}
          </div>
        )}

        {/* MAIN VISUALIZATION AREA */}
        {result && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* CONTROLS */}
            <div className="flex justify-center sticky top-20 z-40">
              <StepControls 
                currentStep={currentStepIndex}
                totalSteps={result.steps.length}
                isPlaying={isPlaying}
                onNext={handleNext}
                onPrev={handlePrev}
                onPlayPause={togglePlay}
                onReset={handleReset}
              />
            </div>

            <Visualization 
              step={currentStep} 
              previousStep={previousStep}
            />
          </div>
        )}

        {!result && !isLoading && !error && (
          <div className="text-center mt-20 opacity-50">
             <div className="w-24 h-24 bg-slate-900 rounded-full mx-auto flex items-center justify-center mb-4 border border-slate-800">
               <BeakerIcon className="w-10 h-10 text-slate-600" />
             </div>
             <p className="text-slate-400">Enter a query above to start the visualization</p>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;