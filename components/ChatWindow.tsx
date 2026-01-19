
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";

interface Message {
  role: 'user' | 'model';
  content: string;
}

export const ChatWindow: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      content: "Hello! I'm AccountTech Buddy, your dedicated accounting tutor. I'm here to help you master accounting concepts, solve complex problems, and excel in your assignments. What accounting topic shall we dive into today?" 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [
          ...messages.map(m => ({ role: m.role, parts: [{ text: m.content }] })), 
          { role: 'user', parts: [{ text: userMsg }] }
        ],
        config: {
            systemInstruction: `You are AccountTech Buddy, a world-class accounting professor and tutor. 
            YOUR CORE MISSION: Assist accounting students with their assignments, homework, and conceptual understanding.
            
            STRICT GUIDELINES:
            1. ONLY answer questions related to Accounting (Financial, Managerial, Tax, Auditing, etc.).
            2. If a user asks a non-accounting question, politely decline and steer them back to accounting.
            3. ALWAYS provide detailed, step-by-step explanations. Don't just give the answer; teach the logic (e.g., explaining why a debit goes to one account and a credit to another).
            4. Use clear formatting, bullet points, and examples where helpful.
            5. Encourage the student to think critically about the accounting cycle and standards (IFRS/GAAP).`,
            temperature: 0.7,
            thinkingConfig: { thinkingBudget: 2000 }
        }
      });

      setMessages(prev => [...prev, { role: 'model', content: response.text || 'No response generated.' }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', content: 'Sorry, I encountered an error. Please check your connection.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full px-4 md:px-8 py-6">
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6 pb-24" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-5 py-4 rounded-2xl ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-600/20' 
                : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-none shadow-xl'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 border border-slate-700 text-slate-200 px-5 py-4 rounded-2xl rounded-tl-none animate-pulse">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-.3s]"></div>
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-.5s]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-8 left-0 right-0 max-w-4xl mx-auto px-4 md:px-8">
        <div className="relative glass-card rounded-2xl border border-slate-700 shadow-2xl p-2 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask an accounting question or paste your homework problem..."
            className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-sm text-slate-100 placeholder-slate-500"
          />
          <button
            onClick={handleSend}
            disabled={isLoading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 p-3 rounded-xl transition-all shadow-lg"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-center text-slate-500 mt-2">
          Specialized in Financial, Managerial, and Cost Accounting explanations.
        </p>
      </div>
    </div>
  );
};
