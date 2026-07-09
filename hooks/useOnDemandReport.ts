/**
 * hooks/useOnDemandReport.ts
 *
 * Reusable hook that handles:
 *  - Calling POST /api/analyze/on-demand for any agent
 *  - Calling POST /api/reports/{type} for file downloads (pdf, pptx, hiring-csv)
 *  - Per-report loading, error, and success state
 */
import { useState, useCallback } from "react";
import { useVentureStore } from "@/store/ventureStore";
import { AgentResult } from "@/types/venture";

const API = "";

type ReportType = "pdf" | "pptx" | "hiring-csv";

interface ReportState {
  loading: boolean;
  error: string | null;
  done: boolean;
}

const initialState: ReportState = { loading: false, error: null, done: false };

export function useOnDemandReport() {
  const { sessionId, updateAgentResult, currentIdea, startupType, budget, founderStage, targetCountries } =
    useVentureStore();

  const [states, setStates] = useState<Record<string, ReportState>>({});

  const _setState = useCallback((key: string, patch: Partial<ReportState>) => {
    setStates((prev) => ({
      ...prev,
      [key]: { ...(prev[key] ?? initialState), ...patch },
    }));
  }, []);

  /** Call an on-demand agent and store the result in the venture store. */
  const callOnDemand = useCallback(
    async (agentKey: string, agentName: string): Promise<AgentResult | null> => {
      _setState(agentKey, { loading: true, error: null, done: false });

      try {
        const res = await fetch(`${API}/api/analyze/on-demand`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: sessionId ?? "no-session",
            agent_name: agentKey,
            // Fallback context in case Redis is cold
            idea: currentIdea,
            startup_type: startupType,
            budget,
            founder_stage: founderStage,
            target_countries: targetCountries,
          }),
        });

        if (!res.ok) {
          const msg = await res.text();
          throw new Error(msg || `Agent call failed (${res.status})`);
        }

        const json = await res.json();
        const result: AgentResult = json.result;

        if (result.status === "error") {
          throw new Error(result.summary ?? "Agent returned an error");
        }

        updateAgentResult(agentName, result);
        _setState(agentKey, { loading: false, done: true });
        return result;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        _setState(agentKey, { loading: false, error: message });
        return null;
      }
    },
    [sessionId, currentIdea, startupType, budget, founderStage, targetCountries, updateAgentResult, _setState]
  );

  /** Download a report file (PDF / PPTX / hiring-csv) from the backend. */
  const downloadReport = useCallback(
    async (type: ReportType, downloadKey?: string): Promise<boolean> => {
      const key = downloadKey ?? type;
      _setState(key, { loading: true, error: null, done: false });

      try {
        if (!sessionId) throw new Error("No active session. Please run an analysis first.");

        const endpoint =
          type === "hiring-csv"
            ? `${API}/api/reports/hiring-csv`
            : `${API}/api/reports/${type}`;

        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId }),
        });

        if (!res.ok) throw new Error(`Download failed (${res.status})`);

        const blob = await res.blob();
        const url  = window.URL.createObjectURL(blob);
        const a    = document.createElement("a");
        a.href = url;

        const dateStr = new Date().toISOString().split("T")[0];
        const ext = type === "pptx" ? "pptx" : type === "hiring-csv" ? "csv" : "pdf";
        const label =
          type === "pptx" ? "PitchDeck" : type === "hiring-csv" ? "HiringRoadmap" : "VentureReport";
        a.download = `VentureOS_${label}_${dateStr}.${ext}`;

        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();

        _setState(key, { loading: false, done: true });
        return true;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        _setState(key, { loading: false, error: message });
        return false;
      }
    },
    [sessionId, _setState]
  );

  /** Convenience: get state for a given key with safe defaults. */
  const getState = useCallback(
    (key: string): ReportState => states[key] ?? initialState,
    [states]
  );

  /** Reset a single report's state (e.g. to allow retry). */
  const resetState = useCallback(
    (key: string) => _setState(key, { loading: false, error: null, done: false }),
    [_setState]
  );

  return { callOnDemand, downloadReport, getState, resetState };
}
