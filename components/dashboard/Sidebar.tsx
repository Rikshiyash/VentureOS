"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useVentureStore } from "@/store/ventureStore";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import {
  Search,
  CheckCircle,
  AlertTriangle,
  Crosshair,
  Calculator,
  Users,
  Calendar,
  Activity,
  FileText,
  Presentation,
  Briefcase,
  Settings,
} from "lucide-react";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const sessionId = useVentureStore((state) => state.sessionId);

  const navGroups = [
    {
      label: "ANALYSIS",
      items: [
        { name: "Market Research", href: "/dashboard/market", icon: Search },
        { name: "Feasibility Analysis", href: "/dashboard", icon: CheckCircle },
        { name: "Risk Assessment", href: "/dashboard/risk", icon: AlertTriangle },
        { name: "Competitor Intel", href: "/dashboard/market", icon: Crosshair },
      ],
    },
    {
      label: "PLANNING",
      items: [
        { name: "Budget Planner", href: "/dashboard/budget", icon: Calculator },
        { name: "Team Builder", href: "/dashboard/budget", icon: Users },
        { name: "90-Day Roadmap", href: "/dashboard/reports", icon: Calendar },
        { name: "Burn Rate", href: "/dashboard/budget", icon: Activity },
      ],
    },
    {
      label: "OUTPUT",
      items: [
        { name: "Venture Report", href: "/dashboard/reports", icon: FileText },
        { name: "Pitch Deck", href: "/dashboard/reports", icon: Presentation },
        { name: "Hiring Roadmap", href: "/dashboard/reports", icon: Briefcase },
      ],
    },
  ];

  const sidebarContent = (
    <aside className="w-60 bg-[#111827] text-white flex flex-col h-full">
      <div className="p-5">
        {/* Logo + Close button on mobile */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="flex items-center space-x-2" onClick={onClose}>
            <div className="text-[#22C55E]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="currentColor" />
              </svg>
            </div>
            <span className="font-bold text-xl tracking-tight">VentureOS</span>
            <span className="bg-[#1F2937] text-[10px] px-1.5 py-0.5 rounded font-semibold text-gray-300">PRO</span>
          </Link>
          {/* Close button visible only on mobile */}
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* New Idea Btn */}
        <Link href="/dashboard" onClick={onClose}>
          <button className="w-full bg-[#22C55E] hover:bg-[#15803D] text-white font-medium py-2 px-4 rounded-xl transition-colors flex items-center justify-center">
            + New Idea
          </button>
        </Link>
      </div>

      <nav className="flex-1 px-3 space-y-6 pb-6 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {navGroups.map((group) => (
          <div key={group.label}>
            <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              {group.label}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm transition-all",
                      isActive
                        ? "bg-[#1F2937] text-white border-l-2 border-[#22C55E]"
                        : "text-gray-400 hover:text-white hover:bg-[#1F2937]"
                    )}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        <div>
          <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            HISTORY
          </h3>
          <div className="px-3 space-y-2">
            {sessionId ? (
              <div className="text-sm text-gray-400 flex flex-col gap-1 cursor-pointer hover:text-white">
                <span className="truncate w-full block">Current Session</span>
                <span className="text-xs text-gray-600">Active</span>
              </div>
            ) : (
              <span className="text-sm text-gray-600 px-1">No recent history</span>
            )}
          </div>
        </div>
      </nav>

      {/* Bottom Profile / Upgrade */}
      <div className="p-4 border-t border-gray-800">
        <div className="bg-gradient-to-br from-[#15803D] to-[#22C55E] rounded-xl p-3 mb-4 cursor-pointer hover:opacity-90 transition-opacity shadow-lg">
          <p className="text-sm font-semibold text-white">Upgrade to Pro</p>
          <p className="text-xs text-green-100 mt-1">Unlock Vector Memory + Multi-Session History</p>
        </div>

        <div className="flex items-center justify-between px-1 cursor-pointer hover:bg-[#1F2937] p-2 rounded-lg transition-colors">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center font-semibold text-sm text-gray-300">
              AP
            </div>
            <span className="text-sm font-medium text-gray-300">Arun Panchal</span>
          </div>
          <Settings size={18} className="text-gray-500" />
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop: fixed sidebar */}
      <div className="hidden lg:block w-60 flex-shrink-0">
        <div className="fixed left-0 top-0 h-screen w-60 bg-[#111827]">
          {sidebarContent}
        </div>
      </div>

      {/* Mobile: slide-over drawer */}
      <div className={cn("lg:hidden fixed inset-0 z-50 transition-all duration-300", isOpen ? "visible" : "invisible")}>
        {/* Backdrop */}
        <div
          className={cn(
            "absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300",
            isOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={onClose}
        />
        {/* Drawer */}
        <div
          className={cn(
            "absolute left-0 top-0 h-full transition-transform duration-300 ease-out",
            isOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {sidebarContent}
        </div>
      </div>
    </>
  );
}


