"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, TrendingUp, AlertTriangle, Calculator, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Market", href: "/dashboard/market", icon: TrendingUp },
  { name: "Risk", href: "/dashboard/risk", icon: AlertTriangle },
  { name: "Budget", href: "/dashboard/budget", icon: Calculator },
  { name: "Reports", href: "/dashboard/reports", icon: FileText },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 flex items-stretch"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive =
          tab.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "relative flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-[10px] font-semibold transition-colors",
              isActive
                ? "text-[#22C55E]"
                : "text-gray-400 hover:text-gray-700"
            )}
          >
            {isActive && (
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#22C55E] rounded-full" />
            )}
            <Icon
              size={20}
              className={cn(
                "transition-transform",
                isActive && "scale-110"
              )}
            />
            <span>{tab.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
