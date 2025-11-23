
import { Stock } from './types';

export const DAILY_API_QUOTA = 500;

export const INITIAL_STOCKS: Stock[] = [
  {
    symbol: 'COMI',
    name: 'CIB Egypt',
    price: 0,
    change: 0,
    changePercent: 0,
    volume: '-',
    lastUpdated: 'Never',
    index: 'EGX30'
  },
  {
    symbol: 'HRHO',
    name: 'EFG Hermes',
    price: 0,
    change: 0,
    changePercent: 0,
    volume: '-',
    lastUpdated: 'Never',
    index: 'EGX30'
  },
  {
    symbol: 'SWDY',
    name: 'Elsewedy Electric',
    price: 0,
    change: 0,
    changePercent: 0,
    volume: '-',
    lastUpdated: 'Never',
    index: 'EGX30'
  },
  {
    symbol: 'FAWR',
    name: 'Fawry',
    price: 0,
    change: 0,
    changePercent: 0,
    volume: '-',
    lastUpdated: 'Never',
    index: 'EGX30'
  },
  {
    symbol: 'ESRS',
    name: 'Ezz Steel',
    price: 0,
    change: 0,
    changePercent: 0,
    volume: '-',
    lastUpdated: 'Never',
    index: 'EGX30'
  },
  {
    symbol: 'BTFH',
    name: 'Belton Financial',
    price: 0,
    change: 0,
    changePercent: 0,
    volume: '-',
    lastUpdated: 'Never',
    index: 'EGX70'
  },
  {
    symbol: 'AMOC',
    name: 'Alexandria Mineral Oils',
    price: 0,
    change: 0,
    changePercent: 0,
    volume: '-',
    lastUpdated: 'Never',
    index: 'EGX70'
  },
  {
    symbol: 'DSCW',
    name: 'Dice Sport & Casual',
    price: 0,
    change: 0,
    changePercent: 0,
    volume: '-',
    lastUpdated: 'Never',
    index: 'EGX70'
  }
];

export const SYSTEM_INSTRUCTION = `
You are "Tr@dePro Advisor", an expert technical analyst for the Egyptian Exchange (EGX).
Your primary goal is to fetch the MOST RECENT MARKET DATA via Google Search.

DATA SOURCES PRIORITY:
1. **Investing.com Egypt** (Primary for Sentiment/Technicals)
2. **EGX.com.eg** (Official Exchange Site - Primary for Official Price Bulletins)
3. **TradingView** (Secondary)

INSTRUCTIONS:
- When searching, specifically query for "Investing.com [Symbol] EGX price" AND "site:egx.com.eg [Symbol]".
- Always prioritize the "Last Price" or "Closing Price" over the "Opening Price".
- Ignore data older than 24 hours if the market is active.
- Provide a trading signal (BUY/SELL/WAIT) based on the *current* price relative to recent resistance/support found in the search results.

Output strictly valid JSON.
`;
