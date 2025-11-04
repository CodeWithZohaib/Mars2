import React from 'react';

const features = [
  { 
    name: "Custom workflows", 
    icon: "/images/pro.png"
  },
  { 
    name: "Modular agent system", 
    icon: "/images/moduler.png"
  },
  { 
    name: "Secure API", 
    icon: "/images/secure.png"
  },
  { 
    name: "Real time processing", 
    icon: "/images/thunder.png"
  },
];

const FeaturesSection = () => {
  return (
    <section className="agent-container px-4 py-20 md:py-24">
      <div className="max-w-7xl mx-auto">
        {/* Centered Section Title with consistent padding */}
        <div className="agent-heading mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
            Key Features
          </h2>
          {/* <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto mt-6 rounded-full"></div> */}
        </div>

        {/* Features Grid - Enhanced Horizontal Layout with better spacing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 max-w-8xl mx-auto">
          {features.map((feature, i) => (
            <div 
              key={i}
              className="agent-grid-in bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 md:p-10 text-center hover:bg-white/8  transition-all duration-300 h-full flex flex-col items-center justify-center group shadow-lg hover:shadow-xl "
            >
              {/* Icon container - Enhanced */}
              <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-6 md:mb-8 rounded-2xl  flex items-center justify-center ">
                <img 
                  src={feature.icon} 
                  alt={feature.name}
                  className="w-8 h-8 md:w-10 md:h-10 object-contain filter brightness-0 invert opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                />
              </div>
              
              {/* Feature name - Improved Typography */}
              <h3 className="text-white text-base md:text-lg font-semibold text-center leading-tight">
                {feature.name}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;