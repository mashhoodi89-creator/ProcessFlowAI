import React, { useState, useRef, useEffect } from 'react';
import { generateText, generateWithSearch } from '../services/geminiService';
import { ModelType, ChatMessage } from '../types';
import { Send, Search, Zap, Sparkles, Bot, User, ExternalLink, Loader2 } from 'lucide-react';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelType>(ModelType.SEARCH);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      let content = '';
      let sources: { title: string; uri: string }[] | undefined;

      if (selectedModel === ModelType.SEARCH) {
        const result = await generateWithSearch(userMsg.content);
        content = result.text || "I found some information.";
        sources = result.sources;
      } else {
        // Fast or Smart
        content = await generateText(
          userMsg.content, 
          selectedModel,
          "You are a helpful AI assistant for a business process app."
        ) || "";
      }

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: content,
        timestamp: Date.now(),
        sources: sources
      };

      setMessages(prev => [...prev, botMsg]);

    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        content: "Sorry, I encountered an error processing your request.",
        timestamp: Date.now()
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="p-4 md:p-6 border-b border-slate-200 bg-white shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div>
           <h2 className="text-xl md:text-2xl font-bold text-slate-800">AI Chat Assistant</h2>
           <p className="text-slate-500 text-xs md:text-sm">Ask about process frameworks, best practices, or general queries.</p>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-lg w-full md:w-auto overflow-x-auto no-scrollbar">
           <button 
             onClick={() => setSelectedModel(ModelType.FAST)}
             className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all whitespace-nowrap ${selectedModel === ModelType.FAST ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             <Zap size={14} /> Fast (Lite)
           </button>
           <button 
             onClick={() => setSelectedModel(ModelType.SMART)}
             className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all whitespace-nowrap ${selectedModel === ModelType.SMART ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             <Sparkles size={14} /> Smart (Pro)
           </button>
           <button 
             onClick={() => setSelectedModel(ModelType.SEARCH)}
             className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all whitespace-nowrap ${selectedModel === ModelType.SEARCH ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             <Search size={14} /> Grounded (Search)
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 md:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-200' : 'bg-indigo-100 text-indigo-600'}`}>
              {msg.role === 'user' ? <User size={18} className="text-slate-500" /> : <Bot size={18} />}
            </div>
            <div className={`max-w-[85%] md:max-w-[80%] rounded-2xl p-3 md:p-4 text-sm md:text-base ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-700 shadow-sm'}`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>
              
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1">
                    <Search size={12} /> Sources
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {msg.sources.map((source, idx) => (
                      <a 
                        key={idx} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs bg-slate-50 text-blue-600 px-2 py-1 rounded border border-slate-100 flex items-center gap-1 hover:underline"
                      >
                        {source.title} <ExternalLink size={10} />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
               <Loader2 className="animate-spin text-indigo-600" size={18} />
            </div>
            <div className="bg-white border border-slate-200 p-3 md:p-4 rounded-2xl shadow-sm text-slate-500 text-sm italic">
               Reasoning...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 md:p-4 bg-white border-t border-slate-200 shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="flex-1 p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm md:text-base"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input}
            className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl disabled:opacity-50 transition-colors shrink-0"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;