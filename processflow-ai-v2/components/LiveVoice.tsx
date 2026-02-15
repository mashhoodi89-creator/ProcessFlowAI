
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Mic, MicOff, Activity } from 'lucide-react';
import { float32ToPCM16Base64, decodeAudioData, base64ToUint8Array } from '../utils/audioUtils';

const LiveVoice: React.FC = () => {
  const [connected, setConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sessionRef = useRef<any>(null); 
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const log = (msg: string) => setLogs(prev => [...prev.slice(-4), msg]);

  const startSession = async () => {
    try {
      log("Initializing Live API...");
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Audio Setup
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextRef.current = audioCtx;
      
      const inputSource = audioCtx.createMediaStreamSource(stream);
      inputSourceRef.current = inputSource;

      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            log("Connected to Gemini Live");
            setConnected(true);

            processor.onaudioprocess = (e) => {
               const inputData = e.inputBuffer.getChannelData(0);
               const base64Data = float32ToPCM16Base64(inputData);
               
               sessionPromise.then(session => {
                  session.sendRealtimeInput({
                    media: {
                      mimeType: 'audio/pcm;rate=16000',
                      data: base64Data
                    }
                  });
               });
            };

            inputSource.connect(processor);
            processor.connect(audioCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
               setIsSpeaking(true);
               
               // Use utility to convert base64 to bytes
               const audioBytes = base64ToUint8Array(audioData);
               const audioBuffer = await decodeAudioData(
                 audioBytes,
                 outputCtx,
                 24000
               );

               nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);

               const source = outputCtx.createBufferSource();
               source.buffer = audioBuffer;
               source.connect(outputCtx.destination);
               
               source.onended = () => {
                 sourcesRef.current.delete(source);
                 if(sourcesRef.current.size === 0) setIsSpeaking(false);
               };
               
               source.start(nextStartTimeRef.current);
               nextStartTimeRef.current += audioBuffer.duration;
               sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
               log("Interrupted");
               sourcesRef.current.forEach(src => src.stop());
               sourcesRef.current.clear();
               nextStartTimeRef.current = 0;
               setIsSpeaking(false);
            }
          },
          onclose: () => {
            log("Session Closed");
            setConnected(false);
          },
          onerror: (e) => {
            log("Session Error");
            console.error(e);
            setConnected(false);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: "You are a professional Business Process Consultant. You help users analyze business processes, suggest APQC frameworks, and identify bottlenecks in a friendly, conversational manner."
        }
      });
      
      sessionRef.current = sessionPromise;

    } catch (e) {
      console.error(e);
      log("Failed to start session");
    }
  };

  const stopSession = () => {
    if (processorRef.current) {
       processorRef.current.disconnect();
       processorRef.current.onaudioprocess = null;
    }
    if (inputSourceRef.current) {
       inputSourceRef.current.disconnect();
    }
    if (audioContextRef.current) {
       audioContextRef.current.close();
    }
    setConnected(false);
    setIsSpeaking(false);
    log("Stopped");
  };

  useEffect(() => {
    return () => {
       stopSession();
    };
  }, []);

  return (
    <div className="h-full flex flex-col items-center justify-center p-4 md:p-8 bg-gradient-to-br from-slate-900 to-indigo-950 text-white relative overflow-hidden">
      
      {isSpeaking && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-48 h-48 md:w-64 md:h-64 bg-indigo-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="w-64 h-64 md:w-96 md:h-96 bg-blue-500 rounded-full mix-blend-screen filter blur-3xl opacity-10 animate-pulse delay-75"></div>
        </div>
      )}

      <div className="z-10 flex flex-col items-center gap-6 md:gap-8 max-w-lg w-full">
        <div className="text-center">
           <h2 className="text-2xl md:text-4xl font-bold mb-2 tracking-tight">Live Voice Consultant</h2>
           <p className="text-sm md:text-base text-indigo-200">Discuss APQC frameworks and process logic in real-time.</p>
        </div>

        <div className={`relative w-36 h-36 md:w-48 md:h-48 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${connected ? 'border-indigo-400 bg-indigo-900/30 shadow-[0_0_50px_rgba(99,102,241,0.3)]' : 'border-slate-700 bg-slate-800'}`}>
           {connected ? (
             <Activity size={60} className={`text-indigo-400 md:w-20 md:h-20 ${isSpeaking ? 'animate-bounce' : ''}`} />
           ) : (
             <MicOff size={60} className="text-slate-500 md:w-20 md:h-20" />
           )}
        </div>

        <button
          onClick={connected ? stopSession : startSession}
          className={`px-6 py-3 md:px-8 md:py-4 rounded-full font-bold text-base md:text-lg flex items-center gap-3 transition-all transform hover:scale-105 shadow-xl ${
            connected 
            ? 'bg-red-500 hover:bg-red-600 shadow-red-900/50' 
            : 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-900/50'
          }`}
        >
          {connected ? (
            <>Stop Conversation</>
          ) : (
            <><Mic size={20} className="md:w-6 md:h-6" /> Start Live Session</>
          )}
        </button>
        
        <div className="h-24 md:h-32 w-full bg-black/40 rounded-xl p-3 md:p-4 font-mono text-[10px] md:text-xs text-green-400 overflow-y-auto border border-white/10 shadow-inner">
          {logs.length === 0 && <span className="text-slate-500 opacity-50">System logs will appear here...</span>}
          {logs.map((l, i) => <div key={i}>{'>'} {l}</div>)}
        </div>
      </div>
    </div>
  );
};

export default LiveVoice;
