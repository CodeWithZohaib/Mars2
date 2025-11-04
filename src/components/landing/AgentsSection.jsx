import React from 'react';
import { useNavigate } from 'react-router-dom';

const agents = [
  { 
    title: "Q & A", 
    desc: "A smart conversational agent that answers your queries with precision and clarity.",
    icon: "/images/qna.png"
  },
  { 
    title: "Talent Sourcing", 
    desc: "Helps scout top talent across multiple channels, resumes from reliable sources.",
    icon: "/images/talent.png"
  },
  { 
    title: "Sentiment Analysis", 
    desc: "Analyzes sentiment from interactions, spotting trends in feedback and social posts.",
    icon: "/images/sentiment.png"
  },
  { 
    title: "Data Analyst", 
    desc: "A powerful data bot that aggregates and shares meaningful insights.",
    icon: "/images/data.png"
  },
  { 
    title: "Decision Support", 
    desc: "A strong support system helping leaders make informed choices.",
    icon: "/images/decision.png"
  },
  { 
    title: "Email Automation", 
    desc: "AI-powered tool focused on productivity – automates and enhances email workflows.",
    icon: "/images/email.png"
  },
  { 
    title: "Info Retriever", 
    desc: "An AI info agent that digs into multiple sources to extract precise data.",
    icon: "/images/info.png"
  },
  { 
    title: "Resume Optimizer", 
    desc: "A career-focused agent that polishes resumes for maximum impact.",
    icon: "/images/resume.png"
  },
];

const AgentsSection = () => {
  const navigate = useNavigate();

  const handleAgentClick = (agent) => {
    navigate(`/playground/${agent.route}`);
  };

  return (
    <section className="agent-container px-4 py-20 md:py-24">
      <div className="agent-cont max-w-7xl mx-auto">
        {/* Centered Section Title with consistent padding */}
        <div className="agent-heading mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
            Meet the Agents
          </h2>
          {/* <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto mt-6 rounded-full"></div> */}
        </div>

        {/* Agents Grid - Enhanced Layout with better spacing */}
        <div className="agent-grid w-full h-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8  mx-auto">
          {agents.map((agent, idx) => (
            <div 
              key={idx}
              onClick={() => handleAgentClick(agent)}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/8 hover:border-white/20 transition-all duration-300 h-full group shadow-lg hover:shadow-xl transform hover:-translate-y-2 cursor-pointer"
            >
              <div className="agent-grid-in flex items-start space-x-5">
                {/* Icon container - Enhanced */}
                <div className="w-12 h-12 flex-shrink-0 rounded-xl  flex items-center justify-center mt-1 ">
                  <img 
                    src={agent.icon} 
                    alt={agent.title}
                    className="w-6 h-6 object-contain filter brightness-0 invert opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                  />
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-white text-lg md:text-xl font-semibold mb-4 leading-tight">
                    {agent.title}
                  </h3>
                  <p className="text-gray-300 text-base md:text-lg leading-relaxed">
                    {agent.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AgentsSection;