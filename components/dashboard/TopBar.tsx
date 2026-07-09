"use client";

import { useVentureStore } from "@/store/ventureStore";
import { usePathname } from "next/navigation";
import { Bell, RefreshCw, Download, Menu, Zap } from "lucide-react";

interface TopBarProps {
  onMenuClick?: () => void;
}

export function TopBar({ onMenuClick }: TopBarProps) {
  const pathname = usePathname();
  const { currentIdea, startupType, isAnalyzing } = useVentureStore();

  const getBreadcrumb = () => {
    if (pathname === "/dashboard") return "Overview";
    const parts = pathname.split("/");
    const last = parts[parts.length - 1];
    return last.charAt(0).toUpperCase() + last.slice(1).replace("-", " ");
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 sticky top-0 z-10 flex items-center justify-between px-4 md:px-6 shrink-0">
      
      {/* Left section: Hamburger (Mobile) + Breadcrumb (Desktop) */}
      <div className="flex items-center shrink-0">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors mr-2"
        >
          <Menu size={24} />
        </button>

        {/* Mobile Logo (only shown when Sidebar is hidden) */}
        <div className="lg:hidden flex items-center space-x-1 mr-4">
          <Zap className="h-5 w-5 text-[#22C55E] fill-current" />
          <span className="font-bold text-lg tracking-tight hidden sm:block">VentureOS</span>
        </div>

        <div className="hidden lg:block text-sm text-gray-500 font-medium truncate">
          Dashboard <span className="mx-2">/</span> <span className="text-gray-900">{getBreadcrumb()}</span>
        </div>
      </div>

      {/* Center Idea Title - Hidden on small mobile */}
      <div className="flex-1 hidden sm:flex justify-center items-center px-4 min-w-0">
        {currentIdea ? (
          <h2 className="text-sm md:text-lg font-semibold text-gray-900 truncate">
            {currentIdea}
          </h2>
        ) : (
          <h2 className="text-sm md:text-lg font-medium text-gray-400 italic truncate">No idea entered yet</h2>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center justify-end space-x-2 md:space-x-4 shrink-0">
        {/* Startup Type Badge */}
        <span className="hidden md:inline-block bg-[#22C55E] text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm truncate max-w-[120px]">
          {startupType}
        </span>

        {/* Action Buttons */}
        <button 
          className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors p-2 md:p-0 rounded-lg hover:bg-gray-100 md:hover:bg-transparent"
          disabled={isAnalyzing}
          title="Re-run analysis"
        >
          <RefreshCw size={18} className={`md:mr-2 ${isAnalyzing ? 'animate-spin text-gray-400' : ''}`} />
          <span className="hidden md:inline">Re-run</span>
        </button>

        <button 
          className="flex items-center bg-[#22C55E] hover:bg-[#15803D] text-white text-sm font-medium p-2 md:px-4 md:py-1.5 rounded-lg transition-colors shadow-sm"
          title="Export report"
        >
          <Download size={18} className="md:mr-2" />
          <span className="hidden md:inline">Export</span>
        </button>

        <div className="hidden md:block w-px h-6 bg-gray-200 mx-1"></div>

        <button className="text-gray-400 hover:text-gray-600 relative p-2 rounded-lg hover:bg-gray-100 hidden sm:block">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
        </button>

        <div className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center font-semibold text-sm text-gray-600 shrink-0">
          AP
        </div>
      </div>
    </header>
  );
}
