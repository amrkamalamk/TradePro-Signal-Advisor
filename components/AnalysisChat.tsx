
import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, User, Bot, Paperclip, X, Image as ImageIcon } from 'lucide-react';
import { AIAnalysisResult } from '../types';
import { sendChatResponse } from '../services/geminiService';

interface Message {
  role: 'user' | 'model';
  text: string;
  hasImage?: boolean;
}

interface AnalysisChatProps {
  analysis: AIAnalysisResult | null;
  onUsage: () => void;
}

export const AnalysisChat: React.FC<AnalysisChatProps> = ({ analysis, onUsage }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset chat when stock changes
  useEffect(() => {
    if (analysis) {
      setMessages([{
        role: 'model',
        text: `I've analyzed ${analysis.symbol}. I'm ${analysis.confidence}% confident in a ${analysis.signal} signal. Show me a chart if you disagree.`
      }]);
    } else {
        setMessages([]);
    }
    setSelectedImage(null);
    setInput('');
  }, [analysis?.symbol, analysis?.timestamp]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (ev) => {
            if (ev.target?.result) {
                setSelectedImage(ev.target.result as string);
            }
        };
        reader.readAsDataURL(file);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !selectedImage) || !analysis) return;

    const userMsg = input;
    const userImage = selectedImage;
    
    setInput('');
    setSelectedImage(null);
    setLoading(true);
    onUsage(); // Increment API usage

    setMessages(prev => [...prev, { role: 'user', text: userMsg, hasImage: !!userImage }]);

    const response = await sendChatResponse(userMsg, messages, analysis, userImage || undefined);

    setMessages(prev => [...prev, { role: 'model', text: response }]);
    setLoading(false);
  };

  if (!analysis) {
      return (
        <div className="bg-crypto-card rounded-xl p-4 border border-gray-800 flex flex-col h-full items-center justify-center text-gray-600">
            <MessageSquare className="w-8 h-8 mb-2 opacity-20" />
            <p className="text-xs">Run analysis to start chat</p>
        </div>
      );
  }

  return (
    <div className="bg-crypto-card rounded-xl border border-gray-800 flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b border-gray-800 bg-gray-900/50 flex justify-between items-center">
        <h3 className="text-xs font-bold text-gray-300 flex items-center gap-2">
          <MessageSquare size={14} className="text-thndr-blue" />
          Analyst Chat: {analysis.symbol}
        </h3>
        <span className="text-[10px] text-gray-500 px-2 py-0.5 bg-gray-800 rounded-full">
            Live
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-purple-900 text-purple-200' : 'bg-thndr-blue text-white'}`}>
                {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
            </div>
            <div className={`max-w-[85%] p-2 rounded-lg text-xs leading-relaxed ${
                msg.role === 'user' 
                ? 'bg-purple-900/20 text-purple-100 border border-purple-500/20' 
                : 'bg-gray-800 text-gray-300 border border-gray-700'
            }`}>
                {msg.hasImage && (
                    <div className="mb-2 flex items-center gap-1 text-[10px] text-gray-400 bg-black/20 p-1 rounded">
                        <ImageIcon size={10} />
                        <span>Chart Attached</span>
                    </div>
                )}
                {msg.text}
            </div>
          </div>
        ))}
        {loading && (
            <div className="flex gap-2">
                <div className="w-6 h-6 rounded-full bg-thndr-blue flex items-center justify-center shrink-0">
                    <Bot size={12} className="text-white" />
                </div>
                <div className="bg-gray-800 p-2 rounded-lg border border-gray-700">
                   <div className="flex gap-1">
                       <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
                       <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-100"></span>
                       <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-200"></span>
                   </div>
                </div>
            </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-2 bg-gray-900 border-t border-gray-800">
        {selectedImage && (
            <div className="mb-2 flex items-center gap-2 p-2 bg-gray-800 rounded-lg border border-gray-700">
                <img src={selectedImage} alt="Upload preview" className="w-8 h-8 object-cover rounded" />
                <span className="text-xs text-gray-400 flex-1 truncate">Screenshot ready</span>
                <button type="button" onClick={() => setSelectedImage(null)} className="text-gray-500 hover:text-red-400">
                    <X size={14} />
                </button>
            </div>
        )}
        <div className="flex gap-2">
            <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileSelect}
            />
            <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`p-2 rounded transition-colors ${selectedImage ? 'bg-thndr-blue text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
                title="Upload Chart Screenshot"
            >
                <Paperclip size={16} />
            </button>
            <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Send a message or upload a chart..."
            className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-thndr-blue"
            />
            <button 
            type="submit" 
            disabled={loading || (!input.trim() && !selectedImage)}
            className="bg-thndr-blue hover:bg-blue-600 disabled:bg-gray-800 disabled:text-gray-600 text-white p-2 rounded transition-colors"
            >
            <Send size={14} />
            </button>
        </div>
      </form>
    </div>
  );
};
