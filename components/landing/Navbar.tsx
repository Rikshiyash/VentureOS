"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Zap } from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav 
      className={`fixed top-0 w-full z-50 transition-all duration-300 backdrop-blur-md border-b border-gray-100 bg-white/80 ${
        scrolled ? 'shadow-[0_1px_20px_rgba(0,0,0,0.08)]' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
            <Zap className="h-6 w-6 text-[var(--color-venture-green)] fill-current" />
            <span className="font-extrabold text-2xl tracking-tight text-gray-900">VentureOS</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">Features</a>
            <a href="#agents" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">Agents</a>
            <a href="#pricing" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">Pricing</a>
            <a href="#about" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">About</a>
          </div>

          {/* CTA */}
          <div className="hidden md:flex items-center">
            <Link href="/dashboard" className="bg-[var(--color-venture-green)] hover:bg-[var(--color-venture-dark)] text-white px-6 py-2.5 rounded-full font-semibold transition-colors shadow-sm hover:shadow-md">
              Start Free
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-600 hover:text-gray-900 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 absolute w-full px-4 pt-2 pb-6 shadow-lg">
          <div className="flex flex-col space-y-4 mt-4">
            <a href="#features" className="text-gray-600 font-medium text-lg" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#agents" className="text-gray-600 font-medium text-lg" onClick={() => setMobileMenuOpen(false)}>Agents</a>
            <a href="#pricing" className="text-gray-600 font-medium text-lg" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
            <a href="#about" className="text-gray-600 font-medium text-lg" onClick={() => setMobileMenuOpen(false)}>About</a>
            <Link href="/dashboard" className="bg-[var(--color-venture-green)] text-white px-6 py-3 rounded-full font-semibold w-full mt-4 text-center block" onClick={() => setMobileMenuOpen(false)}>
              Start Free
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
