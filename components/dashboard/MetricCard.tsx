"use client";

import { useVentureStore } from "@/store/ventureStore";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string;
  subtitle: string;
  trend: "up" | "down" | "neutral";
  badge?: string;
  className?: string;
}

export function MetricCard({ title, value, subtitle, trend, badge, className }: MetricCardProps) {
  return (
    <div className={cn("bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow relative overflow-hidden", className)}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        {badge && (
          <span className="bg-[#DCFCE7] text-[#15803D] text-[10px] font-bold px-2 py-0.5 rounded-full">
            {badge}
          </span>
        )}
      </div>
      
      <div className="flex items-baseline space-x-2">
        <h2 className="text-2xl font-bold text-gray-900">{value}</h2>
        {trend === "up" && <span className="text-red-500 text-sm font-bold">↑</span>}
        {trend === "down" && <span className="text-[#22C55E] text-sm font-bold">↓</span>}
      </div>
      
      <p className="text-xs text-gray-400 mt-2">{subtitle}</p>

      {/* Decorative sparkline via CSS */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent to-gray-50 opacity-50"></div>
    </div>
  );
}
