export type AgentStatus = "running" | "done" | "error";

export interface AgentResult {
  agent_name: string;
  status: AgentStatus;
  data: any;
  summary: string;
  elapsed_ms: number;
}

export interface StreamEvent {
  event: "agent_start" | "agent_done" | "agent_error" | "analysis_complete" | "job_started";
  agent: string;
  result?: AgentResult;
  progress: number;
  session_id?: string;
  job_id?: string;
}

export interface AnalysisResponse {
  session_id: string;
  idea: string;
  startup_type: string;
  budget: number;
  research?: any;
  market_data?: any;
  feasibility?: any;
  risks?: any;
  synthesis?: any;
}
