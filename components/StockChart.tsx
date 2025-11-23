
import React from 'react';
import { Stock } from '../types';

interface StockChartProps {
  data: any[];
  stock: Stock;
}

export const StockChart: React.FC<StockChartProps> = ({ stock }) => {
  const formatPrice = (price: number) => {
    return price < 1 ? price.toFixed(3) : price.toFixed(2);
  };

  return (
    <div className="h-full w-full flex flex-col relative z-10">
        <div className="flex items-center justify-between mb-2 px-2">
             <div className="flex items-baseline gap-3">
                 <h2 className="text-4xl font-bold text-white">
                    {stock.price > 0 ? formatPrice(stock.price) : '--.--'} 
                    <span className="text-sm text-gray-500 font-normal ml-2">EGP</span>
                 </h2>
                 <span className="text-sm text-gray-400">
                     {stock.lastUpdated !== 'Never' ? `Updated: ${stock.lastUpdated}` : 'No Data'}
                 </span>
             </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center border border-gray-800/50 bg-black/20 rounded-lg m-2">
            <div className="text-center">
                <p className="text-gray-500 text-sm mb-2">Live Chart Unavailable via Search</p>
                <p className="text-xs text-gray-600 max-w-xs mx-auto">
                    Web Search Grounding provides snapshot data. For 1-minute candle charts, please refer to your Thndr app.
                </p>
            </div>
        </div>
    </div>
  );
};
