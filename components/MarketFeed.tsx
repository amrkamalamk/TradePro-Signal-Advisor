
import React, { useState } from 'react';
import { Stock } from '../types';
import { TrendingUp, TrendingDown, Activity, RefreshCw, Search, Plus } from 'lucide-react';

interface MarketFeedProps {
  stocks: Stock[];
  onSelectStock: (stock: Stock) => void;
  selectedSymbol: string;
  onAnalyze: (stock: Stock) => void;
  onAddStock: (symbol: string) => Stock;
}

export const MarketFeed: React.FC<MarketFeedProps> = ({ stocks, onSelectStock, selectedSymbol, onAnalyze, onAddStock }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    const stock = onAddStock(searchTerm.trim());
    setSearchTerm('');
    onSelectStock(stock);
    onAnalyze(stock);
  };

  const formatPrice = (price: number) => {
    return price < 1 ? price.toFixed(3) : price.toFixed(2);
  };

  return (
    <div className="bg-crypto-card rounded-xl p-4 border border-gray-800 h-full overflow-hidden flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Activity className="w-5 h-5 text-thndr-blue" />
          EGX Watchlist
        </h2>
      </div>

      {/* Search / Add Stock Form */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Symbol (e.g. ORAS)"
            className="w-full bg-gray-900/50 border border-gray-700 rounded-lg py-2 pl-3 pr-8 text-xs text-white focus:outline-none focus:border-thndr-blue placeholder-gray-600"
          />
          <Search size={12} className="absolute right-2.5 top-2.5 text-gray-500" />
        </div>
        <button 
          type="submit" 
          className="bg-thndr-blue hover:bg-blue-600 text-white p-2 rounded-lg transition-colors"
          title="Analyze Stock"
        >
          <Plus size={16} />
        </button>
      </form>
      
      <div className="overflow-y-auto flex-1 pr-1 space-y-2">
        {stocks.map((stock) => (
          <div
            key={stock.symbol}
            className={`p-3 rounded-lg transition-colors border group ${
              selectedSymbol === stock.symbol 
                ? 'bg-gray-800 border-thndr-blue' 
                : 'bg-crypto-accent border-transparent hover:border-gray-600'
            }`}
          >
            <div className="flex justify-between items-center cursor-pointer gap-2" onClick={() => onSelectStock(stock)}>
              {/* Left Side: Symbol & Name */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-sm">{stock.symbol}</h3>
                    <span className={`text-[9px] px-1 rounded ${stock.index === 'EGX30' ? 'bg-blue-900 text-blue-200' : 'bg-purple-900 text-purple-200'}`}>
                        {stock.index}
                    </span>
                </div>
                <p className="text-xs text-gray-400 truncate">{stock.name}</p>
              </div>

              {/* Right Side: Price & Action Button */}
              <div className="flex items-center gap-3">
                  <div className="text-right shrink-0">
                    {stock.price > 0 ? (
                      <>
                        <p className="font-mono text-white text-sm">{formatPrice(stock.price)}</p>
                        <p className={`text-[10px] font-bold flex items-center justify-end gap-1 ${stock.change >= 0 ? 'text-trade-green' : 'text-trade-red'}`}>
                          {stock.change >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                          {Math.abs(stock.changePercent).toFixed(2)}%
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-gray-600 italic">No Data</p>
                    )}
                  </div>

                  <button 
                      onClick={(e) => {
                          e.stopPropagation();
                          onAnalyze(stock);
                      }}
                      className={`p-2 rounded-md transition-all shrink-0 ${stock.isAnalyzing ? 'bg-yellow-500/20 text-yellow-500' : 'bg-gray-700 text-gray-400 hover:text-white hover:bg-thndr-blue'}`}
                      title="Scan Live Data"
                  >
                      {stock.isAnalyzing ? <RefreshCw size={14} className="animate-spin" /> : <Search size={14} />}
                  </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
