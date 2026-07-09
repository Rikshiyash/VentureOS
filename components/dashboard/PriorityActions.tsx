"use client";

import { useVentureStore } from "@/store/ventureStore";
import { CheckSquare, Square, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ActionItem {
  id: number;
  label: string;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  done: boolean;
  rationale: string;
}

export function PriorityActions() {
  const { agentResults } = useVentureStore();
  
  // Try to load from MVP Planner or Risk Agent, else show defaults
  const mvpTasks = agentResults["MVP Planner"]?.data?.top_tasks || [];
  
  const [items, setItems] = useState<ActionItem[]>(
    mvpTasks.length > 0 
      ? mvpTasks.map((t: string, i: number) => ({
          id: i,
          label: t,
          priority: i === 0 ? "CRITICAL" : i === 1 ? "HIGH" : "MEDIUM",
          done: false,
          rationale: "Identified by AI as a core blocker for launch.",
        }))
      : [
          { id: 1, label: "Validate payment processor compliance", priority: "CRITICAL", done: false, rationale: "Required before handling transactions." },
          { id: 2, label: "File LLC / register business entity", priority: "HIGH", done: false, rationale: "Protects personal assets." },
          { id: 3, label: "Design MVP wireframes", priority: "MEDIUM", done: false, rationale: "Needed for engineering handoff." },
          { id: 4, label: "Set up social media presence", priority: "LOW", done: false, rationale: "Builds early waitlist." },
        ]
  );

  const toggleDone = (id: number) => {
    setItems(items.map(i => i.id === id ? { ...i, done: !i.done } : i));
  };

  const getPriorityColor = (p: string) => {
    switch(p) {
      case "CRITICAL": return "bg-red-100 text-red-700 border-red-200";
      case "HIGH": return "bg-orange-100 text-orange-700 border-orange-200";
      case "MEDIUM": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "LOW": return "bg-green-100 text-green-700 border-green-200";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 h-[500px] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">Priority Ranking</h3>
        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-medium">
          {items.filter(i => i.done).length} / {items.length} Done
        </span>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-3">
        {items.map((item) => (
          <div 
            key={item.id} 
            className={cn(
              "group p-3 rounded-xl border transition-all hover:border-gray-300 flex items-start space-x-3 cursor-pointer",
              item.done ? "bg-gray-50 border-gray-100" : "bg-white border-gray-200"
            )}
            onClick={() => toggleDone(item.id)}
          >
            <div className="mt-0.5">
              {item.done ? (
                <CheckSquare size={18} className="text-[#22C55E]" />
              ) : (
                <Square size={18} className="text-gray-300 group-hover:text-gray-400" />
              )}
            </div>
            
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <p className={cn(
                  "text-sm font-medium transition-all",
                  item.done ? "text-gray-400 line-through" : "text-gray-800"
                )}>
                  {item.label}
                </p>
                <ChevronRight size={16} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              
              <div className="flex items-center space-x-2 mt-2">
                <span className={cn(
                  "text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wide",
                  getPriorityColor(item.priority),
                  item.done && "opacity-50"
                )}>
                  {item.priority}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
