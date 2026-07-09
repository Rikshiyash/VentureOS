import React from 'react';

export default function Avatar3D() {
  return (
    <div className="relative w-[500px] h-[500px] flex items-center justify-center animate-float scale-75 md:scale-100 origin-center">
      {/* Glow Behind */}
      <div className="absolute inset-0 bg-[var(--color-venture-green)]/10 blur-3xl rounded-full translate-y-10" />

      {/* Main Avatar Container */}
      <div className="relative z-10 w-[300px] h-[400px] flex flex-col items-center justify-end">
        {/* Head area */}
        <div className="relative z-20 flex flex-col items-center -mb-8">
          {/* Hair */}
          <div className="w-[160px] h-[70px] avatar-hair shadow-xl" />
          
          {/* Face */}
          <div className="w-[140px] h-[120px] avatar-head relative -mt-4 z-10 rounded-[40px]">
            {/* Eyes */}
            <div className="absolute top-10 w-full flex justify-center gap-10">
              <div className="w-4 h-4 bg-gray-800 rounded-full" />
              <div className="w-4 h-4 bg-gray-800 rounded-full" />
            </div>
            {/* Glasses */}
            <div className="absolute top-8 w-full flex justify-center gap-2">
              <div className="w-12 h-8 border-2 border-gray-800 rounded-lg" />
              <div className="w-4 h-[2px] bg-gray-800 mt-4" />
              <div className="w-12 h-8 border-2 border-gray-800 rounded-lg" />
            </div>
          </div>
          
          {/* Beard */}
          <div className="w-[150px] h-[60px] avatar-beard -mt-6 z-20 flex justify-center pt-2">
             <div className="w-6 h-2 bg-pink-300 rounded-full mt-2" />
          </div>
        </div>

        {/* Body/Jacket */}
        <div className="w-[280px] h-[200px] avatar-jacket relative z-10 flex justify-center pt-8 overflow-hidden">
            {/* Inner shirt */}
            <div className="w-[80px] h-full bg-white relative z-0 before:absolute before:content-[''] before:w-full before:h-8 before:bg-gray-100">
               {/* Tie */}
               <div className="w-4 h-24 bg-[var(--color-venture-dark)] mx-auto mt-8 relative z-10" style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}/>
            </div>
            {/* Lapels */}
            <div className="absolute top-0 left-1/2 -translate-x-[110px] w-[80px] h-full bg-green-700/20 transform skew-x-12 z-10" />
            <div className="absolute top-0 right-1/2 translate-x-[110px] w-[80px] h-full bg-green-700/20 transform -skew-x-12 z-10" />
        </div>
      </div>

      {/* Hologram Tablet */}
      <div className="absolute bottom-10 right-0 z-30 hologram-tablet w-[220px] h-[160px] rounded-xl p-4 flex flex-col gap-3 transform rotate-[-10deg] translate-x-10 translate-y-10 group hover:rotate-0 transition-transform duration-500">
        <div className="w-full flex justify-between items-center">
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-red-400" />
            <div className="w-2 h-2 rounded-full bg-yellow-400" />
            <div className="w-2 h-2 rounded-full bg-green-400" />
          </div>
          <div className="text-[10px] font-mono text-green-400">ANALYSIS</div>
        </div>
        {/* Fake chart bars */}
        <div className="flex items-end gap-2 h-16 mt-2 border-b border-green-500/30 pb-1">
          <div className="w-6 bg-green-400/80 rounded-t-sm h-6" />
          <div className="w-6 bg-green-400/60 rounded-t-sm h-10" />
          <div className="w-6 bg-[var(--color-venture-green)] rounded-t-sm h-full" />
          <div className="w-6 bg-green-300/80 rounded-t-sm h-12" />
        </div>
        <div className="h-2 w-3/4 bg-green-400/20 rounded-full" />
        <div className="h-2 w-1/2 bg-green-400/20 rounded-full" />
      </div>

      {/* Floating Status Card */}
      <div className="absolute bottom-32 -left-10 z-40 bg-white/90 backdrop-blur-md rounded-xl p-3 shadow-2xl border border-gray-100 flex items-center gap-3 animate-[fade-in-right_0.8s_ease-out]">
        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
          <svg className="w-5 h-5 text-[var(--color-venture-green)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-500">Market Size Detected</p>
          <p className="text-sm font-bold text-gray-900">$420M TAM</p>
        </div>
      </div>
    </div>
  );
}
