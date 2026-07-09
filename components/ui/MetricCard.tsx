import React from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  trend?: string;
  highlight?: boolean;
}

export default function MetricCard({ label, value, trend, highlight }: MetricCardProps) {
  return (
    <div className={`p-4 rounded-xl border ${highlight ? 'border-[var(--color-venture-green)] bg-[var(--color-venture-surface)]' : 'border-gray-100 bg-white'}`}>
      <p className="text-sm font-semibold text-gray-500 mb-1 uppercase tracking-wider">{label}</p>
      <div className="flex items-end gap-2">
        <p className={`text-2xl font-bold ${highlight ? 'text-[var(--color-venture-dark)]' : 'text-gray-900'}`}>
          {value}
        </p>
        {trend && (
          <span className="text-sm font-medium text-[var(--color-venture-green)] mb-1">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
