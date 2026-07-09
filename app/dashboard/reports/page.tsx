"use client";

import { useState, useCallback } from "react";
import { useVentureStore } from "@/store/ventureStore";
import { useOnDemandReport } from "@/hooks/useOnDemandReport";
import {
  Calendar,
  FileText,
  Presentation,
  Briefcase,
  Download,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Zap,
  Target,
  Flag,
  BarChart2,
  ArrowRight,
} from "lucide-react";

// ─── Phase colour map ────────────────────────────────────────────────────────
const PHASE_COLOURS: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  blue:   { bg: "bg-blue-50",   border: "border-blue-200",   text: "text-blue-700",   dot: "bg-blue-500"   },
  purple: { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700", dot: "bg-purple-500" },
  orange: { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", dot: "bg-orange-500" },
  green:  { bg: "bg-green-50",  border: "border-green-200",  text: "text-green-700",  dot: "bg-green-500"  },
};

// ─── Reusable status button renderer ─────────────────────────────────────────
function ActionButton({
  loading,
  done,
  error,
  onAction,
  onRetry,
  label,
  doneLabel,
  variant = "primary",
}: {
  loading: boolean;
  done: boolean;
  error: string | null;
  onAction: () => void;
  onRetry: () => void;
  label: string;
  doneLabel: string;
  variant?: "primary" | "outline";
}) {
  const base =
    "w-full py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all";

  if (error) {
    return (
      <button
        onClick={onRetry}
        className={`${base} bg-red-50 border-2 border-red-200 text-red-600 hover:bg-red-100`}
      >
        <RefreshCw size={15} /> Retry
      </button>
    );
  }
  if (loading) {
    return (
      <button disabled className={`${base} bg-gray-100 text-gray-400 cursor-not-allowed`}>
        <Loader2 size={15} className="animate-spin" /> Generating…
      </button>
    );
  }
  if (done) {
    return (
      <button
        onClick={onAction}
        className={`${base} bg-[#F0FDF4] border-2 border-[#22C55E] text-[#15803D] hover:bg-[#DCFCE7]`}
      >
        <CheckCircle2 size={15} /> {doneLabel}
      </button>
    );
  }

  return variant === "primary" ? (
    <button
      onClick={onAction}
      className={`${base} bg-gradient-to-r from-[#22C55E] to-[#15803D] text-white hover:opacity-90 hover:shadow-md`}
    >
      {label} <ArrowRight size={15} />
    </button>
  ) : (
    <button
      onClick={onAction}
      className={`${base} border-2 border-gray-200 text-gray-700 hover:border-[#22C55E] hover:text-[#15803D]`}
    >
      <Download size={15} /> {label}
    </button>
  );
}

// ─── 90-Day Roadmap Section ───────────────────────────────────────────────────
function RoadmapSection() {
  const { agentResults } = useVentureStore();
  const { callOnDemand, getState, resetState } = useOnDemandReport();
  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set([1]));

  const state = getState("roadmap_90day");
  const roadmapData = agentResults["90-Day Roadmap"]?.data;
  const phases: { phase: number; name: string; weeks: string; theme: string; color: string }[] =
    roadmapData?.phases ?? [];
  const weeks: {
    week: number;
    phase: number;
    theme: string;
    goals: string[];
    tasks: string[];
    milestone: string;
    kpi: string;
  }[] = roadmapData?.weeks ?? [];

  const toggleWeek = (w: number) =>
    setExpandedWeeks((prev) => {
      const next = new Set(prev);
      next.has(w) ? next.delete(w) : next.add(w);
      return next;
    });

  const handleGenerate = () =>
    callOnDemand("roadmap_90day", "90-Day Roadmap");

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Card header */}
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#22C55E]/20 flex items-center justify-center">
              <Calendar size={22} className="text-[#22C55E]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">90-Day Roadmap</h2>
              <p className="text-sm text-gray-400">Week-by-week execution plan across 4 phases</p>
            </div>
          </div>
          <span className="text-xs bg-[#22C55E]/20 text-[#22C55E] font-semibold px-2.5 py-1 rounded-full">
            13 WEEKS
          </span>
        </div>

        {/* Phase pills */}
        {phases.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-5">
            {phases.map((p) => {
              const c = PHASE_COLOURS[p.color] ?? PHASE_COLOURS.green;
              return (
                <div
                  key={p.phase}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text} border ${c.border}`}
                >
                  <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                  {p.name} · Wks {p.weeks}
                </div>
              );
            })}
          </div>
        )}

        {roadmapData?.quarter_goal && (
          <p className="mt-3 text-sm text-gray-300 italic flex items-start gap-2">
            <Target size={14} className="text-[#22C55E] mt-0.5 shrink-0" />
            {roadmapData.quarter_goal}
          </p>
        )}
      </div>

      {/* Generate button */}
      <div className="px-6 py-4 border-b border-gray-100">
        {state.error && (
          <p className="text-xs text-red-500 mb-2 flex items-center gap-1">
            <AlertCircle size={13} /> {state.error}
          </p>
        )}
        <ActionButton
          loading={state.loading}
          done={state.done}
          error={state.error}
          onAction={handleGenerate}
          onRetry={() => { resetState("roadmap_90day"); handleGenerate(); }}
          label="Generate 13-Week Plan"
          doneLabel="Regenerate Plan"
          variant="primary"
        />
      </div>

      {/* Week-by-week timeline */}
      {weeks.length > 0 && (
        <div className="divide-y divide-gray-50">
          {weeks.map((w) => {
            const phase = phases.find((p) => p.phase === w.phase);
            const c = PHASE_COLOURS[phase?.color ?? "green"];
            const isOpen = expandedWeeks.has(w.week);
            return (
              <div key={w.week} className="px-6 py-3">
                <button
                  onClick={() => toggleWeek(w.week)}
                  className="w-full flex items-center gap-3 text-left group"
                >
                  {/* Week badge */}
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${c.bg} border ${c.border}`}
                  >
                    <span className={`text-xs font-bold ${c.text}`}>W{w.week}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{w.theme}</p>
                    <p className="text-xs text-gray-400">{w.milestone}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${c.bg} ${c.text} border ${c.border}`}>
                      {phase?.name}
                    </span>
                    {isOpen ? (
                      <ChevronDown size={16} className="text-gray-400" />
                    ) : (
                      <ChevronRight size={16} className="text-gray-400" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="mt-3 ml-13 pl-4 border-l-2 border-gray-100 space-y-3 ml-[52px]">
                    {/* Goals */}
                    {w.goals?.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                          Goals
                        </p>
                        <ul className="space-y-1">
                          {w.goals.map((g, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                              <Zap size={12} className="text-[#22C55E] mt-1 shrink-0" />
                              {g}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* Tasks */}
                    {w.tasks?.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                          Tasks
                        </p>
                        <ul className="space-y-1">
                          {w.tasks.map((t, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <span className="w-4 h-4 rounded border border-gray-200 flex-shrink-0 mt-0.5" />
                              {t}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* KPI */}
                    {w.kpi && (
                      <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                        <BarChart2 size={13} className="text-[#22C55E] shrink-0" />
                        <span className="text-xs text-gray-600">
                          <span className="font-semibold">KPI: </span>
                          {w.kpi}
                        </span>
                      </div>
                    )}
                    {/* Milestone */}
                    {w.milestone && (
                      <div className="flex items-center gap-2 bg-[#F0FDF4] rounded-lg px-3 py-2 border border-[#22C55E]/20">
                        <Flag size={13} className="text-[#22C55E] shrink-0" />
                        <span className="text-xs text-green-700">
                          <span className="font-semibold">Milestone: </span>
                          {w.milestone}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!weeks.length && !state.loading && (
        <div className="px-6 py-8 text-center text-gray-400 text-sm">
          Click "Generate 13-Week Plan" to create your AI-powered roadmap.
        </div>
      )}
    </div>
  );
}

// ─── Download Card ─────────────────────────────────────────────────────────
interface DownloadCardProps {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  badgeColor: string;
  stateKey: string;
  actionLabel: string;
  doneLabel: string;
  onAction: () => void;
  onRetry: () => void;
  loading: boolean;
  done: boolean;
  error: string | null;
  variant?: "primary" | "outline";
}

function DownloadCard({
  icon,
  iconBg,
  title,
  subtitle,
  description,
  badge,
  badgeColor,
  actionLabel,
  doneLabel,
  onAction,
  onRetry,
  loading,
  done,
  error,
  variant = "outline",
}: DownloadCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-4 hover:border-gray-200 transition-colors">
      <div className="flex items-start justify-between">
        <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center`}>
          {icon}
        </div>
        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${badgeColor}`}>
          {badge}
        </span>
      </div>

      <div>
        <h3 className="font-bold text-gray-900 text-base">{title}</h3>
        <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
        <p className="text-sm text-gray-600 mt-2 leading-relaxed">{description}</p>
      </div>

      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1 -mb-2">
          <AlertCircle size={12} /> {error}
        </p>
      )}

      <div className="mt-auto">
        <ActionButton
          loading={loading}
          done={done}
          error={error}
          onAction={onAction}
          onRetry={onRetry}
          label={actionLabel}
          doneLabel={doneLabel}
          variant={variant}
        />
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ReportsPage() {
  const { sessionId, isAnalyzing } = useVentureStore();
  const { downloadReport, getState, resetState } = useOnDemandReport();

  const pdfState    = getState("pdf");
  const pptxState   = getState("pptx");
  const csvState    = getState("hiring-csv");

  const noSession = !sessionId && !isAnalyzing;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Deliverables</h1>
          <p className="text-sm text-gray-500 mt-1">
            Generate on-demand reports from your analysis session
          </p>
        </div>
        {sessionId && (
          <span className="flex items-center gap-2 text-xs bg-[#F0FDF4] border border-[#22C55E]/30 text-[#15803D] font-semibold px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
            Session Active
          </span>
        )}
      </div>

      {/* No session banner */}
      {noSession && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4">
          <AlertCircle size={20} className="text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">No active session</p>
            <p className="text-xs text-amber-600 mt-1">
              Head to the Overview page, enter your startup idea, and run an analysis first.
              Once complete, return here to generate reports.
            </p>
          </div>
        </div>
      )}

      {/* 90-Day Roadmap — full width */}
      <RoadmapSection />

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-100" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-gray-50 px-4 text-xs text-gray-400 font-medium uppercase tracking-widest">
            Export Deliverables
          </span>
        </div>
      </div>

      {/* 3-column download cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* PDF Venture Report */}
        <DownloadCard
          stateKey="pdf"
          icon={<FileText size={22} className="text-[#15803D]" />}
          iconBg="bg-[#F0FDF4]"
          title="Venture Report"
          subtitle="PDF · 8 pages · ~1 min"
          description="Full analysis including executive summary, market research, risk matrix, financial projections, team plan, and 90-day roadmap."
          badge="PDF"
          badgeColor="bg-gray-100 text-gray-600"
          actionLabel="Download PDF"
          doneLabel="Download Again"
          loading={pdfState.loading}
          done={pdfState.done}
          error={pdfState.error}
          onAction={() => downloadReport("pdf")}
          onRetry={() => { resetState("pdf"); downloadReport("pdf"); }}
          variant="outline"
        />

        {/* PPTX Pitch Deck */}
        <DownloadCard
          stateKey="pptx"
          icon={<Presentation size={22} className="text-white" />}
          iconBg="bg-gradient-to-br from-[#22C55E] to-[#15803D]"
          title="Investor Pitch Deck"
          subtitle="PPTX · 10 slides · ~1 min"
          description="Investor-ready presentation with TAM/SAM/SOM visuals, competitor landscape table, business model, and speaker notes per slide."
          badge="PPTX"
          badgeColor="bg-[#F0FDF4] text-[#15803D]"
          actionLabel="Download PPTX"
          doneLabel="Download Again"
          loading={pptxState.loading}
          done={pptxState.done}
          error={pptxState.error}
          onAction={() => downloadReport("pptx")}
          onRetry={() => { resetState("pptx"); downloadReport("pptx"); }}
          variant="primary"
        />

        {/* CSV Hiring Roadmap */}
        <DownloadCard
          stateKey="hiring-csv"
          icon={<Briefcase size={22} className="text-indigo-600" />}
          iconBg="bg-indigo-50"
          title="Hiring Roadmap"
          subtitle="CSV · Role-by-role · ~30 sec"
          description="Structured hiring plan with role titles, departments, salary bands calibrated to your target markets, timeframes, and descriptions."
          badge="CSV"
          badgeColor="bg-indigo-50 text-indigo-600"
          actionLabel="Export CSV"
          doneLabel="Export Again"
          loading={csvState.loading}
          done={csvState.done}
          error={csvState.error}
          onAction={() => downloadReport("hiring-csv")}
          onRetry={() => { resetState("hiring-csv"); downloadReport("hiring-csv"); }}
          variant="outline"
        />
      </div>
    </div>
  );
}
