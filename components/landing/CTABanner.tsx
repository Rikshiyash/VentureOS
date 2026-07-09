import React from 'react';
import Link from 'next/link';

export default function CTABanner() {
  return (
    <section className="py-24 bg-gradient-to-r from-[var(--color-venture-dark)] to-[#166534] relative overflow-hidden">
      
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-black opacity-10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2 pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 tracking-tight">
          Your Venture Starts With One Idea
        </h2>
        
        <p className="text-xl md:text-2xl text-white/80 mb-10 max-w-2xl mx-auto">
          Paste your idea. Let 10+ AI agents do the rest.
        </p>

        <Link href="/dashboard" className="bg-white hover:bg-gray-100 text-[var(--color-venture-dark)] px-10 py-4 rounded-full font-bold text-lg transition-transform hover:scale-105 shadow-[0_0_40px_rgba(255,255,255,0.3)] flex items-center justify-center gap-2 mx-auto active:scale-95">
          Analyze My Idea Free <span>→</span>
        </Link>

        <div className="mt-8 flex flex-col md:flex-row items-center justify-center gap-4 text-white/70 text-sm font-medium">
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            No credit card
          </span>
          <span className="hidden md:block w-1 h-1 bg-white/30 rounded-full" />
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            No setup
          </span>
          <span className="hidden md:block w-1 h-1 bg-white/30 rounded-full" />
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Results in 5 minutes
          </span>
        </div>

      </div>
    </section>
  );
}
