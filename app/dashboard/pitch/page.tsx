"use client";

import { useVentureStore } from "@/store/ventureStore";
import { Edit3, Play, Download, Mic2, HelpCircle } from "lucide-react";
import { useState } from "react";

export default function PitchCoachPage() {
  const { agentResults, isAnalyzing } = useVentureStore();
  const pitchData = agentResults["Pitch Coach"]?.data;
  
  if (!pitchData && !isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-4">
        <div className="p-6 bg-gray-50 rounded-full">
          <Mic2 size={40} className="text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">No Pitch Deck Yet</h2>
        <p className="text-gray-500 max-w-md">
          Head over to the Overview page and submit a startup idea to generate your pitch deck.
        </p>
      </div>
    );
  }
  
  const [pitchDuration, setPitchDuration] = useState<30 | 60>(30);

  const elevator = pitchData?.elevator_pitch || "We are building an AI-powered SaaS that helps users automate workflows to save time and reduce costs, targeted at mid-market enterprises.";
  
  const questions = [
    { q: "How do you acquire your first 100 customers?", a: "Direct outbound to our waitlist and targeted LinkedIn outreach." },
    { q: "What stops Google from building this?", a: "Our proprietary dataset and vertical integration." },
    { q: "What's the rationale behind your pricing?", a: "Value-based pricing mapped to hours saved per user." },
    { q: "When do you hit profitability?", a: "Month 14, based on conservative growth estimates." },
    { q: "Why are you the right team?", a: "Combined 15 years experience in this specific domain." }
  ];

  const defaultSlides = [
    { title: "The Problem", content: "Current solutions are too slow and expensive." },
    { title: "Our Solution", content: "AI automation reducing time by 10x." },
    { title: "Market Size", content: "$420M TAM in North America." },
    { title: "Product Demo", content: "Core loop showing time-to-value." },
    { title: "Business Model", content: "$49/mo per seat SaaS." },
    { title: "Traction", content: "1,200 waitlist signups." },
    { title: "Competition", content: "Legacy players lack AI native capabilities." },
    { title: "Team", content: "Ex-Google engineers." },
    { title: "Financials", content: "$250k seed round ask." },
    { title: "Contact", content: "founder@ventureos.app" }
  ];

  const slides = pitchData?.slides || defaultSlides;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Pitch Coach</h1>
        <div className="flex items-center space-x-3">
          <span className="text-sm font-semibold text-gray-500">Coach Score:</span>
          <span className="text-xl font-black text-[#22C55E]">{pitchData?.pitch_score || 85} / 100</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: 10-Slide Deck Outline */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 h-[700px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Deck Outline</h2>
            <button className="text-sm text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-md font-medium hover:bg-[#bbf7d0] transition-colors flex items-center">
              <Download size={14} className="mr-1" /> Export PPTX
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-4">
            {slides.map((slide: any, i: number) => (
              <div key={i} className="flex space-x-4 p-4 rounded-xl border border-gray-100 hover:border-[#22C55E]/40 hover:shadow-sm transition-all group bg-gray-50/50">
                <div className="text-2xl font-black text-gray-200 w-10">
                  {(i + 1).toString().padStart(2, '0')}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-gray-800">{slide.title}</h4>
                    <button className="text-gray-400 hover:text-[#22C55E] opacity-0 group-hover:opacity-100 transition-opacity">
                      <Edit3 size={16} />
                    </button>
                  </div>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                    {slide.content || (slide.bullets ? slide.bullets.join(", ") : "")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Elevator Pitch & Q&A */}
        <div className="space-y-6">
          
          {/* Elevator Pitch Generator */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Mic2 size={20} className="text-[#22C55E] mr-2" />
                Elevator Pitch
              </h2>
              <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                <button 
                  onClick={() => setPitchDuration(30)}
                  className={`px-3 py-1 text-xs font-medium rounded-md ${pitchDuration === 30 ? "bg-white shadow text-gray-800" : "text-gray-500"}`}
                >
                  30s
                </button>
                <button 
                  onClick={() => setPitchDuration(60)}
                  className={`px-3 py-1 text-xs font-medium rounded-md ${pitchDuration === 60 ? "bg-white shadow text-gray-800" : "text-gray-500"}`}
                >
                  60s
                </button>
              </div>
            </div>
            
            <textarea 
              readOnly 
              value={elevator} 
              className="w-full h-32 p-4 bg-[#F9FAFB] border border-gray-100 rounded-xl text-gray-700 text-sm leading-relaxed resize-none focus:outline-none"
            />
            
            <div className="mt-4 flex justify-end">
              <button className="flex items-center text-sm font-medium text-[#15803D] hover:text-[#22C55E] transition-colors">
                <Play size={16} className="mr-1" /> Regenerate
              </button>
            </div>
          </div>

          {/* Jury Q&A Prep */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 flex-1">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center mb-4">
              <HelpCircle size={20} className="text-orange-500 mr-2" />
              Jury Q&A Prep
            </h2>
            
            <div className="space-y-3 overflow-y-auto max-h-[300px] pr-2">
              {questions.map((q, i) => (
                <details key={i} className="group border border-gray-100 rounded-xl bg-gray-50/50 open:bg-white open:border-[#22C55E]/30 transition-colors">
                  <summary className="p-4 font-medium text-sm text-gray-800 cursor-pointer list-none flex justify-between items-center">
                    {q.q}
                    <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <div className="px-4 pb-4 text-sm text-gray-600 border-t border-gray-50 pt-3">
                    <strong className="text-gray-900 block mb-1">Suggested Answer:</strong>
                    {q.a}
                  </div>
                </details>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
