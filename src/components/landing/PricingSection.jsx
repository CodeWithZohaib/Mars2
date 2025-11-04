import React from 'react';

const pricingPlans = [
  { 
    name: "Free", 
    desc: "Basic tools, Limited access",
    icon: "/images/free.png",
    isPopular: false
  },
  { 
    name: "Pro", 
    desc: "All agents, priority access",
    icon: "/images/pro.png",
    isPopular: true
  },
  { 
    name: "Enterprise", 
    desc: "Custom development and support",
    icon: "/images/enterprise.png",
    isPopular: false
  },
];

const PricingSection = () => {
  return (
    <section className="agent-container px-4 py-20 md:py-24">
      <div className="max-w-7xl mx-auto">
        {/* Centered Section Title with consistent padding */}
        <div className="agent-heading mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
            Pricing
          </h2>
          {/* <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto mt-6 rounded-full"></div> */}
        </div>

        {/* Enhanced Pricing Grid - 3 columns with Pro card emphasized */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-10 max-w-9xl mx-auto">
          {pricingPlans.map((plan, i) => (
            <div 
              key={i}
              className={`group relative transition-all duration-300  ${
                plan.isPopular 
                  ? 'scale-105 md:scale-110 z-10' 
                  : 'hover:scale-105'
              }`}
            >
              {/* Popular badge for Pro plan */}
              {/* {plan.isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
                  Most Popular
                </div>
              )} */}
              
              <div className={`h-full flex flex-col items-center p-10 rounded-3xl border transition-all duration-300 ${
                plan.isPopular
                  ? 'bg-gradient-to-br from-white/10 to-white/5 border-blue-400/50 shadow-2xl shadow-blue-500/20 hover:shadow-blue-500/30'
                  : 'bg-white/5 backdrop-blur-sm border-white/10 hover:bg-white/10 hover:border-white/20 hover:shadow-xl hover:shadow-black/20'
              }`}>
                {/* Enhanced Icon container */}
                <div className={`w-20 h-20 mx-auto mb-8 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                  plan.isPopular
                    ? 'bg-gradient-to-br from-blue-500/20 to-purple-500/20 group-hover:from-blue-500/30 group-hover:to-purple-500/30'
                    : 'bg-gradient-to-br from-white/10 to-white/5 group-hover:from-white/20 group-hover:to-white/10'
                }`}>
                  <img 
                    src={plan.icon} 
                    alt={plan.name}
                    className="w-10 h-10 object-contain opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                  />
                </div>
                
                {/* Enhanced Plan name */}
                <h3 className={`text-2xl md:text-3xl font-bold mb-6 transition-colors duration-300 ${
                  plan.isPopular
                    ? 'text-white group-hover:text-blue-200'
                    : 'text-white group-hover:text-blue-200'
                }`}>
                  {plan.name}
                </h3>
                
                {/* Enhanced Plan description */}
                <p className={`text-center leading-relaxed mb-10 flex-grow transition-colors duration-300 text-lg ${
                  plan.isPopular
                    ? 'text-gray-200 group-hover:text-gray-100'
                    : 'text-gray-300 group-hover:text-gray-200'
                }`}>
                  {plan.desc}
                </p>

                {/* CTA Button */}
                <button className={`w-full py-4 px-8 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 text-lg ${
                  plan.isPopular
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl focus:ring-blue-500/50'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/30 focus:ring-white/50'
                }`}>
                  Get Started
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;