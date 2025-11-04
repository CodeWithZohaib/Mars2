import { Check } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function PricingPlans() {
  const plans = [
    {
      title: "Monthly token usage",
      price: "Free",
      priceAmount: "$0/mo",
      features: [
        "Input tokens 100,000/Month",
        "Output tokens 50,000/month",
        "Max requests 100/days",
        "Tokens expiry 30 days",
        "Standard support"
      ],
      buttonText: "Activated",
      isActive: true
    },
    {
      title: "Standard",
      price: "$29/mo",
      priceAmount: "",
      features: [
        "Input tokens 1M/Month",
        "Output tokens 500K/month",
        "Max requests 1000/days",
        "Tokens expiry 60 days",
        "Priority support",
        "Remove branding"
      ],
      buttonText: "Activate",
      isActive: false
    },
    {
      title: "Enterprise",
      price: "$199/mo",
      priceAmount: "",
      features: [
        "Input tokens unlimited",
        "Output tokens unlimited",
        "Max requests unlimited",
        "Tokens expiry 90 days",
        "24/7 Priority support",
        "Remove branding",
        "Team access"
      ],
      buttonText: "Activate",
      isActive: false
    }
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background:
          "linear-gradient(349.22deg, rgba(0, 0, 0, 0.81) 10.02%, rgba(53, 76, 128, 0.9) 30.76%, rgba(53, 76, 128, 0.9) 64.74%, rgba(0, 0, 0, 0.81) 87.25%)",
      }}
    >
      {/* Navbar */}
      <Navbar />

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20">
        <div className="w-full max-w-7xl">
          {/* Pricing Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <div
                key={index}
                className="relative group rounded-2xl p-[2px] bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-[25px] border border-white/15 shadow-[0_0_25px_rgba(0,0,0,0.3)] transition-all duration-500 hover:scale-[1.04] hover:shadow-[0_0_45px_rgba(48,82,255,0.3)] flex flex-col h-[480px]"
              >
                {/* Inner glass layer */}
                <div className="bg-white/5 rounded-2xl p-10 flex flex-col h-full justify-between backdrop-blur-[35px] border border-white/10">
                  
                  {/* Header */}
                  <div>
                    <h3 className="text-2xl font-semibold text-white mb-3 tracking-wide">
                      {plan.title}
                    </h3>
                    <div className="text-3xl font-bold text-white/95 mb-8">
                      {plan.priceAmount || plan.price}
                    </div>

                    {/* Features List */}
                    <div className="space-y-4">
                      {plan.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-blue-400 mt-0.5" strokeWidth={2.5} />
                          <span className="text-white/80 text-[15px] leading-relaxed tracking-wide">
                            {feature}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Button */}
                  <div className="mt-10">
                    <button
                      className={`w-full py-3.5 px-6 rounded-lg font-semibold text-[15px] transition-all duration-300 ${
                        plan.isActive
                          ? 'bg-gradient-to-r from-[#3052FF] to-[#2A4AFF] text-white shadow-[0_0_25px_rgba(48,82,255,0.6)] hover:shadow-[0_0_40px_rgba(48,82,255,0.8)]'
                          : 'bg-transparent border border-white/30 text-white/90 hover:border-white/50 hover:bg-white/10'
                      }`}
                    >
                      {plan.buttonText}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-8 text-center">
        <p className="text-[#C7C7C7] text-sm">
          ©2025 MARS AI - The united agent platform. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
