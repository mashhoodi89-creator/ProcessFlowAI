import React from 'react';
import { Workflow, MessageSquareText, Image as ImageIcon, Mic, BookOpen, Lightbulb, ArrowRight } from 'lucide-react';

const HelpSection: React.FC = () => {
  const sections = [
    {
      title: "Process Miner",
      icon: Workflow,
      color: "text-blue-600",
      bg: "bg-blue-100",
      description: "Convert unstructured text into professional Process Booklets with APQC classification and BPMN XML.",
      usage: [
        "Navigate to the Process Miner tab.",
        "Enter a detailed description of your business process in the text area.",
        "Click 'Generate Booklet' to start the analysis.",
        "Use 'Visualize Flow' to create a diagram or 'Read Summary' to listen to the output."
      ],
      example: "When a customer submits a support ticket, the system assigns a priority. If priority is High, alert the manager immediately. Otherwise, add to the standard queue. Once resolved, send a survey email."
    },
    {
      title: "AI Chatbot",
      icon: MessageSquareText,
      color: "text-green-600",
      bg: "bg-green-100",
      description: "Ask questions about business process management, frameworks, or general knowledge using various Gemini models.",
      usage: [
        "Select a model mode: Fast (Lite), Smart (Pro), or Grounded (Search).",
        "Type your question in the chat input.",
        "View sources for grounded answers."
      ],
      example: "What are the standard KPIs for an Order-to-Cash process according to APQC?"
    },
    {
      title: "Image Studio",
      icon: ImageIcon,
      color: "text-purple-600",
      bg: "bg-purple-100",
      description: "Generate high-fidelity visualizations of your processes or upload existing diagrams for AI analysis.",
      usage: [
        "To Generate: Describe the process flow visuals you need, select aspect ratio, and click 'Generate'.",
        "To Analyze: Upload a screenshot of a BPMN diagram or flowchart and ask questions about it."
      ],
      example: "A clean, isometric infographic showing a logistics supply chain with trucks, warehouses, and data servers."
    },
    {
      title: "Live Voice Consultant",
      icon: Mic,
      color: "text-indigo-600",
      bg: "bg-indigo-100",
      description: "Have a real-time, hands-free voice conversation with an AI consultant about your business needs.",
      usage: [
        "Ensure your microphone permissions are enabled.",
        "Click 'Start Live Session' to connect.",
        "Speak naturally. The AI will listen and respond with audio.",
        "Click 'Stop Conversation' to end the session."
      ],
      example: "I'm having trouble with my procurement workflow, can you help me optimize it?"
    }
  ];

  return (
    <div className="h-full flex flex-col p-4 md:p-8 overflow-y-auto bg-slate-50">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Help & Documentation</h2>
        <p className="text-slate-500 mt-2 text-lg">
          Learn how to maximize your productivity with ProcessFlow AI.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {sections.map((section, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4 mb-4 border-b border-slate-100 pb-4">
              <div className={`w-12 h-12 rounded-xl ${section.bg} flex items-center justify-center`}>
                <section.icon className={section.color} size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800">{section.title}</h3>
            </div>
            
            <p className="text-slate-600 mb-6 leading-relaxed">
              {section.description}
            </p>

            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <BookOpen size={16} className="text-slate-400" /> How to use
                </h4>
                <ul className="space-y-2">
                  {section.usage.map((step, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                      <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2 text-sm">
                  <Lightbulb size={16} className="text-yellow-500" /> Example Input
                </h4>
                <p className="text-slate-600 text-sm italic border-l-2 border-indigo-200 pl-3 py-1">
                  "{section.example}"
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* General Tips Card */}
        <div className="xl:col-span-2 bg-indigo-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-700 rounded-full blur-3xl opacity-20 -mr-16 -mt-16"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-bold mb-2">Need more assistance?</h3>
              <p className="text-indigo-200">
                The AI models are designed to be conversational. If you are getting unexpected results, try adding more specific context or constraints to your prompt.
              </p>
            </div>
            <div className="flex gap-4">
               <div className="bg-white/10 px-6 py-4 rounded-xl backdrop-blur-sm border border-white/10 text-center">
                  <span className="block text-2xl font-bold text-green-400">Gemini 3</span>
                  <span className="text-xs text-indigo-200 uppercase tracking-wider">Pro Model</span>
               </div>
               <div className="bg-white/10 px-6 py-4 rounded-xl backdrop-blur-sm border border-white/10 text-center">
                  <span className="block text-2xl font-bold text-purple-400">2.5</span>
                  <span className="text-xs text-indigo-200 uppercase tracking-wider">Flash Speed</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSection;