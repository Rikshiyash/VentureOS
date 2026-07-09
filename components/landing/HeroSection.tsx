"use client";

import React from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { motion } from 'framer-motion';
import Avatar3D from '../ui/Avatar3D';

export default function HeroSection() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  return (
    <section className="relative pt-24 pb-16 lg:pt-40 lg:pb-28 overflow-hidden min-h-screen flex items-center">
      {/* Background with radial gradient and grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_70%_50%,#DCFCE7,#FFFFFF)] -z-20" />
      <div className="absolute inset-0 bg-grid-pattern opacity-50 -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full mt-10 lg:mt-0">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          
          {/* Left Column - Text Content */}
          <motion.div 
            className="flex flex-col items-start text-left"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-[var(--color-venture-dark)] text-xs font-semibold tracking-wide uppercase mb-6">
              <span className="text-[var(--color-venture-green)]">✦</span> AI-Powered Startup OS
            </motion.div>
            
            <motion.h1 variants={itemVariants} className="text-4xl sm:text-6xl lg:text-[72px] font-extrabold leading-[1.1] tracking-tight text-gray-900 mb-6">
              Turn Your Idea Into a <br className="hidden sm:block" />
              <span className="text-[var(--color-venture-green)]">Fundable Venture</span>
            </motion.h1>
            
            <motion.p variants={itemVariants} className="text-base sm:text-xl text-gray-600 mb-8 max-w-2xl leading-[1.7]">
              VentureOS deploys 10+ specialized AI agents to validate your idea, build your pitch deck, estimate costs, assess risks, and plan your 90-day MVP — in minutes.
            </motion.p>
            
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mb-12">
              <Link href="/dashboard" className="bg-[var(--color-venture-green)] hover:bg-[var(--color-venture-dark)] text-white px-8 py-3.5 rounded-full font-semibold transition-colors shadow-lg shadow-green-500/30 flex items-center justify-center gap-2 w-full sm:w-auto">
                Analyze My Idea <span>→</span>
              </Link>
              <button className="bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 px-8 py-3.5 rounded-full font-semibold transition-colors flex items-center justify-center gap-2 w-full sm:w-auto">
                <Play className="w-5 h-5 fill-gray-900" /> Watch Demo
              </button>
            </motion.div>
            
            {/* Stats Row */}
            <motion.div variants={itemVariants} className="flex items-center gap-4 sm:gap-10 border-t border-gray-200 pt-8 w-full overflow-x-auto pb-2">
              <div className="flex flex-col min-w-[80px]">
                <span className="text-2xl sm:text-3xl font-bold text-[var(--color-venture-green)]">10+</span>
                <span className="text-xs sm:text-sm text-gray-500 font-medium mt-1">AI Agents</span>
              </div>
              <div className="h-10 w-px bg-gray-200" />
              <div className="flex flex-col min-w-[80px]">
                <span className="text-2xl sm:text-3xl font-bold text-[var(--color-venture-green)]">5 Min</span>
                <span className="text-xs sm:text-sm text-gray-500 font-medium mt-1">Analysis</span>
              </div>
              <div className="h-10 w-px bg-gray-200" />
              <div className="flex flex-col min-w-[80px]">
                <span className="text-2xl sm:text-3xl font-bold text-[var(--color-venture-green)]">10K+</span>
                <span className="text-xs sm:text-sm text-gray-500 font-medium mt-1">Founders</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column - 3D Avatar */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex justify-center lg:justify-end items-center relative max-w-[280px] sm:max-w-md lg:max-w-none mx-auto lg:mx-0 w-full mt-8 lg:mt-0"
          >
            <Avatar3D />
          </motion.div>

        </div>
      </div>
    </section>
  );
}
