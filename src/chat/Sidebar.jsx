// Sidebar.jsx
import React from 'react';
import { Clock } from 'lucide-react';
import HistoryItem from '../chat/HistoryItem';

const Sidebar = () => {
  const historyItems = [
    {
      title: "Email Automation",
      date: "Jan 10",
      description: "A productivity-focused agent ......"
    },
    {
      title: "Decision support",
      date: "Jan 7",
      description: "A strategic agent designed to assist ......"
    },
    {
      title: "Data analyst",
      date: "Jan 2",
      description: "A powerful agent that transforms raw data ....."
    },
    {
      title: "Talent sourcing",
      date: "Dec 18",
      description: "The Talent Sourcing Agent is designed ......"
    },
    {
      title: "Info Retriever",
      date: "Dec 4",
      description: "An intelligent agent that quickly searches ......"
    },
    {
      title: "Resume Optimizer",
      date: "Dec 1",
      description: "A career-focused agent that ...."
    },
    {
      title: "Q & A",
      date: "Nov 11",
      description: "A smart conversational agent designed ......"
    },
    {
      title: "Sentiment Analysis",
      date: "Nov 9",
      description: "An intelligent agent that evaluates ....."
    }
  ];

  return (
    <div className="w-64 h-screen bg-black/40 backdrop-blur-sm border-r border-white/10 flex flex-col">
      <div className="p-4 border-b border-white/10 flex items-center gap-2">
        <Clock className="w-5 h-5 text-white/70" />
        <h2 className="text-white text-lg font-semibold">History</h2>
      </div>
      <div className="flex-1 overflow-y-auto">
        {historyItems.map((item, index) => (
          <HistoryItem key={index} {...item} />
        ))}
      </div>
    </div>
  );
};

export default Sidebar;