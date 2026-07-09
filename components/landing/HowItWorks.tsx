import React from 'react';
import { Lightbulb, Cpu, Rocket, ArrowRight } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: Lightbulb,
      title: "Type Your Idea",
      description: "Just paste a rough description of your startup idea. No formal business plan required."
    },
    {
      number: "02",
      icon: Cpu,
      title: "Agents Analyze Everything",
      description: "10+ specialized AI agents parallel-process your idea for market size, risks, costs, and feasibility."
    },
    {
      number: "03",
      icon: Rocket,
      title: "Get Your Venture Report",
      description: "Receive a comprehensive dashboard, a 10-page PDF report, and a ready-to-present pitch deck."
    }
  ];

  return (
    <section id="how-it-works" className="py-24 bg-gray-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-green-100 text-[var(--color-venture-dark)] text-xs font-bold tracking-widest uppercase mb-4">
            The Process
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">
            From Idea to Investor-Ready in 3 Steps
          </h2>
        </div>

        {/* Steps Grid */}
        <div className="relative grid md:grid-cols-3 gap-8">
          
          {/* Connecting Arrows (Desktop only) */}
          <div className="hidden md:block absolute top-1/2 left-[20%] right-[20%] h-0.5 bg-gray-200 -translate-y-1/2 z-0" />
          
          {steps.map((step, idx) => (
            <div key={idx} className="relative z-10">
              {idx < steps.length - 1 && (
                <div className="hidden md:flex absolute -right-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full border border-gray-100 items-center justify-center z-20 text-gray-400">
                  <ArrowRight className="w-5 h-5" />
                </div>
              )}
              
              <div className="bg-white border border-gray-100 rounded-2xl p-8 h-full transition-all duration-300 hover:shadow-xl hover:border-green-200 hover:-translate-y-1 group relative overflow-hidden">
                
                {/* Watermark Number */}
                <div className="absolute top-2 right-4 text-[80px] font-black text-[var(--color-venture-green)] opacity-5 select-none pointer-events-none group-hover:opacity-10 transition-opacity">
                  {step.number}
                </div>

                {/* Icon */}
                <div className="w-14 h-14 bg-green-50 text-[var(--color-venture-green)] rounded-xl flex items-center justify-center mb-6 group-hover:bg-[var(--color-venture-green)] group-hover:text-white transition-colors duration-300">
                  <step.icon className="w-7 h-7" />
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
