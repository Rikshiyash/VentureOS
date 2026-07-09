import React from 'react';
import { Download, FileText, Presentation, Map } from 'lucide-react';

export default function Deliverables() {
  const deliverables = [
    {
      icon: FileText,
      title: "Venture Report PDF",
      description: "Full 10-page analysis in one downloadable document.",
      previewText: "Business Plan Overview",
      previewStyle: "bg-gray-100"
    },
    {
      icon: Presentation,
      title: "Pitch Deck PPTX",
      description: "5-slide investor-ready deck skeleton, edit-ready.",
      previewText: "Slide 1: The Problem",
      previewStyle: "bg-[var(--color-venture-dark-bg)] text-white"
    },
    {
      icon: Map,
      title: "90-Day Roadmap",
      description: "Prioritized action plan with Critical/High/Medium badges.",
      previewText: "Week 1: MVP Scoping",
      previewStyle: "bg-green-50 text-[var(--color-venture-dark)]"
    }
  ];

  return (
    <section className="py-24 bg-gray-50 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Everything You Need to Pitch and Build
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            VentureOS doesn't just give you raw data. It formats everything into industry-standard deliverables you can take straight to investors or your engineering team.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {deliverables.map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-8 border-t-4 border-t-[var(--color-venture-green)] shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col h-full">
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-[var(--color-venture-green)]">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
              </div>
              
              <p className="text-gray-600 mb-8 flex-1">
                {item.description}
              </p>

              {/* Fake Preview Area */}
              <div className={`w-full h-32 rounded-lg mb-8 flex items-center justify-center font-medium text-sm border border-gray-200 shadow-inner ${item.previewStyle}`}>
                {item.previewText}
              </div>

              <button className="w-full py-3 px-4 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-gray-50 hover:border-gray-300 transition-colors group">
                <Download className="w-4 h-4 text-gray-400 group-hover:text-[var(--color-venture-green)] transition-colors" />
                Preview Sample
              </button>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
