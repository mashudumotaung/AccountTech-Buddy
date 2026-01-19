
import React, { useState } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";

export const AudioGen: React.FC = () => {
  const [text, setText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voice, setVoice] = useState('Kore');

  const voices = [
    { name: 'Kore', desc: 'Energetic & Professional' },
    { name: 'Puck', desc: 'Warm & Friendly' },
    { name: 'Zephyr', desc: 'Smooth & Calm' },
    { name: 'Charon', desc: 'Deep & Authoritative' }
  ];

  const generateSpeech = async () => {
    if (!text.trim() || isSpeaking) return;
    setIsSpeaking(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Speak this: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const binaryString = atob(base64Audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const dataInt16 = new Int16Array(bytes.buffer);
        const buffer = audioContext.createBuffer(1, dataInt16.length, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < dataInt16.length; i++) {
          channelData[i] = dataInt16[i] / 32768.0;
        }

        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.onended = () => setIsSpeaking(false);
        source.start();
      }
    } catch (error) {
      console.error(error);
      setIsSpeaking(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-8 max-w-4xl mx-auto w-full gap-8">
      <div className="glass-card rounded-3xl p-8 space-y-8">
        <div className="space-y-4">
          <label className="text-lg font-semibold text-slate-200 block">Text to Speak</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter the text you want Lumina to read aloud..."
            className="w-full h-48 bg-slate-900/50 border border-slate-700 rounded-2xl p-6 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-rose-500 outline-none resize-none transition-all text-lg"
          />
        </div>

        <div className="space-y-4">
          <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider block">Select Voice Profile</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {voices.map(v => (
              <button
                key={v.name}
                onClick={() => setVoice(v.name)}
                className={`flex flex-col items-center p-4 rounded-xl border transition-all ${
                  voice === v.name
                    ? 'bg-rose-600/10 border-rose-500 text-rose-500 ring-1 ring-rose-500'
                    : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <span className="font-bold">{v.name}</span>
                <span className="text-[10px] opacity-60 mt-1">{v.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={generateSpeech}
          disabled={isSpeaking || !text.trim()}
          className="w-full py-5 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold rounded-2xl shadow-xl shadow-rose-600/20 disabled:opacity-50 transition-all flex items-center justify-center gap-3 text-lg"
        >
          {isSpeaking ? (
            <>
              <div className="flex gap-1">
                <div className="w-1.5 h-6 bg-white animate-[pulse_0.6s_infinite] rounded-full"></div>
                <div className="w-1.5 h-8 bg-white animate-[pulse_0.4s_infinite] rounded-full"></div>
                <div className="w-1.5 h-5 bg-white animate-[pulse_0.7s_infinite] rounded-full"></div>
              </div>
              Synthesizing...
            </>
          ) : (
            <>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Convert to Speech
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-indigo-600/10 border border-indigo-500/20">
          <p className="text-xs font-bold text-indigo-400 uppercase mb-2">Sample Rate</p>
          <p className="text-xl font-semibold">24.0 kHz</p>
        </div>
        <div className="p-6 rounded-2xl bg-rose-600/10 border border-rose-500/20">
          <p className="text-xs font-bold text-rose-400 uppercase mb-2">Encoding</p>
          <p className="text-xl font-semibold">Linear PCM</p>
        </div>
        <div className="p-6 rounded-2xl bg-emerald-600/10 border border-emerald-500/20">
          <p className="text-xs font-bold text-emerald-400 uppercase mb-2">Latency</p>
          <p className="text-xl font-semibold">~400ms</p>
        </div>
      </div>
    </div>
  );
};
