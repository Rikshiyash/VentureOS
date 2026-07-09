import React from 'react';
import { LucideIcon } from 'lucide-react';

interface AgentCardProps {
  icon: LucideIcon;
  name: string;
  description: string;
  delay?: number;
}

export default function AgentCard({ icon: Icon, name, description, delay = 0 }: AgentCardProps) {
  return (
    <div 
      className="bg-[#1A2E1A] border border-[var(--color-venture-green)]/20 rounded-xl p-5 transition-all duration-300 hover:border-green-500/60 hover:bg-[#1F3A1F] hover:shadow-[0_0_20px_rgba(34,197,94,0.15)] group"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-green-500/20 transition-colors">
        <Icon className="w-6 h-6 text-[var(--color-venture-green)]" />
      </div>
      <h3 className="text-white font-semibold mb-2">{name}</h3>
      <p className="text-sm text-gray-400 line-clamp-2">{description}</p>
    </div>
  );
}
