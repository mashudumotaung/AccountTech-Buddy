
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { ImageGen } from './components/ImageGen';
import { AudioGen } from './components/AudioGen';

export enum Tab {
  CHAT = 'Chat',
  IMAGE = 'Image',
  AUDIO = 'Audio'
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.CHAT);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950">
        <div className="absolute inset-0 bg-grid-white/[0.02] pointer-events-none" />
        
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-8 glass-card border-b border-slate-800 z-10">
          <h2 className="text-xl font-semibold gradient-text">{activeTab} Studio</h2>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-full border border-slate-700">
              Gemini 3 Pro Active
            </span>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-hidden relative">
          {activeTab === Tab.CHAT && <ChatWindow />}
          {activeTab === Tab.IMAGE && <ImageGen />}
          {activeTab === Tab.AUDIO && <AudioGen />}
        </div>
      </main>
    </div>
  );
};

export default App;
