"use client";

import { useVentureStore } from "@/store/ventureStore";
import { TrendingUp, ShieldAlert, Zap, ExternalLink, Users } from "lucide-react";

const threatBadge: Record<string, string> = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-green-100 text-green-700",
};

export default function MarketResearchPage() {
  const { agentResults, isAnalyzing } = useVentureStore();

  const market = agentResults["Market Analysis Agent"]?.data;
  const research = agentResults["Research Agent"]?.data;

  if (!market && !research && !isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-4">
        <div className="p-6 bg-gray-50 rounded-full">
          <TrendingUp size={40} className="text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">No Market Data Yet</h2>
        <p className="text-gray-500 max-w-md">
          Head over to the Overview page and submit a startup idea to generate your market analysis.
        </p>
      </div>
    );
  }

  // Safe numeric display — avoid JavaScript falsy-zero pitfalls
  const fmt = (val: number | undefined | null, unit: string, decimals = 1) =>
    val != null ? `${val.toFixed(decimals)}${unit}` : "—";

  const tam = market?.tam_millions;
  const sam = market?.sam_millions;
  const som = market?.som_millions;
  const growth = market?.growth_rate_pct;
  const competitors: any[] = market?.competitors || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            Market Research
            {isAnalyzing && <span className="ml-3 text-xs bg-[#DCFCE7] text-[#15803D] px-2 py-0.5 rounded-full animate-pulse">Updating...</span>}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Last run: {market ? "Just now" : "Never"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* TAM/SAM/SOM Visual */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col sm:flex-row items-center sm:items-start space-y-6 sm:space-y-0 sm:space-x-8 h-[380px]">
          {/* Concentric Circles */}
          <div className="relative w-64 h-64 flex-shrink-0">
            <div className="absolute inset-0 bg-[#DCFCE7] rounded-full flex items-start justify-center pt-6 shadow-sm border border-[#22C55E]/20">
              <span className="text-sm font-bold text-[#15803D]">TAM</span>
            </div>
            <div className="absolute inset-8 bg-[#86EFAC] rounded-full flex items-start justify-center pt-5 shadow-sm border border-[#22C55E]/30">
              <span className="text-sm font-bold text-[#15803D]">SAM</span>
            </div>
            <div className="absolute inset-16 bg-[#22C55E] rounded-full flex items-center justify-center shadow-lg border border-white">
              <span className="text-base font-bold text-white">SOM</span>
            </div>
          </div>

          <div className="flex-1 space-y-6 pt-4">
            <div>
              <h3 className="text-sm font-bold text-gray-400">Total Addressable Market</h3>
              <p className="text-3xl font-black text-[#15803D]">
                {tam != null ? `$${tam}M` : <span className="text-gray-300">—</span>}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-400">Serviceble Addressable</h3>
              <p className="text-2xl font-bold text-[#22C55E]">
                {sam != null ? `$${sam}M` : <span className="text-gray-300">—</span>}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-400">Serviceble Obtainable (Year 1)</h3>
              <p className="text-xl font-bold text-gray-800">
                {som != null ? `$${som}M` : <span className="text-gray-300">—</span>}
              </p>
            </div>
          </div>
        </div>

        {/* Market Trends Grid */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 h-[380px] flex flex-col">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Market Trends</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto pr-2">

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold text-gray-800">Growth Rate</span>
                <TrendingUp size={18} className="text-[#22C55E]" />
              </div>
              <p className="text-2xl font-bold text-[#15803D]">
                {growth != null ? `${growth}%` : "—"}
                {growth != null && <span className="text-sm font-normal text-gray-500"> CAGR</span>}
              </p>
              <div className="mt-3">
                <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded uppercase">Web Search</span>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold text-gray-800">Maturity</span>
                <Zap size={18} className="text-yellow-500" />
              </div>
              <p className="text-xl font-bold text-gray-700 capitalize">
                {market?.market_maturity || <span className="text-gray-300">—</span>}
              </p>
              <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                {research?.market_summary || "Run an analysis to see market signals."}
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 sm:col-span-2">
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold text-gray-800">Regulatory Landscape</span>
                <ShieldAlert size={18} className="text-orange-500" />
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                {research?.regulatory_summary || "Run an analysis to see regulatory insights."}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* Country Breakdown Table */}
      {market?.country_breakdown && market.country_breakdown.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              🌍 Country Breakdown
            </h2>
            <span className="text-xs text-[#22C55E] font-medium bg-[#DCFCE7] px-2 py-1 rounded border border-[#22C55E]/20">
              Geo-specific TAM
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-gray-100 text-xs uppercase text-gray-400 font-semibold">
                  <th className="p-4">Country</th>
                  <th className="p-4">TAM</th>
                  <th className="p-4">Market Notes</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-700">
                {market.country_breakdown.map((row: any, i: number) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-semibold text-gray-900">{row.country}</td>
                    <td className="p-4 font-bold text-[#15803D]">
                      {row.tam_millions != null ? `$${row.tam_millions}M` : "—"}
                    </td>
                    <td className="p-4 text-gray-500">{row.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Competitor Landscape */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Users size={18} className="text-gray-500" />
            Competitor Landscape
          </h2>
          <span className="text-xs text-[#22C55E] font-medium bg-[#DCFCE7] px-2 py-1 rounded border border-[#22C55E]/20">
            Powered by live web search
          </span>
        </div>

        <div className="overflow-x-auto">
          {competitors.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-gray-100 text-xs uppercase text-gray-400 font-semibold">
                  <th className="p-4">Company</th>
                  <th className="p-4">Funding Stage</th>
                  <th className="p-4">Est. Revenue</th>
                  <th className="p-4">Key Weakness</th>
                  <th className="p-4">Threat Level</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-700">
                {competitors.map((c: any, i: number) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-semibold text-gray-900">{c.name}</td>
                    <td className="p-4">{c.stage || "Unknown"}</td>
                    <td className="p-4">{c.revenue_estimate || "—"}</td>
                    <td className="p-4 text-gray-500">{c.weakness || "—"}</td>
                    <td className="p-4">
                      <span className={`font-bold px-2 py-0.5 rounded text-xs ${threatBadge[c.threat_level] || "bg-gray-100 text-gray-600"}`}>
                        {c.threat_level?.toUpperCase() || "—"}
                      </span>
                    </td>
                  </tr>
                ))}
                {/* Your startup row */}
                <tr className="hover:bg-gray-50 bg-[#F0FDF4]/30">
                  <td className="p-4 font-bold text-[#15803D]">Your Startup</td>
                  <td className="p-4 text-gray-500 italic">Pre-seed</td>
                  <td className="p-4 text-gray-500 italic">$0</td>
                  <td className="p-4 text-gray-500 italic">—</td>
                  <td className="p-4"><span className="bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded text-xs">LOW</span></td>
                </tr>
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-gray-400">
              <Users size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">
                {isAnalyzing
                  ? "Identifying competitors from live web search..."
                  : "No competitor data available. Run an analysis to populate this table."}
              </p>
            </div>
          )}
        </div>

        {research?.competitor_summary && (
          <div className="p-4 bg-gray-50 text-sm text-gray-600 border-t border-gray-100">
            <strong>AI Summary:</strong> {research.competitor_summary}
          </div>
        )}
      </div>

    </div>
  );
}
