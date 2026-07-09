import React from 'react';
import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import HowItWorks from '@/components/landing/HowItWorks';
import AgentsShowcase from '@/components/landing/AgentsShowcase';
import DashboardPreview from '@/components/landing/DashboardPreview';
import Deliverables from '@/components/landing/Deliverables';
import BudgetSlider from '@/components/landing/BudgetSlider';
import Testimonials from '@/components/landing/Testimonials';
import CTABanner from '@/components/landing/CTABanner';
import Footer from '@/components/landing/Footer';

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <HowItWorks />
        <AgentsShowcase />
        <DashboardPreview />
        <Deliverables />
        <BudgetSlider />
        <Testimonials />
        <CTABanner />
      </main>
      <Footer />
    </>
  );
}
