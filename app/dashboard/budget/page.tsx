"use client";

import { useState } from "react";
import { useVentureStore } from "@/store/ventureStore";
import { useAgentStream } from "@/hooks/useAgentStream";
import { UserPlus, Lightbulb, PieChart } from "lucide-react";

export default function BudgetPlannerPage() {
  const { budget, agentResults, currentIdea, sessionId, startupType, founderStage, targetCountries, updateAgentResult } = useVentureStore();
  const [isGenerating, setIsGenerating] = useState(false);
  
  const burnData = agentResults["Burn Rate Agent"]?.data;
  const teamData = agentResults["Team Recommender"]?.data;
  
  const monthlyBurn = burnData?.monthly_burn || budget / 12;
  const runway = burnData?.runway_months || 12;

  // Dynamic Allocation from Burn Rate Agent
  const allocations = burnData?.allocations?.map((a: any) => {
    const colorMap: Record<string, string> = {
      "Engineering & Product": "bg-[#15803D]",
      "Marketing & GTM": "bg-[#22C55E]",
      "Operations": "bg-[#86EFAC]",
      "Legal": "bg-[#FDE68A]",
      "Buffer": "bg-gray-200",
    };
    return {
      cat: a.category,
      pct: a.percentage,
      color: colorMap[a.category] || "bg-gray-200",
    };
  }) ?? [
    { cat: "Engineering & Product", pct: 40, color: "bg-[#15803D]" },
    { cat: "Marketing & GTM", pct: 20, color: "bg-[#22C55E]" },
    { cat: "Operations", pct: 15, color: "bg-[#86EFAC]" },
    { cat: "Legal", pct: 10, color: "bg-[#FDE68A]" },
    { cat: "Buffer", pct: 15, color: "bg-gray-200" },
  ];

  // CSS Conic Gradient string for Donut
  let currentAngle = 0;
  const gradientStops = allocations.map((a: any) => {
    const start = currentAngle;
    const end = currentAngle + (a.pct / 100) * 360;
    currentAngle = end;
    const colorHex = a.color === "bg-[#15803D]" ? "#15803D" : 
                     a.color === "bg-[#22C55E]" ? "#22C55E" :
                     a.color === "bg-[#86EFAC]" ? "#86EFAC" :
                     a.color === "bg-[#FDE68A]" ? "#FDE68A" : "#E5E7EB";
    return `${colorHex} ${start}deg ${end}deg`;
  }).join(", ");

  // Dynamic team roles from Team Recommender Agent
  const firstHireTitle = teamData?.first_hire || teamData?.roles?.[0]?.title || "Full-Stack Engineer";
  const firstHireRole = teamData?.roles?.find((r: any) => r.title === firstHireTitle) || teamData?.roles?.[0] || {
    title: "Full-Stack Engineer",
    timeframe: "Month 1",
    department: "Engineering",
    salary_range: "$120k-$150k",
    description: "Critical for establishing core architecture and reaching the 90-day MVP milestone."
  };
  const teamRoles = teamData?.roles?.filter((r: any) => r.title !== firstHireTitle) ?? [];

  const hasData = burnData || teamData;

  const handleGenerate = async () => {
    if (!sessionId) {
      alert("Please run the main VentureOS analysis from the dashboard first to generate the research context!");
      return;
    }

    setIsGenerating(true);
    try {
      const onDemandBody = (agent_name: string) => JSON.stringify({
        session_id: sessionId,
        agent_name,
        // Full fallback fields so backend works even if Redis session is missing
        idea: currentIdea,
        startup_type: startupType,
        budget,
        founder_stage: founderStage,
        target_countries: targetCountries,
      });

      const fetchWithTimeout = async (url: string, body: string, timeoutMs = 90000) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            signal: controller.signal,
          });
          const json = await res.json();
          if (!res.ok) {
            throw new Error(json?.detail || `Server error ${res.status}`);
          }
          return json;
        } finally {
          clearTimeout(timer);
        }
      };

      const [burnRes, teamRes] = await Promise.all([
        fetchWithTimeout("/api/analyze/on-demand", onDemandBody("burn_rate")),
        fetchWithTimeout("/api/analyze/on-demand", onDemandBody("team_recommender")),
      ]);

      if (burnRes?.result) updateAgentResult("Burn Rate Agent", burnRes.result);
      if (teamRes?.result) updateAgentResult("Team Recommender", teamRes.result);

      if (!burnRes?.result && !teamRes?.result) {
        alert("Agents ran but returned no data. Check the backend logs.");
      }
    } catch (e: any) {
      console.error(e);
      if (e?.name === "AbortError") {
        alert("Request timed out after 90 seconds. The AI backend may be overloaded — please try again.");
      } else {
        alert(`Failed to generate planner data: ${e?.message || e}`);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  if (!hasData) {
    return (
      <div className="max-w-6xl mx-auto flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Budget & Team Planner</h1>
        <p className="text-gray-500 max-w-md">
          {currentIdea 
            ? "Ready to allocate your budget and plan your team based on your idea." 
            : "Please enter your startup idea in the dashboard first."}
        </p>
        <button
          onClick={handleGenerate}
          disabled={!currentIdea || isGenerating}
          className={`px-8 py-3 rounded-full font-bold flex items-center space-x-2 text-white transition-all shadow-lg hover:shadow-xl
            ${(!currentIdea || isGenerating) 
              ? "bg-gray-400 cursor-not-allowed" 
              : "bg-[#15803D] hover:bg-[#166534]"}`}
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Generating...</span>
            </>
          ) : (
            <>
              <Lightbulb size={20} />
              <span>Generate Planner</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Budget & Team Planner</h1>
        <div className="flex items-center space-x-6 bg-white px-6 py-2 rounded-xl border border-gray-200 shadow-sm">
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase">Total Budget</p>
            <p className="text-lg font-black text-gray-900">${budget.toLocaleString("en-US")}</p>
          </div>
          <div className="w-px h-8 bg-gray-200"></div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase">Est. Runway</p>
            <p className="text-lg font-black text-[#15803D]">{runway} Months</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Left: Budget Allocation */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center mb-6">
            <PieChart size={20} className="text-[#22C55E] mr-2" />
            Investment Allocation
          </h2>
          
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 flex-1">
            
            {/* CSS Donut Chart */}
            <div className="relative w-48 h-48 flex-shrink-0">
              <div 
                className="w-full h-full rounded-full" 
                style={{ background: `conic-gradient(${gradientStops})` }}
              ></div>
              <div className="absolute inset-4 bg-white rounded-full flex flex-col items-center justify-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Burn</span>
                <span className="text-xl font-black text-gray-800">${Math.round(monthlyBurn).toLocaleString("en-US")}/mo</span>
              </div>
            </div>

            {/* Table */}
            <div className="flex-1 w-full">
              <table className="w-full text-sm text-left">
                <tbody>
                  {allocations.map((a: any, i: number) => {
                    const amt = (budget * a.pct) / 100;
                    return (
                      <tr key={i} className="border-b border-gray-50 last:border-0">
                        <td className="py-3 flex items-center space-x-2 font-medium text-gray-700">
                          <span className={`w-3 h-3 rounded-full ${a.color}`}></span>
                          <span>{a.cat}</span>
                        </td>
                        <td className="py-3 text-gray-500">{a.pct}%</td>
                        <td className="py-3 text-right font-semibold text-gray-900">${amt.toLocaleString("en-US")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 bg-[#DCFCE7] rounded-xl p-4 border border-[#22C55E]/30">
            <h4 className="text-sm font-bold text-[#15803D] flex items-center mb-1">
              <Lightbulb size={16} className="mr-1" /> AI Rationale
            </h4>
            <p className="text-xs text-[#15803D]/80 leading-relaxed">
              {burnData?.rationale || ""}
            </p>
          </div>
        </div>

        {/* Right: Team Recommender */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center mb-6">
            <UserPlus size={20} className="text-[#22C55E] mr-2" />
            Team Builder
          </h2>

          <div className="space-y-4 flex-1 overflow-y-auto pr-2">
            
            {/* First Hire Card */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-5 shadow-lg border border-gray-700 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-[#22C55E] text-[10px] font-bold text-white px-3 py-1 rounded-bl-lg uppercase tracking-wider">
                Priority First Hire
              </div>
              <h3 className="text-white font-bold text-lg mb-1 mt-2">{firstHireRole.title}</h3>
              <p className="text-gray-400 text-sm">{firstHireRole.timeframe} • {firstHireRole.department} • {firstHireRole.salary_range}</p>
              <div className="mt-4 pt-3 border-t border-gray-700">
                <p className="text-xs text-gray-300">{firstHireRole.description}</p>
              </div>
            </div>

            {/* Other Roles */}
            {teamRoles.map((role: any, i: number) => (
              <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex justify-between items-center hover:border-gray-300 transition-colors cursor-pointer">
                <div>
                  <h3 className="font-semibold text-gray-800">{role.title}</h3>
                  <div className="flex items-center space-x-3 mt-1">
                    <span className="text-[10px] uppercase font-bold text-gray-500 bg-gray-200 px-2 py-0.5 rounded">{role.timeframe}</span>
                    <span className="text-xs text-gray-400">{role.department}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{role.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-700">{role.salary_range}</p>
                  <p className="text-[10px] text-gray-400">Market Rate</p>
                </div>
              </div>
            ))}
            
          </div>
        </div>

      </div>
    </div>
  );
}
