import { create } from "zustand";
import { AgentResult } from "@/types/venture";

interface VentureState {
  currentIdea: string;
  startupName: string;
  problemStatement: string;
  startupType: string;
  budget: number;
  founderStage: string;
  teamSize: number | null;
  teamExperience: number | null;
  targetCountries: string[];
  agentResults: Record<string, AgentResult>;
  isAnalyzing: boolean;
  sessionId: string | null;
  overallProgress: number;

  setIdea: (idea: string) => void;
  setStartupName: (name: string) => void;
  setProblemStatement: (problem: string) => void;
  setStartupType: (type: string) => void;
  setBudget: (budget: number) => void;
  setFounderStage: (stage: string) => void;
  setTeamSize: (size: number | null) => void;
  setTeamExperience: (exp: number | null) => void;
  setTargetCountries: (countries: string[]) => void;
  setAnalyzing: (isAnalyzing: boolean) => void;
  setSessionId: (id: string | null) => void;
  setProgress: (progress: number) => void;
  updateAgentResult: (agentName: string, result: AgentResult) => void;
  resetAnalysis: () => void;
}

export const useVentureStore = create<VentureState>((set) => ({
  currentIdea: "",
  startupName: "",
  problemStatement: "",
  startupType: "SaaS",
  budget: 250000,
  founderStage: "early_startup",
  teamSize: null,
  teamExperience: null,
  targetCountries: ["India"],
  agentResults: {},
  isAnalyzing: false,
  sessionId: null,
  overallProgress: 0,

  setIdea: (currentIdea) => set({ currentIdea }),
  setStartupName: (startupName) => set({ startupName }),
  setProblemStatement: (problemStatement) => set({ problemStatement }),
  setStartupType: (startupType) => set({ startupType }),
  setBudget: (budget) => set({ budget }),
  setFounderStage: (founderStage) => set({ founderStage }),
  setTeamSize: (teamSize) => set({ teamSize }),
  setTeamExperience: (teamExperience) => set({ teamExperience }),
  setTargetCountries: (targetCountries) => set({ targetCountries }),
  setAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  setSessionId: (sessionId) => set({ sessionId }),
  setProgress: (overallProgress) => set({ overallProgress }),
  
  updateAgentResult: (agentName, result) =>
    set((state) => ({
      agentResults: {
        ...state.agentResults,
        [agentName]: result,
      },
    })),
    
  resetAnalysis: () =>
    set({
      agentResults: {},
      isAnalyzing: false,
      sessionId: null,
      overallProgress: 0,
    }),
}));
