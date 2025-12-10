import React from 'react';
import { ParserStep, ActionType } from '../types';

interface VisualizationProps {
  step: ParserStep | null;
  previousStep: ParserStep | null;
}

const TokenBadge: React.FC<{ text: string; isNew?: boolean }> = ({ text, isNew }) => {
  // Simple heuristic for coloring
  const isKeyword = /^(SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|JOIN|AND|OR|GROUP|ORDER|BY|LIMIT)$/i.test(text);
  const isSymbol = /^[*,=();]$/.test(text);
  
  let bgClass = "bg-slate-700 text-slate-200 border-slate-600";
  if (isKeyword) bgClass = "bg-purple-900/50 text-purple-200 border-purple-700";
  else if (isSymbol) bgClass = "bg-orange-900/50 text-orange-200 border-orange-700";
  else bgClass = "bg-blue-900/50 text-blue-200 border-blue-700"; // Identifiers/Non-terminals roughly

  return (
    <span className={`px-3 py-1.5 rounded-md font-mono text-sm border ${bgClass} shadow-sm transition-all duration-300 ${isNew ? 'scale-105 ring-2 ring-white/20' : ''}`}>
      {text}
    </span>
  );
};

const Visualization: React.FC<VisualizationProps> = ({ step, previousStep }) => {
  if (!step) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-slate-500 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/50">
        <p className="text-lg">Waiting for parser initialization...</p>
      </div>
    );
  }

  // Determine action color
  let actionColor = "text-slate-400";
  if (step.actionType === ActionType.SHIFT) actionColor = "text-emerald-400";
  if (step.actionType === ActionType.REDUCE) actionColor = "text-amber-400";
  if (step.actionType === ActionType.ACCEPT) actionColor = "text-blue-400";
  if (step.actionType === ActionType.ERROR) actionColor = "text-red-400";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      {/* LEFT COLUMN: Buffer & Stack */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        {/* INPUT BUFFER */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500/50"></div>
          <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Input Stream (Buffer)
          </h3>
          <div className="flex flex-wrap gap-2 min-h-[50px] items-center">
            {step.buffer.length === 0 ? (
              <span className="text-slate-600 italic font-mono text-sm">Buffer Empty ($)</span>
            ) : (
              step.buffer.map((token, idx) => (
                <TokenBadge key={`buf-${idx}`} text={token} />
              ))
            )}
          </div>
        </div>

        {/* PARSER STACK */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-sm flex-grow relative overflow-hidden min-h-[300px]">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-500/50"></div>
          <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            Parser Stack (Bottom &rarr; Top)
          </h3>
          <div className="flex flex-col-reverse gap-2 items-start justify-end h-full overflow-y-auto pr-2 pb-2">
             {/* We use flex-col-reverse to have the bottom of the stack at the visual bottom, usually better for stack concept */}
            {step.stack.length === 0 ? (
               <span className="text-slate-600 italic font-mono text-sm self-start">Stack Empty</span>
            ) : (
              step.stack.map((token, idx) => (
                <div key={`stack-${idx}`} className="flex items-center gap-3 w-full animate-fadeIn">
                   <span className="text-slate-700 text-xs font-mono w-6 text-right">{idx}</span>
                   <TokenBadge text={token} isNew={previousStep ? previousStep.stack.length <= idx : false} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Info & AST Placeholder */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* CURRENT ACTION CARD */}
        <div className="bg-slate-850 rounded-xl border border-slate-700 p-6 shadow-lg relative overflow-hidden">
           {/* Background glow based on action */}
           <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 pointer-events-none -translate-y-1/2 translate-x-1/2 
              ${step.actionType === ActionType.SHIFT ? 'bg-emerald-500' : ''}
              ${step.actionType === ActionType.REDUCE ? 'bg-amber-500' : ''}
              ${step.actionType === ActionType.ACCEPT ? 'bg-blue-500' : ''}
           `}></div>

           <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-slate-500">STEP {step.stepId}</span>
              <span className={`text-sm font-bold px-2 py-0.5 rounded border border-current ${actionColor} opacity-90`}>
                {step.actionType}
              </span>
           </div>

           <h2 className="text-xl font-semibold text-slate-100 mb-2">
            {step.explanation}
           </h2>
           
           {step.ruleApplied && (
             <div className="mt-4 bg-slate-900/50 rounded-lg p-3 border border-slate-800">
               <span className="text-xs text-slate-500 block mb-1 uppercase tracking-wide">Rule Applied</span>
               <code className="text-amber-200 font-mono text-sm">{step.ruleApplied}</code>
             </div>
           )}
        </div>

        {/* LOG / HISTORY PREVIEW */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 flex-grow relative overflow-hidden">
            <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-4">Processing Logic</h3>
             <div className="flex flex-col gap-4 text-sm text-slate-400">
                <p>
                  The parser reads tokens from the input buffer one by one. 
                </p>
                <ul className="list-disc pl-4 space-y-2">
                  <li className={step.actionType === ActionType.SHIFT ? "text-emerald-300 transition-colors" : ""}>
                    <strong className="text-emerald-500">Shift:</strong> Pushes the next token from the buffer onto the stack.
                  </li>
                  <li className={step.actionType === ActionType.REDUCE ? "text-amber-300 transition-colors" : ""}>
                    <strong className="text-amber-500">Reduce:</strong> Recognizes a pattern on the top of the stack and replaces it with a non-terminal symbol (e.g., combining column names).
                  </li>
                  <li className={step.actionType === ActionType.ACCEPT ? "text-blue-300 transition-colors" : ""}>
                     <strong className="text-blue-500">Accept:</strong> The stack contains a valid start symbol and the buffer is empty.
                  </li>
                </ul>
             </div>
        </div>

      </div>
    </div>
  );
};

export default Visualization;