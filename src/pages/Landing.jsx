import { motion } from "framer-motion";
import { useState } from "react";
import React from 'react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/landing/HeroSection';
import AgentsSection from '../components/landing/AgentsSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import PricingSection from '../components/landing/PricingSection';
import TestimonialsSection from '../components/landing/TestimonialsSection';
import LandingFooter from '../components/landing/LandingFooter';

const Landing = () => {
  return (
    <div 
      className="min-h-screen text-white"
      style={{
        background: 'linear-gradient(349.22deg, rgba(0, 0, 0, 0.81) 10.02%, rgba(53, 76, 128, 0.9) 30.76%, rgba(53, 76, 128, 0.9) 64.74%, rgba(0, 0, 0, 0.81) 87.25%)'
      }}
    >
      <Navbar />
      <HeroSection />
      <AgentsSection />
      <FeaturesSection />
      <PricingSection />
      <TestimonialsSection />
      <LandingFooter />
    </div>
  );
};

export default Landing;
