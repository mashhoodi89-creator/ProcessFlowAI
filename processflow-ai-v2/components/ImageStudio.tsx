import React, { useState, useRef, useEffect } from 'react';
import { generateImage, analyzeImage } from '../services/geminiService';
import { ImageConfigOptions } from '../types';
import { Image as ImageIcon, Upload, Wand2, Eye, Loader2, Download } from 'lucide-react';

interface ImageStudioProps {
  initialPrompt?: string;
}

const ImageStudio: React.FC<ImageStudioProps> = ({ initialPrompt }) => {
  const [activeTab, setActiveTab] = useState<'generate' | 'analyze'>('generate');
  
  // Generation State
  const [genPrompt, setGenPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [config, setConfig] = useState<ImageConfigOptions>({
    aspectRatio: '16:9',
    size: '1K'
  });

  // Analysis State
  const [analysisImage, setAnalysisImage] = useState<string | null>(null);
  const [analysisPrompt, setAnalysisPrompt] = useState('');
  const [analysisResult, setAnalysisResult] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialPrompt) {
      setGenPrompt(initialPrompt);
      setActiveTab('generate');
    }
  }, [initialPrompt]);

  const handleGenerate = async () => {
    if (!genPrompt) return;
    setIsGenerating(true);
    try {
      const base64 = await generateImage(genPrompt, config);
      setGeneratedImage(base64);
    } catch (e) {
      alert("Failed to generate image");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAnalysisImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!analysisImage) return;
    setIsAnalyzing(true);
    try {
      // Clean base64 string
      const base64Data = analysisImage.split(',')[1];
      const mimeType = analysisImage.split(';')[0].split(':')[1];
      
      const text = await analyzeImage(
        base64Data, 
        mimeType, 
        analysisPrompt || "Describe this process diagram in detail."
      );
      setAnalysisResult(text);
    } catch (e) {
      setAnalysisResult("Error analyzing image.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 p-4 md:p-6 overflow-y-auto">
      <div className="flex gap-2 md:gap-4 mb-4 md:mb-6 border-b border-slate-200 pb-2 overflow-x-auto shrink-0">
         <button
           onClick={() => setActiveTab('generate')}
           className={`pb-2 px-2 md:px-4 font-medium transition-colors border-b-2 whitespace-nowrap text-sm md:text-base ${activeTab === 'generate' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
         >
           Generate Visuals
         </button>
         <button
           onClick={() => setActiveTab('analyze')}
           className={`pb-2 px-2 md:px-4 font-medium transition-colors border-b-2 whitespace-nowrap text-sm md:text-base ${activeTab === 'analyze' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
         >
           Analyze Diagrams
         </button>
      </div>

      {activeTab === 'generate' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full min-h-0">
           {/* Settings Panel */}
           <div className="lg:col-span-1 bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                 <Wand2 size={18} className="text-purple-500" /> Studio Settings
              </h3>
              
              <div className="space-y-4 md:space-y-5">
                 <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Aspect Ratio</label>
                        <select 
                          className="w-full p-2.5 border border-slate-200 rounded-lg bg-slate-50 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                          value={config.aspectRatio}
                          onChange={(e) => setConfig({...config, aspectRatio: e.target.value as any})}
                        >
                          <option value="1:1">Square (1:1)</option>
                          <option value="4:3">Standard (4:3)</option>
                          <option value="3:4">Portrait (3:4)</option>
                          <option value="16:9">Widescreen (16:9)</option>
                          <option value="9:16">Mobile (9:16)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Resolution</label>
                        <select 
                          className="w-full p-2.5 border border-slate-200 rounded-lg bg-slate-50 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                          value={config.size}
                          onChange={(e) => setConfig({...config, size: e.target.value as any})}
                        >
                          <option value="1K">Standard (1K)</option>
                          <option value="2K">High (2K)</option>
                          <option value="4K">Ultra (4K)</option>
                        </select>
                    </div>
                 </div>

                 <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Prompt</label>
                    <textarea 
                      className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50 h-24 md:h-32 resize-none text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                      placeholder="Describe the process visualization you need..."
                      value={genPrompt}
                      onChange={(e) => setGenPrompt(e.target.value)}
                    />
                 </div>

                 <button
                   onClick={handleGenerate}
                   disabled={isGenerating || !genPrompt}
                   className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-md hover:shadow-lg text-sm md:text-base"
                 >
                   {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Wand2 size={18} />}
                   Generate Image
                 </button>
              </div>
           </div>

           {/* Preview Panel */}
           <div className="lg:col-span-2 bg-slate-900 rounded-2xl flex items-center justify-center p-4 md:p-6 relative overflow-hidden min-h-[300px] md:min-h-[400px]">
              {isGenerating ? (
                 <div className="text-white text-center z-10">
                    <Loader2 className="animate-spin mx-auto mb-4 text-purple-400" size={48} />
                    <p className="text-purple-200 text-sm md:text-base">Rendering high-fidelity visual...</p>
                 </div>
              ) : generatedImage ? (
                 <div className="relative w-full h-full flex items-center justify-center group">
                    <img src={generatedImage} alt="Generated" className="max-w-full max-h-full rounded-lg shadow-2xl object-contain" />
                    <a 
                      href={generatedImage} 
                      download="process-diagram.png" 
                      className="absolute bottom-4 right-4 bg-white text-slate-900 px-4 py-2 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 font-medium text-sm md:text-base"
                    >
                      <Download size={16} /> Download
                    </a>
                 </div>
              ) : (
                 <div className="text-slate-600 flex flex-col items-center text-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                        <ImageIcon size={32} className="opacity-50 md:w-10 md:h-10" />
                    </div>
                    <p className="text-sm md:text-base">Generated visuals will appear here</p>
                 </div>
              )}
           </div>
        </div>
      )}

      {activeTab === 'analyze' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full min-h-0">
           <div className="flex flex-col gap-4">
              <div 
                className="border-2 border-dashed border-slate-300 rounded-2xl p-6 md:p-8 flex flex-col items-center justify-center bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 transition-colors cursor-pointer h-64 md:h-80"
                onClick={() => fileInputRef.current?.click()}
              >
                 {analysisImage ? (
                    <img src={analysisImage} alt="Analysis Target" className="max-h-full object-contain shadow-sm" />
                 ) : (
                    <>
                      <div className="w-12 h-12 md:w-16 md:h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <Upload size={24} className="text-slate-400 md:w-8 md:h-8" />
                      </div>
                      <p className="text-slate-600 font-medium text-sm md:text-base">Click to upload Diagram</p>
                      <p className="text-slate-400 text-xs md:text-sm mt-2">Supports JPG, PNG</p>
                    </>
                 )}
                 <input 
                   type="file" 
                   ref={fileInputRef} 
                   onChange={handleFileUpload} 
                   className="hidden" 
                   accept="image/*"
                 />
              </div>
              
              <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-200 shadow-sm">
                 <input 
                   type="text" 
                   className="w-full p-3 border border-slate-200 rounded-lg outline-none mb-4 text-sm focus:ring-2 focus:ring-blue-500"
                   placeholder="Ask a question about this diagram..."
                   value={analysisPrompt}
                   onChange={(e) => setAnalysisPrompt(e.target.value)}
                 />
                 <button
                   onClick={handleAnalyze}
                   disabled={isAnalyzing || !analysisImage}
                   className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-md text-sm md:text-base"
                 >
                   {isAnalyzing ? <Loader2 className="animate-spin" size={18} /> : <Eye size={18} />}
                   Analyze Diagram
                 </button>
              </div>
           </div>

           <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200 overflow-y-auto min-h-[300px]">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 pb-4 border-b border-slate-100 text-sm md:text-base">
                 <Eye size={20} className="text-blue-500" /> Analysis Result
              </h3>
              {analysisResult ? (
                 <div className="prose prose-sm prose-slate max-w-none">
                    <div className="whitespace-pre-wrap">{analysisResult}</div>
                 </div>
              ) : (
                 <div className="flex flex-col items-center justify-center h-48 md:h-64 text-slate-400 italic">
                    <p className="text-sm md:text-base">Analysis insights will appear here...</p>
                 </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};

export default ImageStudio;