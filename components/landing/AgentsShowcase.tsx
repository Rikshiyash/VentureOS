"use client";

import React from 'react';
import AgentCard from '../ui/AgentCard';
import { Search, Calculator, AlertTriangle, Mic, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AgentsShowcase() {
  const coreAgents = [
    { icon: Search, name: "Market Research Agent", description: "TAM/SAM/SOM + real-time trends" },
    { icon: Calculator, name: "Feasibility Analyst", description: "Cost, timeline, tech stack breakdown" },
    { icon: AlertTriangle, name: "Risk Assessor", description: "Legal, market, and technical risk matrix" },
    { icon: Mic, name: "Pitch Coach", description: "10-slide deck + jury Q&A prep" },
    { icon: Trophy, name: "Competitor Intel", description: "SWOT on top 3 rivals + moat gaps" }
  ];

  const additionalAgents = [
    "Investment Planner", "Burn Rate Calculator", "Go-To-Market Strategist",
    "Regulatory Compliance", "SEO Analyzer", "Pricing Strategist", 
    "User Persona Builder", "Revenue Forecaster", "Team Skill Gap Analyzer",
    "Vendor Scout", "Brand Identity Generator", "Copywriting Assistant",
    "Legal Entity Recommender", "Cloud Architect", "MVP Feature Prioritizer"
  ];

  return (
    <section id="agents" className="py-24 bg-[var(--color-venture-dark-bg)] text-white relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-4xl opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--color-venture-green)_0%,_transparent_70%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="text-center mb-16">
          <p className="text-[var(--color-venture-green)] font-bold tracking-widest uppercase text-sm mb-4">
            What's Inside
          </p>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            10+ Specialized AI Agents
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Every agent runs in parallel, returns live data, and contributes to your full venture report.
          </p>
        </div>

        {/* Core Agents Grid */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-12"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.1 }
            }
          }}
        >
          {coreAgents.map((agent, idx) => (
            <motion.div key={idx} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
              <AgentCard 
                icon={agent.icon} 
                name={agent.name} 
                description={agent.description} 
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Additional Features Grid */}
        <div className="flex flex-wrap justify-center gap-3">
          {additionalAgents.map((agent, idx) => (
            <div 
              key={idx} 
              className="bg-[var(--color-venture-green)]/10 text-green-400 border border-[var(--color-venture-green)]/20 rounded-full px-4 py-2 text-sm font-medium hover:bg-[var(--color-venture-green)]/20 hover:border-[var(--color-venture-green)]/40 transition-colors cursor-default"
            >
              {agent}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
