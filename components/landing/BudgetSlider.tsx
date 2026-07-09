"use client";

import React, { useState, useMemo } from 'react';

const STARTUP_TYPES = {
  SaaS: { prod: 35, mktg: 20, team: 25, legal: 10, ops: 10 },
  Marketplace: { prod: 30, mktg: 35, team: 20, legal: 5, ops: 10 },
  Fintech: { prod: 25, mktg: 15, team: 25, legal: 25, ops: 10 },
  AI: { prod: 50, mktg: 10, team: 20, legal: 5, ops: 15 },
  D2C: { prod: 20, mktg: 40, team: 15, legal: 5, ops: 20 },
  'Deep Tech': { prod: 45, mktg: 5, team: 30, legal: 10, ops: 10 }
};

type StartupType = keyof typeof STARTUP_TYPES;

export default function BudgetSlider() {
  const [budget, setBudget] = useState<number>(500000);
  const [type, setType] = useState<StartupType>('SaaS');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const allocs = STARTUP_TYPES[type];

  const segments = [
    { label: 'Product Dev', percent: allocs.prod, color: 'bg-[var(--color-venture-green)]' },
    { label: 'Marketing', percent: allocs.mktg, color: 'bg-green-400' },
    { label: 'Team', percent: allocs.team, color: 'bg-green-600' },
    { label: 'Legal', percent: allocs.legal, color: 'bg-gray-400' },
    { label: 'Ops', percent: allocs.ops, color: 'bg-gray-200' }
  ];

  return (
    <section className="py-24 bg-[var(--color-venture-surface)] relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            See How Your Budget Gets Allocated
          </h2>
          <p className="text-gray-600">
            Powered by VentureOS Investment Planner Agent
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-green-100">
          
          {/* Amount Display and Input */}
          <div className="flex flex-col items-center justify-center mb-8">
            <span className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-4 block">Total Budget</span>
            <div className="flex items-center gap-2">
              <span className="text-4xl md:text-5xl font-black text-[var(--color-venture-dark)]">$</span>
              <input
                type="number"
                min="0"
                value={budget || ""}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="text-4xl md:text-5xl font-black text-[var(--color-venture-dark)] bg-transparent border-b-2 border-gray-200 focus:border-[var(--color-venture-green)] outline-none text-center w-48 transition-colors"
                placeholder="50000"
              />
            </div>
          </div>

          {/* Range Slider */}
          <div className="mb-12">
            <input 
              type="range" 
              min="10000" 
              max="5000000" 
              step="10000" 
              value={budget} 
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[var(--color-venture-green)] hover:accent-[var(--color-venture-dark)] transition-all"
            />
            <div className="flex justify-between text-sm text-gray-400 font-medium mt-2 px-1">
              <span>$10K</span>
              <span>$5M</span>
            </div>
          </div>

          {/* Type Selector */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {(Object.keys(STARTUP_TYPES) as StartupType[]).map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                  type === t 
                    ? 'bg-[var(--color-venture-dark)] text-white shadow-md' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Stacked Bar */}
          <div className="space-y-6">
            {/* The Bar */}
            <div className="h-6 w-full rounded-full overflow-hidden flex shadow-inner">
              {segments.map((seg, idx) => (
                <div 
                  key={idx}
                  className={`h-full ${seg.color} transition-all duration-500 ease-in-out`}
                  style={{ width: `${seg.percent}%` }}
                  title={`${seg.label}: ${seg.percent}%`}
                />
              ))}
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-4 border-t border-gray-100">
              {segments.map((seg, idx) => (
                <div key={idx} className="flex flex-col items-center text-center">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-3 h-3 rounded-full ${seg.color}`} />
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{seg.label}</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900">
                    {formatCurrency(budget * (seg.percent / 100))}
                  </span>
                  <span className="text-sm text-gray-400 font-medium">
                    {seg.percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
