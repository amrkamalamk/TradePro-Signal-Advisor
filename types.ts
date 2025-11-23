
export enum SignalType {
  BUY = 'BUY',
  SELL = 'SELL',
  WAIT = 'WAIT'
}

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
  volume: string;
  index: 'EGX30' | 'EGX70';
  isAnalyzing?: boolean;
}

export interface AIAnalysisResult {
  signal: SignalType;
  symbol: string;
  price: number;
  confidence: number;
  reason: string;
  sources?: string[];
  timestamp: number;
  technicalSummary?: string;
}
