import React from 'react';

const testimonials = [
  { text: "MARS unified our entire AI workflow. Incredible experience!", author: "Jane, CTO" },
  { text: "The agent synergy saved us hours daily. Highly recommended.", author: "Team Lead" },
];

const TestimonialsSection = () => {
  return (
    <section className="agent-container px-4 py-20 md:py-24">
      <div className="max-w-7xl mx-auto">
        {/* Centered Section Title with consistent padding */}
        <div className="agent-heading mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
            Testimonials
          </h2>
          {/* <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto mt-6 rounded-full"></div> */}
        </div>

        {/* Enhanced Testimonials Grid - 2 columns with better spacing */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10 max-w-8xl mx-auto">
          {testimonials.map((testimonial, i) => (
            <div 
              key={i}
              className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-10 md:p-12 hover:bg-white/10 hover:border-white/20 transition-all duration-300 h-full transform hover:-translate-y-2 hover:shadow-xl hover:shadow-black/20"
            >
              {/* Quote icon */}
              <div className="mb-8">
                <svg className="w-10 h-10 text-blue-400 opacity-60" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-10zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/>
                </svg>
              </div>

              {/* Enhanced Quote text */}
              <blockquote className="text-gray-200 text-xl md:text-2xl italic mb-8 leading-relaxed group-hover:text-white transition-colors duration-300">
                "{testimonial.text}"
              </blockquote>
              
              {/* Enhanced Author */}
              <cite className="text-blue-300 text-lg font-semibold not-italic group-hover:text-blue-200 transition-colors duration-300">
                — {testimonial.author}
              </cite>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;