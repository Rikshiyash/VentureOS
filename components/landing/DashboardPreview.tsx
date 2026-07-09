import React from 'react';
import { LayoutDashboard, PieChart, ShieldAlert, Presentation, Users, FileText, CheckCircle2, Loader2 } from 'lucide-react';
import MetricCard from '../ui/MetricCard';

export default function DashboardPreview() {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16 relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Your Entire Venture, In One Dashboard
          </h2>
        </div>

        <div className="relative max-w-5xl mx-auto">
          {/* Floating Badge */}
          <div className="absolute -top-6 -right-4 lg:-right-10 z-20 bg-white shadow-xl border border-green-100 px-4 py-2 rounded-full flex items-center gap-2 animate-bounce">
            <span className="text-[var(--color-venture-green)]">⚡</span>
            <span className="text-sm font-semibold text-gray-800">Live Streaming — Agents Running in Real-time</span>
          </div>

          {/* Browser Frame */}
          <div className="rounded-2xl shadow-2xl border border-gray-200 bg-white overflow-hidden flex flex-col h-[600px] relative z-10">
            
            {/* Browser Top Bar */}
            <div className="h-12 bg-gray-50 border-b border-gray-200 flex items-center px-4 gap-4">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="flex-1 max-w-md mx-auto bg-white border border-gray-200 rounded-md h-7 flex items-center justify-center text-xs text-gray-500">
                ventureos.app/dashboard
              </div>
            </div>

            {/* Dashboard Content */}
            <div className="flex flex-1 overflow-hidden">
              
              {/* Sidebar */}
              <div className="w-64 bg-gray-50 border-r border-gray-200 hidden md:flex flex-col p-4">
                <div className="flex items-center gap-2 font-bold text-gray-900 mb-8 px-2">
                  <div className="w-6 h-6 bg-[var(--color-venture-green)] rounded-md flex items-center justify-center text-white text-xs">V</div>
                  VentureOS
                </div>
                <nav className="flex flex-col gap-1">
                  <a href="#" className="flex items-center gap-3 px-2 py-2 bg-white rounded-lg border border-gray-200 text-sm font-medium text-[var(--color-venture-dark)] shadow-sm">
                    <LayoutDashboard className="w-4 h-4 text-[var(--color-venture-green)]" /> Overview
                  </a>
                  <a href="#" className="flex items-center gap-3 px-2 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg">
                    <PieChart className="w-4 h-4" /> Market Research
                  </a>
                  <a href="#" className="flex items-center gap-3 px-2 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg">
                    <ShieldAlert className="w-4 h-4" /> Risk Analysis
                  </a>
                  <a href="#" className="flex items-center gap-3 px-2 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg">
                    <Presentation className="w-4 h-4" /> Pitch Deck
                  </a>
                  <a href="#" className="flex items-center gap-3 px-2 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg">
                    <Users className="w-4 h-4" /> Team Planner
                  </a>
                  <a href="#" className="flex items-center gap-3 px-2 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg mt-auto">
                    <FileText className="w-4 h-4" /> All Reports
                  </a>
                </nav>
              </div>

              {/* Main Area */}
              <div className="flex-1 bg-white p-6 overflow-y-auto">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">Startup Analysis — SaaS Idea</h1>
                
                {/* Metric Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  <MetricCard label="TAM Detected" value="$420M" highlight={true} trend="Growing 12% YoY" />
                  <MetricCard label="Risk Score" value="Low" />
                  <MetricCard label="Burn Rate" value="$42K/mo" />
                  <MetricCard label="MVP ETA" value="67 days" />
                </div>

                {/* Bottom Section */}
                <div className="grid lg:grid-cols-3 gap-8">
                  
                  {/* Left Column: Charts */}
                  <div className="lg:col-span-2 border border-gray-100 rounded-xl p-5 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Initial Budget Allocation</h3>
                    <div className="space-y-4">
                      {/* Product Dev */}
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-700">Product Development</span>
                          <span className="font-semibold text-gray-900">45%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div className="bg-[var(--color-venture-green)] h-2 rounded-full w-[45%]" />
                        </div>
                      </div>
                      {/* Marketing */}
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-700">Marketing & Sales</span>
                          <span className="font-semibold text-gray-900">25%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div className="bg-[var(--color-venture-dark)] h-2 rounded-full w-[25%]" />
                        </div>
                      </div>
                      {/* Legal/Ops */}
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-700">Legal & Operations</span>
                          <span className="font-semibold text-gray-900">15%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div className="bg-green-300 h-2 rounded-full w-[15%]" />
                        </div>
                      </div>
                       {/* Team */}
                       <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-700">Team expansion</span>
                          <span className="font-semibold text-gray-900">15%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div className="bg-gray-300 h-2 rounded-full w-[15%]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Agents Status */}
                  <div className="border border-gray-100 rounded-xl p-5 shadow-sm bg-gray-50/50">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Agents Status</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[var(--color-venture-green)]" />
                          <span className="text-sm font-medium text-gray-700">Market Research</span>
                        </div>
                        <span className="text-xs font-semibold text-[var(--color-venture-green)] bg-green-100 px-2 py-1 rounded-md">Done</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[var(--color-venture-green)]" />
                          <span className="text-sm font-medium text-gray-700">Competitor Intel</span>
                        </div>
                        <span className="text-xs font-semibold text-[var(--color-venture-green)] bg-green-100 px-2 py-1 rounded-md">Done</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                          <span className="text-sm font-medium text-gray-700">Risk Assessment</span>
                        </div>
                        <span className="text-xs font-semibold text-blue-500 bg-blue-50 px-2 py-1 rounded-md">Running...</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                          <span className="text-sm font-medium text-gray-700">Pitch Coach</span>
                        </div>
                        <span className="text-xs font-semibold text-blue-500 bg-blue-50 px-2 py-1 rounded-md">Running...</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
