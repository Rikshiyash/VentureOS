"use client";

import { useVentureStore } from "@/store/ventureStore";
import { CheckCircle2, Loader2, Circle, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function AgentFeed() {
  const { agentResults, isAnalyzing, overallProgress } = useVentureStore();
  const [expanded, setExpanded] = useState<string | null>(null);

  const agents = [
    "Research Agent",
    "Market Analysis Agent",
    "Feasibility Analyst",
    "Risk Agent",
    "Pitch Coach",
    "Competitor Intelligence",
    "Investment Planner",
    "Team Recommender",
    "Priority Ranker",
    "Burn Rate Agent",
    "MVP Planner",
    "Synthesizer Agent",
  ];

  // Derive status locally to show queued/running/done gracefully
  const sortedAgents = agents.map(name => {
    const res = agentResults[name];
    if (res) return res;
    
    // Determine if it should be running based on overall progress/state
    const isRunningNow = isAnalyzing && Object.keys(agentResults).length < agents.length;
    
    return {
      agent_name: name,
      status: isRunningNow ? "running" : "queued",
      summary: "",
      elapsed_ms: 0,
      data: null
    };
  }).filter(a => a.status !== "queued" || isAnalyzing); // Hide queued if not analyzing

  const allComplete = !isAnalyzing && Object.keys(agentResults).length > 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col h-auto max-h-[60vh] md:max-h-none md:h-[500px]">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
        <div className="flex items-center space-x-2">
          <h3 className="font-semibold text-gray-800">Agent Activity</h3>
          {isAnalyzing && (
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#15803D]"></span>
            </span>
          )}
        </div>
        <span className="text-xs font-medium text-gray-500">
          {Math.round(overallProgress * 100)}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-1 w-full bg-gray-100">
        <div 
          className="h-full bg-[#22C55E] transition-all duration-500 ease-out" 
          style={{ width: `${overallProgress * 100}%` }}
        />
      </div>

      {allComplete && (
        <div className="bg-[#DCFCE7] text-[#15803D] px-4 py-2 text-xs font-bold text-center flex items-center justify-center">
          <CheckCircle2 size={14} className="mr-1" />
          All Agents Complete
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {sortedAgents.length === 0 && !isAnalyzing && (
          <div className="h-full flex flex-col items-center justify-center text-gray-400">
            <ActivityIcon />
            <p className="mt-2 text-sm">Enter an idea to start analysis.</p>
          </div>
        )}

        {sortedAgents.map((agent) => (
          <div 
            key={agent.agent_name}
            className={cn(
              "rounded-xl border transition-all",
              agent.status === "done" ? "border-[#22C55E]/30 bg-[#F0FDF4]/30" : "border-gray-100 bg-white"
            )}
          >
            <div 
              className="p-3 flex items-center justify-between cursor-pointer"
              onClick={() => agent.status === "done" && setExpanded(expanded === agent.agent_name ? null : agent.agent_name)}
            >
              <div className="flex items-center space-x-3">
                {agent.status === "done" ? (
                  <CheckCircle2 size={18} className="text-[#22C55E]" />
                ) : agent.status === "running" ? (
                  <Loader2 size={18} className="text-[#22C55E] animate-spin" />
                ) : (
                  <Circle size={18} className="text-gray-300" />
                )}
                <span className={cn(
                  "text-sm font-medium",
                  agent.status === "queued" ? "text-gray-400" : "text-gray-800"
                )}>
                  {agent.agent_name}
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                {agent.status === "running" && (
                  <span className="text-[10px] font-bold text-[#22C55E] uppercase tracking-wider bg-[#DCFCE7] px-2 py-0.5 rounded-full">
                    Running...
                  </span>
                )}
                {agent.elapsed_ms > 0 && (
                  <span className="text-xs text-gray-400 font-mono">
                    {(agent.elapsed_ms / 1000).toFixed(1)}s
                  </span>
                )}
                {agent.status === "done" && (
                  expanded === agent.agent_name ? <ChevronUp size={16} className="text-gray-400"/> : <ChevronDown size={16} className="text-gray-400"/>
                )}
              </div>
            </div>

            {expanded === agent.agent_name && agent.summary && (
              <div className="px-10 pb-4 text-xs text-gray-600 border-t border-gray-100/50 pt-2 animate-in fade-in slide-in-from-top-2">
                {/* Typewriter effect simulation */}
                <p className="leading-relaxed border-l-2 border-[#22C55E] pl-3">
                  {agent.summary}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivityIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
    </svg>
  );
}
