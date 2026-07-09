"use client";

import { useVentureStore } from "@/store/ventureStore";
import { ShieldAlert, AlertTriangle, ArrowRight, TrendingUp, TrendingDown, CheckCircle, Edit3, X, ExternalLink, Activity } from "lucide-react";
import React, { useState, useEffect, useMemo } from "react";
import { cn } from "@/lib/utils";

// Helper for dynamic radar points
const calculateRadarPoints = (data: number[], maxVal = 10, radius = 50, center = 50) => {
  const numAxes = data.length;
  if (numAxes === 0) return [];
  const angleStep = (Math.PI * 2) / numAxes;
  return data.map((val, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const r = (val / maxVal) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y, val };
  });
};

export default function RiskAssessmentPage() {
  const { agentResults, isAnalyzing, currentIdea } = useVentureStore();
  const risk = agentResults["Risk Agent"]?.data;
  
  const [viewMode, setViewMode] = useState<"detailed" | "category">("detailed");
  const [compareMode, setCompareMode] = useState(false);
  
  // What-if state
  const [sliderOverrides, setSliderOverrides] = useState<Record<string, number>>({});
  
  // History and Benchmark state
  const [history, setHistory] = useState<any[]>([]);
  const [benchmark, setBenchmark] = useState<any>(null);

  useEffect(() => {
    if (currentIdea) {
      fetch(`/api/analyze/risk/history?idea=${encodeURIComponent(currentIdea)}`)
        .then(res => res.json())
        .then(data => setHistory(data.history || []))
        .catch(err => console.error("Failed to fetch risk history", err));
        
      fetch(`/api/analyze/risk/benchmarks`)
        .then(res => res.json())
        .then(data => setBenchmark(data))
        .catch(err => console.error("Failed to fetch risk benchmarks", err));
    }
  }, [currentIdea]);

  if (!risk && !isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-4">
        <div className="p-6 bg-gray-50 rounded-full">
          <ShieldAlert size={40} className="text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">No Risk Data Yet</h2>
        <p className="text-gray-500 max-w-md">
          Head over to the Overview page and submit a startup idea to generate your risk assessment.
        </p>
      </div>
    );
  }

  // --- Data Parsing ---
  
  // Default mock factors if missing
  const defaultFactors = [
    { name: "Problem Validity", weight: 10, score: 8, definition: "Solving a real problem?", category: "Market", confidence: "grounded", source_count: 2, sources: [] },
    { name: "Market Size", weight: 10, score: 7, definition: "TAM/SAM/SOM", category: "Market", confidence: "estimated", source_count: 0, sources: [] },
    { name: "Competitive Intensity", weight: 15, score: 4, definition: "Active competitors", category: "Competition", confidence: "grounded", source_count: 4, sources: [] },
    { name: "Differentiation", weight: 15, score: 6, definition: "Defensible wedge", category: "Competition", confidence: "estimated", source_count: 0, sources: [] },
    { name: "Monetization", weight: 10, score: 5, definition: "Willingness to pay", category: "Financial", confidence: "estimated", source_count: 0, sources: [] },
    { name: "Technical Moat", weight: 10, score: 6, definition: "Hard to replicate?", category: "Technical", confidence: "estimated", source_count: 0, sources: [] },
    { name: "Retention", weight: 10, score: 8, definition: "Repeat usage", category: "Market", confidence: "estimated", source_count: 0, sources: [] },
    { name: "Regulatory Complexity", weight: 5, score: 9, definition: "Legal exposure", category: "Legal", confidence: "grounded", source_count: 1, sources: [] },
    { name: "Distribution Feasibility", weight: 5, score: 7, definition: "CAC realism", category: "Market", confidence: "estimated", source_count: 0, sources: [] },
    { name: "Team / Founder Fit", weight: 10, score: 5, definition: "Team capabilities", category: "Team", confidence: "estimated", source_count: 0, sources: [] },
  ];

  const baseFactors = risk?.factors || defaultFactors;
  
  // Apply What-If overrides
  const factors = baseFactors.map((f: any) => ({
    ...f,
    score: sliderOverrides[f.name] !== undefined ? sliderOverrides[f.name] : f.score
  }));

  // Re-calculate total score if overrides exist
  const totalWeight = factors.reduce((sum: number, f: any) => sum + (f.weight || 10), 0);
  const weightedSum = factors.reduce((sum: number, f: any) => sum + ((f.weight || 10) * f.score), 0);
  const rawScore = Object.keys(sliderOverrides).length > 0 
    ? Math.round((weightedSum / (totalWeight * 10)) * 100) 
    : (risk?.overall_risk_score || Math.round((weightedSum / (totalWeight * 10)) * 100));

  const scoreBase5 = (rawScore / 20).toFixed(1);
  const numScore = parseFloat(scoreBase5);
  
  const getRiskBands = (s: number) => {
    if (s >= 4.0) return { label: "Low Risk", colorText: "text-[#22C55E]", bgColor: "bg-green-100 text-green-700 border-green-200", fill: "#22C55E", stroke: "#15803D" };
    if (s >= 3.0) return { label: "Moderate", colorText: "text-orange-500", bgColor: "bg-orange-100 text-orange-700 border-orange-200", fill: "#F97316", stroke: "#C2410C" };
    return { label: "High Risk", colorText: "text-red-500", bgColor: "bg-red-100 text-red-700 border-red-200", fill: "#EF4444", stroke: "#B91C1C" };
  };
  const currentBands = getRiskBands(numScore);

  // Category rollup (6-axis)
  const categoriesMap: Record<string, { totalScore: number, count: number }> = {};
  factors.forEach((f: any) => {
    const cat = f.category || "Other";
    if (!categoriesMap[cat]) categoriesMap[cat] = { totalScore: 0, count: 0 };
    categoriesMap[cat].totalScore += f.score;
    categoriesMap[cat].count += 1;
  });
  const categories = ["Legal", "Market", "Technical", "Financial", "Team", "Competition"].map(cat => ({
    name: cat,
    score: categoriesMap[cat] ? categoriesMap[cat].totalScore / categoriesMap[cat].count : 5
  }));

  // Points for Radar
  const currentPointsData = viewMode === "detailed" ? factors : categories;
  const radarPoints = calculateRadarPoints(currentPointsData.map((f: any) => f.score));
  const pointsString = radarPoints.map(p => `${p.x},${p.y}`).join(" ");

  // Compare mode data (using previous run if available)
  const previousRun = history.length > 1 ? history[history.length - 2] : null;
  const compareFactors = previousRun ? previousRun.data.factors : null;
  const comparePoints = compareFactors 
    ? calculateRadarPoints(viewMode === "detailed" ? compareFactors.map((f: any) => f.score) : categories.map(c => c.score)) 
    : [];
  const comparePointsString = comparePoints.map(p => `${p.x},${p.y}`).join(" ");

  // Waterfall Chart Data
  const waterfallData = useMemo(() => {
    return [...factors].map((f: any) => ({
      ...f,
      impact: (f.weight || 10) * f.score
    })).sort((a, b) => b.impact - a.impact);
  }, [factors]);

  // History Trend
  const prevScore = previousRun ? previousRun.score : null;
  const scoreDelta = prevScore ? rawScore - prevScore : 0;
  
  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Risk Assessment</h1>
          {benchmark && benchmark.total_analyzed > 0 && (
            <p className="text-sm text-gray-500 mt-1">
              {risk?.benchmark_percentile 
                ? `Scores better than ${risk.benchmark_percentile}% of analyzed ideas.`
                : `Average system score: ${(benchmark.avg_score / 20).toFixed(1)}/5`}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          <button 
            onClick={() => setCompareMode(!compareMode)}
            disabled={!previousRun}
            className={cn("px-4 py-2 text-sm font-medium rounded-xl border transition-colors", compareMode ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed")}
          >
            {compareMode ? "Hide Comparison" : "Compare Mode"}
          </button>
          
          <div className="bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4 w-fit">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-500">Score:</span>
              <span className={`text-xl font-black ${currentBands.colorText}`}>{scoreBase5}</span>
            </div>
            {prevScore !== null && scoreDelta !== 0 && (
              <div className={cn("flex items-center text-xs font-bold", scoreDelta > 0 ? "text-green-600" : "text-red-600")}>
                {scoreDelta > 0 ? <TrendingUp size={14} className="mr-1"/> : <TrendingDown size={14} className="mr-1"/>}
                {Math.abs(scoreDelta)} pt
              </div>
            )}
            <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${currentBands.bgColor}`}>
              {currentBands.label}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Radar & What-If */}
        <div className="space-y-6 flex flex-col">
          
          {/* Risk Radar / Heatmap Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col items-center justify-center relative">
            <div className="flex justify-between items-center w-full mb-6 border-b border-gray-100 pb-2">
              <h3 className="font-semibold text-gray-800">Risk Map</h3>
              <div className="flex bg-gray-100 p-1 rounded-lg">
                <button 
                  onClick={() => setViewMode("detailed")}
                  className={cn("text-xs px-2 py-1 rounded-md transition-colors", viewMode === "detailed" ? "bg-white shadow-sm text-gray-800 font-medium" : "text-gray-500")}
                >
                  Radar
                </button>
                <button 
                  onClick={() => setViewMode("category")}
                  className={cn("text-xs px-2 py-1 rounded-md transition-colors", viewMode === "category" ? "bg-white shadow-sm text-gray-800 font-medium" : "text-gray-500")}
                >
                  Heatmap
                </button>
              </div>
            </div>
            
            {viewMode === "detailed" ? (
              <div className="relative w-72 h-72 my-4">
                <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
                  {/* Background Web */}
                  {[20, 40, 60, 80, 100].map(r => {
                    const bgPoints = calculateRadarPoints(new Array(currentPointsData.length).fill(10), 10, 50 * (r/100)).map(p => `${p.x},${p.y}`).join(" ");
                    return (
                      <polygon key={r} points={bgPoints} fill="none" stroke="#E5E7EB" strokeWidth="0.5" />
                    );
                  })}
                  {/* Axes lines */}
                  {calculateRadarPoints(new Array(currentPointsData.length).fill(10)).map((p, i) => (
                    <line key={i} x1="50" y1="50" x2={p.x} y2={p.y} stroke="#E5E7EB" strokeWidth="0.5"/>
                  ))}

                  {/* Compare Polygon */}
                  {compareMode && comparePointsString && (
                    <polygon 
                      points={comparePointsString} 
                      fill="transparent" 
                      stroke="#94A3B8" 
                      strokeWidth="1.5"
                      strokeDasharray="2 2"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Data Polygon */}
                  <polygon 
                    points={pointsString} 
                    fill={currentBands.fill} 
                    fillOpacity="0.2" 
                    stroke={currentBands.stroke} 
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    className="transition-all duration-300 ease-in-out"
                  />
                  
                  {/* Data Points */}
                  {radarPoints.map((p, i) => {
                    const isGrounded = factors[i]?.confidence === "grounded";
                    return (
                      <circle 
                        key={i} cx={p.x} cy={p.y} r="2.5" 
                        fill={isGrounded ? currentBands.stroke : "#fff"}
                        stroke={currentBands.stroke}
                        strokeWidth="1"
                        className="transition-all duration-300 ease-in-out"
                      />
                    );
                  })}
                </svg>

                {/* Labels */}
                {calculateRadarPoints(new Array(currentPointsData.length).fill(10), 10, 60).map((p, i) => {
                  const label = currentPointsData[i].name;
                  const shortLabel = label.split(" ")[0] === "Market" || label.split(" ")[0] === "Team/Founder" ? label.split("/")[0] : label.split(" ")[0];
                  return (
                    <div 
                      key={i} 
                      className="absolute text-[10px] font-bold text-gray-500 text-center w-20 -ml-10 -mt-2 group"
                      style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    >
                      <span className="cursor-default pb-1 border-b border-transparent hover:border-gray-300 transition-colors">
                        {shortLabel}
                      </span>
                      {/* Tooltip */}
                      <div className="absolute hidden group-hover:block bottom-full mb-1 left-1/2 -translate-x-1/2 w-48 bg-gray-900 text-white text-xs p-2.5 rounded shadow-lg z-20 text-left">
                        <strong className="block mb-1">{label}</strong>
                        <div className="flex justify-between items-center text-gray-300 mb-1">
                          <span>Score:</span>
                          <span className="font-mono text-white bg-gray-800 px-1 rounded">{currentPointsData[i].score}/10</span>
                        </div>
                        {currentPointsData[i].definition && <p className="mt-1 opacity-80 leading-snug">{currentPointsData[i].definition}</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              // Heatmap View
              <div className="w-full grid grid-cols-2 gap-3 my-4">
                {categories.map(c => {
                  const band = getRiskBands(c.score / 2);
                  return (
                    <div key={c.name} className={`p-4 rounded-xl border ${band.bgColor} flex flex-col items-center justify-center text-center shadow-sm`}>
                      <span className="text-sm font-bold opacity-80">{c.name}</span>
                      <span className="text-2xl font-black mt-1">{c.score.toFixed(1)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* What-If Sensitivity Sliders */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
             <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <Edit3 size={16} className="text-indigo-500" />
                  What-If Scenarios
                </h3>
                {Object.keys(sliderOverrides).length > 0 && (
                  <button onClick={() => setSliderOverrides({})} className="text-xs text-gray-500 hover:text-gray-800 flex items-center">
                    <X size={12} className="mr-1" /> Reset
                  </button>
                )}
             </div>
             
             <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                {baseFactors.map((f: any) => (
                  <div key={f.name}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-gray-700 truncate w-32" title={f.name}>{f.name}</span>
                      <span className="text-gray-500">{factors.find((cf: any) => cf.name === f.name)?.score} / 10</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" max="10" step="1"
                      value={factors.find((cf: any) => cf.name === f.name)?.score || 5}
                      onChange={(e) => setSliderOverrides({...sliderOverrides, [f.name]: parseInt(e.target.value)})}
                      className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>
                ))}
             </div>
             
             {Object.keys(sliderOverrides).length > 0 && (
               <button className="w-full mt-4 bg-indigo-50 text-indigo-700 font-semibold text-sm py-2 rounded-xl hover:bg-indigo-100 transition-colors">
                 Save as new run
               </button>
             )}
          </div>
        </div>

        {/* Middle & Right Columns */}
        <div className="lg:col-span-2 space-y-6 flex flex-col">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Score Contribution (Waterfall) */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Activity size={16} className="text-blue-500" />
                Score Contribution
              </h3>
              <div className="space-y-3">
                {waterfallData.slice(0, 5).map((f: any) => {
                  const percent = Math.min((f.impact / 200) * 100, 100);
                  const band = getRiskBands(f.score / 2);
                  return (
                    <div key={f.name} className="flex items-center gap-3">
                      <span className="text-xs text-gray-600 w-24 truncate" title={f.name}>{f.name}</span>
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${percent}%`, backgroundColor: band.fill }}></div>
                      </div>
                      <span className="text-xs font-mono text-gray-400 w-6 text-right">{f.score}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Next Actions Checklist */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <CheckCircle size={16} className="text-green-500" />
                Recommended Actions
              </h3>
              <ul className="space-y-3 mt-4">
                {(risk?.next_actions || [
                  { action_text: "Validate pricing model with 10 beta users", linked_factor: "Monetization" },
                  { action_text: "Identify secondary customer acquisition channel", linked_factor: "Distribution" }
                ]).map((action: any, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <input type="checkbox" className="mt-1 rounded text-green-600 focus:ring-green-500 cursor-pointer" />
                    <div>
                      <p className="text-sm text-gray-700 leading-tight">{action.action_text}</p>
                      <span className="text-[10px] uppercase font-bold text-gray-400 mt-1 block tracking-wider">{action.linked_factor}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interpretation Panel */}
          <div className="bg-indigo-50/50 rounded-2xl border border-indigo-100 p-5 shadow-sm">
            <h3 className="font-semibold text-indigo-900 mb-3 flex items-center gap-2">
              <AlertTriangle size={16} className="text-indigo-600" />
              What This Means
            </h3>
            <div className="space-y-3 text-sm text-indigo-950/80">
              <p><strong className="text-red-700 font-medium">Risk:</strong> {risk?.interpretation?.lowest_factor_text || "Your biggest risk is competitive intensity — there are several funded players already solving this problem."}</p>
              <p><strong className="text-green-700 font-medium">Strength:</strong> {risk?.interpretation?.highest_factor_text || "Your strongest area is problem validity — this is a well-evidenced pain point."}</p>
              <div className="h-px bg-indigo-200/50 w-full my-2"></div>
              <p className="font-medium text-indigo-900">{risk?.interpretation?.overall_verdict || "This is a moderate-risk idea — viable, but success depends heavily on differentiation and monetization execution."}</p>
            </div>
          </div>

          {/* Sources Transparency */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4 text-sm">Factor Confidence & Sources</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {factors.filter((f:any) => f.confidence === "grounded").map((f: any, i: number) => (
                <div key={i} className="bg-gray-50 border border-gray-200 p-3 rounded-xl">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-gray-700">{f.name}</span>
                    <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-bold uppercase">Grounded</span>
                  </div>
                  {f.sources && f.sources.length > 0 ? (
                    <ul className="space-y-1">
                      {f.sources.slice(0, 2).map((s: any, idx: number) => (
                        <li key={idx}>
                          <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-600 hover:underline flex items-center truncate">
                            <ExternalLink size={10} className="mr-1 shrink-0" />
                            <span className="truncate">{s.title}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[10px] text-gray-400">Search grounded, links unavailable.</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Risk Matrix Table */}
          <div className="bg-white rounded-2xl border border-gray-100 flex flex-col overflow-hidden shadow-sm">
            <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <h3 className="font-semibold text-gray-800">Risk Matrix</h3>
            </div>
            
            <div className="overflow-x-auto p-2">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold border-b border-gray-100 bg-white">
                    <th className="p-3 w-3/12">Specific Risk</th>
                    <th className="p-3 w-2/12">Factor Link</th>
                    <th className="p-3 w-1/12">Sev</th>
                    <th className="p-3 w-1/12">Likelihood</th>
                    <th className="p-3 w-5/12">Mitigation</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {(risk?.matrix_risks || []).map((row: any, idx: number) => {
                    const isHigh = row.severity === "High";
                    const isMed = row.severity === "Medium";
                    return (
                      <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors group">
                        <td className="p-3 font-medium text-gray-800 align-top">
                          {row.specific_risk}
                        </td>
                        <td className="p-3 text-xs align-top">
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md border border-gray-200">
                            {row.factor_link}
                          </span>
                        </td>
                        <td className="p-3 align-top">
                          <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                            isHigh ? "text-red-700 bg-red-100" : isMed ? "text-yellow-700 bg-yellow-100" : "text-green-700 bg-green-100"
                          )}>
                            {row.severity}
                          </span>
                        </td>
                        <td className="p-3 text-xs text-gray-500 align-top pt-3.5">
                          {row.likelihood}
                        </td>
                        <td className="p-3 text-gray-600 text-xs leading-relaxed align-top">
                          <div className="flex items-start gap-2 bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100/50">
                            <ArrowRight size={14} className="mt-0.5 text-indigo-400 shrink-0" />
                            <span>{row.mitigation}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
