import React from 'react';
import { 
  PlayIcon, 
  PauseIcon, 
  ForwardIcon, 
  BackwardIcon, 
  ArrowPathIcon 
} from '@heroicons/react/24/solid';

interface StepControlsProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  onNext: () => void;
  onPrev: () => void;
  onPlayPause: () => void;
  onReset: () => void;
}

const StepControls: React.FC<StepControlsProps> = ({
  currentStep,
  totalSteps,
  isPlaying,
  onNext,
  onPrev,
  onPlayPause,
  onReset
}) => {
  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;

  return (
    <div className="flex items-center gap-4 bg-slate-850 p-3 rounded-xl border border-slate-700 shadow-lg">
      <button
        onClick={onReset}
        className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
        title="Reset"
      >
        <ArrowPathIcon className="w-5 h-5" />
      </button>

      <div className="h-6 w-px bg-slate-700 mx-1"></div>

      <button
        onClick={onPrev}
        disabled={isFirst}
        className={`p-2 rounded-lg transition-colors ${
          isFirst ? 'text-slate-600 cursor-not-allowed' : 'text-slate-200 hover:bg-slate-700 hover:text-white'
        }`}
      >
        <BackwardIcon className="w-5 h-5" />
      </button>

      <button
        onClick={onPlayPause}
        className="p-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md transition-all active:scale-95"
      >
        {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
      </button>

      <button
        onClick={onNext}
        disabled={isLast}
        className={`p-2 rounded-lg transition-colors ${
          isLast ? 'text-slate-600 cursor-not-allowed' : 'text-slate-200 hover:bg-slate-700 hover:text-white'
        }`}
      >
        <ForwardIcon className="w-5 h-5" />
      </button>

      <div className="ml-4 text-sm font-mono text-slate-400">
        Step <span className="text-white font-bold">{currentStep + 1}</span> / {totalSteps}
      </div>
    </div>
  );
};

export default StepControls;