
import React from 'react';
import { AIAnalysisResult, SignalType } from '../types';
import { BrainCircuit, Target, CheckCircle2, ExternalLink } from 'lucide-react';

interface SignalGeneratorProps {
  analysis: AIAnalysisResult | null;
  isAnalyzing: boolean;
  selectedSymbol: string;
}

export const SignalGenerator: React.FC<SignalGeneratorProps> = ({ analysis, isAnalyzing, selectedSymbol }) => {
  
  const getSignalColor = (signal: SignalType) => {
    switch(signal) {
      case SignalType.BUY: return 'text-trade-green border-trade-green';
      case SignalType.SELL: return 'text-trade-red border-trade-red';
      default: return 'text-yellow-500 border-yellow-500';
    }
  };

  const formatPrice = (price: number) => {
    return price < 1 ? price.toFixed(3) : price.toFixed(2);
  };

  return (
    <div className="bg-crypto-card rounded-xl p-4 border border-gray-800 flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BrainCircuit className={`w-5 h-5 ${isAnalyzing ? 'text-thndr-blue animate-pulse' : 'text-gray-400'}`} />
            Signal Advisor
          </h2>
          <p className="text-xs text-gray-400">
            {isAnalyzing ? `Scanning Investing.com for ${selectedSymbol}...` : 'Ready to scan'}
          </p>
        </div>
      </div>

      {!analysis ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-800 rounded-xl bg-crypto-accent/30">
          <Target className="w-12 h-12 text-gray-600 mb-4" />
          <p className="text-gray-300 font-bold">No Analysis Data</p>
          <p className="text-xs text-gray-500 mt-2">
             Select a stock and click the Scan button on the left to generate a live signal.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-4">
           {/* Signal Badge */}
           <div className={`p-4 rounded-xl border-2 bg-gray-900/50 flex flex-col items-center justify-center ${getSignalColor(analysis.signal)}`}>
              <span className="text-xs font-bold uppercase tracking-widest mb-1 opacity-80">Recommendation</span>
              <h3 className="text-3xl font-black tracking-tighter">{analysis.signal}</h3>
              <div className="flex items-center gap-2 mt-2 text-xs text-white bg-white/10 px-2 py-1 rounded">
                 <CheckCircle2 size={12} />
                 <span>Confidence: {analysis.confidence}%</span>
              </div>
           </div>

           {/* Price Context */}
           <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-800/50 p-3 rounded-lg">
                 <span className="text-[10px] text-gray-500 uppercase">Ref Price</span>
                 <p className="text-lg font-mono font-bold text-white">{formatPrice(analysis.price)}</p>
              </div>
              <div className="bg-gray-800/50 p-3 rounded-lg">
                 <span className="text-[10px] text-gray-500 uppercase">Source</span>
                 <p className="text-xs text-thndr-blue truncate flex items-center gap-1 mt-1">
                    <ExternalLink size={10} />
                    Investing.com
                 </p>
              </div>
           </div>

           {/* Summary */}
           <div className="bg-gray-800/30 p-3 rounded-lg border border-gray-700 flex-1">
               <h4 className="text-xs font-bold text-gray-400 mb-2">Technical Rationale</h4>
               <p className="text-xs text-gray-300 leading-relaxed">
                   {analysis.reason}
               </p>
           </div>
        </div>
      )}
    </div>
  );
};
