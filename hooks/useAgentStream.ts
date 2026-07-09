import { useCallback, useRef } from "react";
import { useVentureStore } from "@/store/ventureStore";
import { StreamEvent } from "@/types/venture";

export function useAgentStream() {
  const {
    currentIdea,
    startupName,
    problemStatement,
    startupType,
    budget,
    founderStage,
    teamSize,
    teamExperience,
    targetCountries,
    setAnalyzing,
    setSessionId,
    setProgress,
    updateAgentResult,
    resetAnalysis,
  } = useVentureStore();

  const abortControllerRef = useRef<AbortController | null>(null);

  const startAnalysis = useCallback(async () => {
    if (!currentIdea.trim()) return;

    resetAnalysis();
    setAnalyzing(true);
    setProgress(0.01); // Start loader

    // Abort previous if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      // POST request to stream endpoint
      const fullIdea = `Startup Name: ${startupName || 'N/A'}
Problem to Solve: ${problemStatement || 'N/A'}
Solution / Idea: ${currentIdea}`;

      const response = await fetch("/api/analyze/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          idea: fullIdea,
          startup_type: startupType,
          founder_stage: founderStage,
          budget: budget,
          team_size: teamSize,
          team_experience: teamExperience,
          target_countries: targetCountries,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.body) {
        throw new Error("No readable stream available");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        
        // Process SSE lines
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || ""; // Keep the last incomplete chunk in buffer

        for (const block of lines) {
          const linesInBlock = block.split("\n");
          for (const line of linesInBlock) {
            if (line.startsWith("data: ")) {
              try {
                const dataStr = line.replace("data: ", "").trim();
                if (!dataStr) continue;

                const event: StreamEvent = JSON.parse(dataStr);
                
                if (event.event === "job_started" && event.job_id) {
                  setSessionId(event.job_id);
                } else if (event.progress !== undefined) {
                  setProgress(event.progress);
                }
                
                if (event.event === "agent_done" && event.result) {
                  updateAgentResult(event.result.agent_name, event.result);
                } else if (event.event === "analysis_complete") {
                  setAnalyzing(false);
                  setProgress(1.0);
                }

              } catch (err) {
                console.error("Failed to parse SSE JSON:", err);
              }
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name !== "AbortError") {
        console.error("Stream error:", error);
        setAnalyzing(false);
      }
    }
  }, [
    currentIdea,
    startupName,
    problemStatement,
    startupType,
    founderStage,
    budget,
    teamSize,
    teamExperience,
    targetCountries,
    resetAnalysis,
    setAnalyzing,
    setProgress,
    setSessionId,
    updateAgentResult,
  ]);

  const stopAnalysis = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setAnalyzing(false);
    }
  }, [setAnalyzing]);

  return { startAnalysis, stopAnalysis };
}
