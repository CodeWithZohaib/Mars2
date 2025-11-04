import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { useParams, useNavigate } from "react-router-dom";

// Components import
import TalentSourcing from "../Sidebar/TalentSourcing";
import QandA from "../Sidebar/QnA";
import DecisionSupport from "../Sidebar/DecisionSupport";
import EmailAutomation from "../Sidebar/EmailAutomation";
import InfoRetriever from "../Sidebar/InfoRetriever";
import SentimentAnalyst from "../Sidebar/SentimentAnalyst";
import DataAnalyst from "../Sidebar/DataAnalyst";
import ResumeOptimizer from "../Sidebar/ResumeOptimizer";

const Playground = () => {
  const [selectedComponent, setSelectedComponent] = useState("Q_A");
  const { agent } = useParams();
  const navigate = useNavigate();

  // Map URL parameters to component states
  const routeToComponentMap = {
    "qna": "Q_A",
    "talent-sourcing": "TALENT_SOURCING", 
    "email-automation": "EMAIL_AUTOMATION",
    "info-retriever": "INFO_RETRIEVER",
    "sentiment-analyst": "SENTIMENT_ANALYST",
    "data-analyst": "DATA_ANALYST",
    "decision-support": "DECISION_SUPPORT",
    "resume-optimizer": "RESUME_OPTIMIZER"
  };

  // Map component states to routes for sidebar navigation
  const componentToRouteMap = {
    "Q_A": "qna",
    "TALENT_SOURCING": "talent-sourcing",
    "EMAIL_AUTOMATION": "email-automation", 
    "INFO_RETRIEVER": "info-retriever",
    "SENTIMENT_ANALYST": "sentiment-analyst",
    "DATA_ANALYST": "data-analyst",
    "DECISION_SUPPORT": "decision-support",
    "RESUME_OPTIMIZER": "resume-optimizer"
  };

  // Set the selected component based on URL parameter
  useEffect(() => {
    console.log("Current agent param:", agent);
    if (agent && routeToComponentMap[agent]) {
      console.log("Setting component to:", routeToComponentMap[agent]);
      setSelectedComponent(routeToComponentMap[agent]);
    } else {
      // Default to Q&A if no agent specified
      setSelectedComponent("Q_A");
      navigate("/playground/qna", { replace: true });
    }
  }, [agent, navigate]);

  const renderComponent = () => {
    switch (selectedComponent) {
      case "TALENT_SOURCING":
        return <TalentSourcing />;
      case "Q_A":
        return <QandA/>;
      case "EMAIL_AUTOMATION":
        return <EmailAutomation/>;
      case "INFO_RETRIEVER":
        return <InfoRetriever/>;
      case "SENTIMENT_ANALYST":
        return <SentimentAnalyst/>;
      case "DATA_ANALYST":
        return <DataAnalyst/>;
      case "DECISION_SUPPORT":
        return <DecisionSupport/>;
      case "RESUME_OPTIMIZER":
        return <ResumeOptimizer/>;
      default:
        return <QandA/>;
    }
  };

  const handleSidebarClick = (component) => {
    const route = componentToRouteMap[component];
    if (route) {
      navigate(`/playground/${route}`);
    }
    // Don't setSelectedComponent here - let the useEffect handle it from the URL change
  };

  const sidebarSections = [
    "Q_A",
    "EMAIL_AUTOMATION", 
    "INFO_RETRIEVER",
    "SENTIMENT_ANALYST",
    "DATA_ANALYST",
    "DECISION_SUPPORT",
    "RESUME_OPTIMIZER",
    "TALENT_SOURCING"
  ];

  const displayNames = {
    TALENT_SOURCING: "TALENT SOURCING",
    Q_A: "Q & A",
    EMAIL_AUTOMATION: "E-MAIL AUTOMATION",
    INFO_RETRIEVER: "INFO RETRIEVER",
    SENTIMENT_ANALYST: "SENTIMENT ANALYST",
    DATA_ANALYST: "DATA ANALYST",
    DECISION_SUPPORT: "DECISION SUPPORT",
    RESUME_OPTIMIZER: "RESUME OPTIMIZER",
  };

  const gradientStyle = "linear-gradient(349.22deg, rgba(0, 0, 0, 0.81) 10.02%, rgba(53, 76, 128, 0.9) 30.76%, rgba(53, 76, 128, 0.9) 64.74%, rgba(0, 0, 0, 0.81) 87.25%)";

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: gradientStyle
    }}>
      <Navbar />
      <div
        style={{
          display: "flex",
          height: "calc(100vh - 64px)",
          paddingTop: "64px",
          position: "relative",
        }}
      >
        {/* Sidebar */}
        <div
          style={{
            width: "320px",
            background: "transparent",
            padding: "20px 16px",
            overflowY: "auto",
            position: "fixed",
            top: "64px",
            left: "0",
            height: "calc(100vh - 64px)",
            zIndex: 10,
            borderRight: "1px solid rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {sidebarSections.map((section) => (
              <button
                key={section}
                onClick={() => handleSidebarClick(section)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "16px 20px",
                  borderRadius: "8px",
                  border: "2px solid",
                  backgroundColor: selectedComponent === section 
                    ? "rgba(74, 85, 104, 0.8)" 
                    : "transparent",
                  borderColor: selectedComponent === section 
                    ? "rgba(107, 114, 128, 0.8)" 
                    : "rgba(75, 85, 99, 0.6)",
                  color: "white",
                  fontWeight: "600",
                  fontSize: "14px",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  boxShadow: selectedComponent === section 
                    ? "0 4px 12px rgba(0, 0, 0, 0.3)" 
                    : "0 2px 4px rgba(0, 0, 0, 0.1)",
                  backdropFilter: "blur(10px)",
                }}
                onMouseEnter={(e) => {
                  if (selectedComponent !== section) {
                    e.target.style.backgroundColor = "rgba(64, 75, 94, 0.5)";
                    e.target.style.transform = "translateX(4px)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedComponent !== section) {
                    e.target.style.backgroundColor = "transparent";
                    e.target.style.transform = "translateX(0px)";
                  }
                }}
              >
                {displayNames[section]}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Area */}
        <div 
          style={{ 
            flex: 1, 
            marginLeft: "320px",
            padding: "0px",
            background: "transparent",
            minHeight: "calc(100vh - 64px)",
            overflowY: "hidden",
          }}
        >
          <div 
            style={{
              background: "transparent",
              borderRadius: "12px",
              padding: "0px",
              minHeight: "calc(100vh - 112px)",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(10px)",
            }}
          >
            {renderComponent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Playground;