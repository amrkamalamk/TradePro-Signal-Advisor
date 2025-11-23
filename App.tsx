
import React, { useState, useCallback } from 'react';
import { MarketFeed } from './components/MarketFeed';
import { StockChart } from './components/StockChart';
import { SignalGenerator } from './components/SignalGenerator';
import { AnalysisChat } from './components/AnalysisChat';
import { INITIAL_STOCKS, DAILY_API_QUOTA } from './constants';
import { Stock, AIAnalysisResult } from './types';
import { fetchLiveAnalysis } from './services/geminiService';
import { Zap, BarChart3, Code2 } from 'lucide-react';

export default function App() {
  // --- State ---
  const [stocks, setStocks] = useState<Stock[]>(INITIAL_STOCKS);
  const [selectedSymbol, setSelectedSymbol] = useState<string>(INITIAL_STOCKS[0].symbol);
  const [analysisResults, setAnalysisResults] = useState<Record<string, AIAnalysisResult>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiUsage, setApiUsage] = useState(0);

  // --- Helpers ---
  const getSelectedStock = () => stocks.find(s => s.symbol === selectedSymbol) || stocks[0];
  
  const getCurrentAnalysis = () => analysisResults[selectedSymbol] || null;

  const incrementUsage = () => {
    setApiUsage(prev => Math.min(prev + 1, DAILY_API_QUOTA));
  };

  // --- AI Logic ---
  const handleAnalyze = useCallback(async (stock: Stock) => {
    if (apiUsage >= DAILY_API_QUOTA) {
        alert("Daily API Quota Reached. Please try again tomorrow.");
        return;
    }

    incrementUsage();
    // Set loading state
    setStocks(prev => prev.map(s => s.symbol === stock.symbol ? { ...s, isAnalyzing: true } : s));
    setIsAnalyzing(true);

    const result = await fetchLiveAnalysis(stock.symbol);
    
    setIsAnalyzing(false);
    setStocks(prev => prev.map(s => s.symbol === stock.symbol ? { 
        ...s, 
        isAnalyzing: false,
        price: result?.price || s.price, 
        change: 0, 
        lastUpdated: new Date().toLocaleTimeString()
    } : s));

    if (result) {
        setAnalysisResults(prev => ({ ...prev, [stock.symbol]: result }));
    }
  }, [apiUsage]);

  // --- Search/Add Stock Logic ---
  const handleAddStock = useCallback((symbol: string) => {
    const upperSymbol = symbol.toUpperCase();
    const existing = stocks.find(s => s.symbol === upperSymbol);
    
    if (existing) return existing;

    const newStock: Stock = {
      symbol: upperSymbol,
      name: upperSymbol, // Name unknown initially
      price: 0,
      change: 0,
      changePercent: 0,
      lastUpdated: 'Never',
      volume: '-',
      index: 'EGX30' // Default assignment
    };
    
    setStocks(prev => [newStock, ...prev]);
    return newStock;
  }, [stocks]);

  return (
    <div className="min-h-screen bg-[#0B0E11] text-gray-100 font-sans flex flex-col overflow-hidden h-screen">
      {/* Header */}
      <header className="h-14 border-b border-gray-800 flex items-center justify-between px-6 bg-crypto-card shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-thndr-blue p-1.5 rounded-lg">
            <Zap className="w-5 h-5 text-white" fill="currentColor" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">Tr@dePro <span className="text-gray-500">Signal Advisor</span></h1>
        </div>
        <div className="flex items-center gap-6">
            {/* API Usage Counter */}
            <div className="flex flex-col items-end">
                <div className="flex items-center gap-1 text-[10px] text-gray-400 uppercase tracking-wider mb-0.5">
                    <BarChart3 size={10} /> API Quota
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div 
                            className={`h-full transition-all duration-500 ${
                                (apiUsage / DAILY_API_QUOTA) > 0.8 ? 'bg-trade-red' : 
                                (apiUsage / DAILY_API_QUOTA) > 0.5 ? 'bg-yellow-500' : 'bg-trade-green'
                            }`}
                            style={{ width: `${(apiUsage / DAILY_API_QUOTA) * 100}%` }}
                        />
                    </div>
                    <span className={`text-xs font-mono font-bold ${apiUsage >= DAILY_API_QUOTA ? 'text-trade-red' : 'text-white'}`}>
                        {apiUsage}/{DAILY_API_QUOTA}
                    </span>
                </div>
            </div>

            <div className="bg-gray-800 px-3 py-1 rounded text-xs text-gray-400 border border-gray-700 flex items-center gap-2">
               <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
               Investing.com Feed
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex gap-4 p-4 min-h-0 overflow-hidden">
        {/* Left: Market Feed */}
        <div className="w-72 shrink-0 flex flex-col">
          <MarketFeed 
            stocks={stocks} 
            selectedSymbol={selectedSymbol}
            onSelectStock={(s) => setSelectedSymbol(s.symbol)} 
            onAnalyze={handleAnalyze}
            onAddStock={handleAddStock}
          />
        </div>

        {/* Right: Dashboard */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
           {/* Top Row: Chart & Signals */}
           <div className="flex-[2] flex gap-4 min-h-0">
              {/* Chart Area (65%) */}
              <div className="flex-[2] bg-crypto-card rounded-xl border border-gray-800 p-4 flex flex-col min-h-0 relative">
                  <StockChart 
                    data={[]} 
                    stock={getSelectedStock()} 
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
                    <span className="text-6xl font-bold text-gray-700">Tr@dePro</span>
                  </div>
              </div>

              {/* Signal Generator (35%) */}
              <div className="flex-1 min-h-0">
                <SignalGenerator 
                  analysis={getCurrentAnalysis()} 
                  isAnalyzing={isAnalyzing}
                  selectedSymbol={selectedSymbol}
                />
              </div>
           </div>
           
           {/* Bottom Row: Full Width Chat */}
           <div className="flex-[3] min-h-0">
             <AnalysisChat 
                analysis={getCurrentAnalysis()} 
                onUsage={incrementUsage}
             />
           </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-crypto-card border-t border-gray-800 py-2 px-6 text-center shrink-0">
         <p className="text-[10px] text-gray-500 flex items-center justify-center gap-2">
            <Code2 size={10} />
            Created and Developed by <span className="text-thndr-blue font-bold">Amr Kamal</span>
         </p>
      </footer>
    </div>
  );
}
