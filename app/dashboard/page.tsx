"use client";

import { useState, useEffect, useRef } from "react";
import { useVentureStore } from "@/store/ventureStore";
import { useAgentStream } from "@/hooks/useAgentStream";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { AgentFeed } from "@/components/dashboard/AgentFeed";
import { PriorityActions } from "@/components/dashboard/PriorityActions";

export default function DashboardOverview() {
  const {
    currentIdea,
    startupName,
    problemStatement,
    startupType,
    budget,
    founderStage,
    targetCountries,
    setIdea,
    setStartupName,
    setProblemStatement,
    setStartupType,
    setBudget,
    setFounderStage,
    setTargetCountries,
    isAnalyzing,
    agentResults
  } = useVentureStore();
  
  const { startAnalysis } = useAgentStream();

  const handleAnalyze = () => {
    if (!currentIdea.trim()) return;
    startAnalysis();
  };

  const [isCountriesDropdownOpen, setIsCountriesDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCountriesDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  let countriesLabel = "Countries ▾";
  if (targetCountries.length === 1) {
    countriesLabel = `${targetCountries[0]} ▾`;
  } else if (targetCountries.length === 2) {
    countriesLabel = `${targetCountries.join(", ")} ▾`;
  } else if (targetCountries.length > 2) {
    countriesLabel = `${targetCountries.length} countries selected ▾`;
  }

  const startupTypes = ["SaaS", "Marketplace", "Fintech", "AI", "D2C", "Deep Tech"];
  const allCountries = [
    "India", "USA", "UK", "UAE", "Singapore", "Germany",
    "Brazil", "Nigeria", "Indonesia", "Canada", "Australia", "France",
  ];

  const toggleCountry = (country: string) => {
    if (targetCountries.includes(country)) {
      setTargetCountries(targetCountries.filter((c) => c !== country));
    } else {
      setTargetCountries([...targetCountries, country]);
    }
  };

  // Derived metrics from agent results
  const market = agentResults["Market Analysis Agent"]?.data;
  const risk = agentResults["Risk Agent"]?.data;
  const burn = agentResults["Burn Rate Agent"]?.data;
  const mvp = agentResults["Feasibility Analyst"]?.data;

  const tamValue = market?.tam_millions != null ? `$${market.tam_millions}M` : "$—";
  // Risk Agent score: 100 = safest (lowest risk). Thresholds are correctly inverted.
  const riskValue = risk?.overall_risk_score != null
    ? (risk.overall_risk_score >= 70 ? "Low" : risk.overall_risk_score >= 40 ? "Medium" : "High")
    : "—";
  const burnValue = burn?.monthly_burn ? `$${burn.monthly_burn.toLocaleString("en-US")}` : "$—";
  const mvpValue = mvp?.development_timeline_months ? `${Math.round(mvp.development_timeline_months * 30)} Days` : "—";

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Input Panel Form */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-6 shadow-sm space-y-4">
        
        {/* Row 1: Startup Name & Problem */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Startup Name</label>
            <input
              type="text"
              value={startupName}
              onChange={(e) => setStartupName(e.target.value)}
              placeholder="e.g. Acme Corp"
              className="w-full text-base p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#22C55E] focus:border-[#22C55E] outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Problem you want to solve</label>
            <input
              type="text"
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              placeholder="e.g. SMBs struggle with manual invoicing"
              className="w-full text-base p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#22C55E] focus:border-[#22C55E] outline-none transition-all"
            />
          </div>
        </div>
        
        {/* Row 2: Solution textarea */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Describe your solution / idea</label>
          <textarea
            value={currentIdea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="Describe how your startup solves the problem in plain English..."
            className="w-full text-base p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#22C55E] focus:border-[#22C55E] outline-none transition-all resize-none h-24"
          />
        </div>
        
        {/* Row 3: Filter groups in a 3-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
          
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Founder Stage</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFounderStage("student")}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  founderStage === "student"
                    ? "bg-[#DCFCE7] text-[#15803D] border-[#22C55E]"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                }`}
              >
                🎓 Student
              </button>
              <button
                onClick={() => setFounderStage("early_startup")}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  founderStage === "early_startup"
                    ? "bg-[#DCFCE7] text-[#15803D] border-[#22C55E]"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                }`}
              >
                🚀 Early Startup
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Company Type</label>
            <div className="flex flex-wrap gap-2">
              {startupTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => setStartupType(type)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    startupType === type
                      ? "bg-[#DCFCE7] text-[#15803D] border-[#22C55E]"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 relative" ref={dropdownRef}>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Target Countries</label>
            <button
              onClick={() => setIsCountriesDropdownOpen(!isCountriesDropdownOpen)}
              className="w-full px-4 py-2 text-sm font-medium text-left bg-white border border-gray-200 rounded-lg hover:bg-gray-50 flex justify-between items-center transition-colors"
            >
              <span className="truncate mr-2">{countriesLabel}</span>
            </button>
            
            {isCountriesDropdownOpen && (
              <div className="absolute z-10 w-full min-w-[200px] mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-[250px] overflow-y-auto">
                <div className="p-2 space-y-1">
                  {allCountries.map((country) => (
                    <button
                      key={country}
                      onClick={() => {
                        toggleCountry(country);
                        // Optional: close dropdown on single select if desired, but for multi-select better to keep open
                      }}
                      className={`w-full text-left px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                        targetCountries.includes(country)
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {country}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {targetCountries.length === 0 && (
              <p className="text-xs text-red-500 mt-1">Select at least one country.</p>
            )}
          </div>
        </div>

        {/* Row 4: Funds and Analyze Button */}
        <div className="flex flex-col md:flex-row md:items-end gap-4 pt-4 border-t border-gray-100">
          <div className="flex-1 space-y-2 max-w-sm">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Available Funds ($)</label>
            <input
              type="number"
              min="0"
              value={budget || ""}
              onChange={(e) => setBudget(Number(e.target.value))}
              placeholder="e.g. 50000"
              className="w-full text-base h-12 px-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#22C55E] focus:border-[#22C55E] outline-none transition-all"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !currentIdea.trim() || !startupName.trim() || !problemStatement.trim() || targetCountries.length === 0}
            className={`w-full md:w-auto h-12 px-8 rounded-xl font-bold transition-all flex items-center justify-center ${
              isAnalyzing || !currentIdea.trim() || !startupName.trim() || !problemStatement.trim() || targetCountries.length === 0
                ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                : "bg-gradient-to-r from-[#22C55E] to-[#15803D] text-white hover:opacity-90 hover:shadow-lg"
            }`}
          >
            {isAnalyzing ? "Analyzing..." : "Analyze with AI →"}
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard 
          title="💰 TAM" 
          value={tamValue} 
          subtitle="Total Addressable Market" 
          trend="up" 
        />
        <MetricCard 
          title="⚠️ Risk Level" 
          value={riskValue} 
          subtitle={risk?.overall_risk_score != null ? `Score: ${risk.overall_risk_score}/100 (100 = safest)` : "across 10 risk factors"} 
          trend="neutral" 
          badge={riskValue !== "—" ? riskValue : undefined} 
        />
        <MetricCard 
          title="🔥 Monthly Burn" 
          value={burnValue} 
          subtitle={burn ? `Runway: ${burn.runway_months} months` : "Estimated operations"} 
          trend="down" 
        />
        <MetricCard 
          title="📅 MVP ETA" 
          value={mvpValue} 
          subtitle={mvp ? `Cost: $${mvp.estimated_cost_usd?.toLocaleString("en-US")} · Risk: ${mvp.risk_level || "—"}` : "Based on tech stack analysis"} 
          trend="neutral" 
        />
      </div>

      {/* Bottom Split */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <AgentFeed />
        </div>
        <div className="lg:col-span-2">
          <PriorityActions />
        </div>
      </div>

    </div>
  );
}
