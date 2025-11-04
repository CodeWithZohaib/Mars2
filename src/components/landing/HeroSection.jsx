import React from "react";
import { useNavigate } from "react-router-dom";

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="hero-main py-10 text-center flex items-center">
      <div className="w-full">
        {/* Centered Hero Container */}
        <div className="hero-cont bg-[#dadada1b] backdrop-blur-sm border border-transparent rounded-2xl md:p-16 shadow-2xl shadow-black/20 hover:shadow-black/30 transition-all duration-300">
          
          {/* Hero Image */}
          <div className="hero-container mb-10">
            <div className="hero-png w-75 h-75 relative">
              <img
                src="/images/hero.png"
                alt="Mars AI Hero"
                className="w-full h-full object-contain opacity-90 drop-shadow-lg"
              />
            </div>
          </div>

          {/* Hero Heading */}
          <h1 className="hero-text text-4xl md:text-5xl lg:text-5xl font-semibold text-white mb-8 leading-tight tracking-tight">
            Experience the power of AI
          </h1>

          {/* Hero Description */}
          <p className="hero-para text-gray-300 text-lg mb-10 leading-relaxed max-w-lg mx-auto">
            8 Powerful agents united in one – introducing Mars, <br /> your
            all-in-one intelligent assistant suite.
          </p>

          {/* CTA Button - Navigates to Chat Page */}
          <button
            onClick={() => navigate("/chat")}
            className="hero-button bg-[#0000] border border-[#fff] text-white mb-5 px-12 py-4 md:px-14 md:py-5 rounded-[0.4rem] text-lg md:text-xl font-light transition-all duration-300 transform hover:scale-98 hover:shadow-lg hover:bg-[#ffffff26]"
          >
            TRY NOW
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
