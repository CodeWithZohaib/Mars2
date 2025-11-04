import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import ChatInterface from './pages/ChatInterface';
import Playground from './pages/Playground';
import SignUpForm from './pages/SignUpForm';
import LoginForm from './pages/LoginForm'; // Import the LoginPage component
import Pricing from './pages/PricingPlans';

// Tool Pages
// import QnA from '../src/Sidebar/QnA';
// import TalentSourcing from '../src/Sidebar/TalentSourcing';
// import EmailAutomation from '../src/Sidebar/EmailAutomation';
// import InfoRetriever from '../src/Sidebar/InfoRetriever';
// import SentimentAnalyst from '../src/Sidebar/SentimentAnalyst';
// import DataAnalyst from '../src/Sidebar/DataAnalyst';
// import DecisionSupport from '../src/Sidebar/DecisionSupport';
// import ResumeOptimizer from '../src/Sidebar/ResumeOptimizer';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Main Pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/chat" element={<ChatInterface />} />
          <Route path="/signup" element={<SignUpForm />} />
          <Route path="/login" element={<LoginForm />} /> {/* Added Login route */}
          <Route path="/pricing" element={<Pricing />} />

       {/* Playground Route - Remove nested routes */}
          <Route path="/playground/:agent?" element={<Playground />} />

          {/* Coming Soon Pages */}
          <Route
            path="/api"
            element={
              <div className="min-h-screen bg-dark-bg flex items-center justify-center text-primary">
                API - Coming Soon
              </div>
            }
          />
          <Route
            path="/pricing"
            element={
              <div className="min-h-screen bg-dark-bg flex items-center justify-center text-primary">
                Pricing - Coming Soon
              </div>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
















// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import { useState, useEffect } from "react";

// // Pages
// import Landing from "./pages/Landing";
// import ChatInterface from "./pages/ChatInterface";
// import Playground from "./pages/Playground";
// import SignUpForm from "./pages/SignUpForm";
// import LoginForm from "./pages/LoginForm";

// // Tool Pages
// import QnA from "../src/Sidebar/QnA";
// import TalentSourcing from "../src/Sidebar/TalentSourcing";
// import EmailAutomation from "../src/Sidebar/EmailAutomation";
// import InfoRetriever from "../src/Sidebar/InfoRetriever";
// import SentimentAnalyst from "../src/Sidebar/SentimentAnalyst";
// import DataAnalyst from "../src/Sidebar/DataAnalyst";
// import DecisionSupport from "../src/Sidebar/DecisionSupport";
// import ResumeOptimizer from "../src/Sidebar/ResumeOptimizer";

// // Components
// import Sidebar from "./components/Sidebar";

// function App() {
//   const [isSidebarOpen, setSidebarOpen] = useState(false);
//   const [chats, setChats] = useState([]);
//   const [currentChatId, setCurrentChatId] = useState(null);
//   const [messages, setMessages] = useState([]);

//   // ✅ Load chats from localStorage on mount
//   useEffect(() => {
//     const savedChats = localStorage.getItem("mars-chats");
//     if (savedChats) {
//       const parsedChats = JSON.parse(savedChats);
//       setChats(parsedChats);
//       if (parsedChats.length > 0) {
//         setCurrentChatId(parsedChats[0].id);
//         setMessages(parsedChats[0].messages || []);
//       }
//     }
//   }, []);

//   // ✅ Save chats to localStorage whenever chats update
//   useEffect(() => {
//     if (chats.length > 0) {
//       localStorage.setItem("mars-chats", JSON.stringify(chats));
//     }
//   }, [chats]);

//   // ✅ Handlers
//   const handleNewChat = () => {
//     const newChat = {
//       id: Date.now().toString(),
//       title: `Chat ${chats.length + 1}`,
//       messages: [
//         {
//           id: 1,
//           text: "Hello! How can I help you today?",
//           sender: "bot",
//           timestamp: new Date().toISOString(),
//         },
//       ],
//       createdAt: new Date().toISOString(),
//       updatedAt: new Date().toISOString(),
//     };
//     setChats([newChat, ...chats]);
//     setCurrentChatId(newChat.id);
//     setMessages(newChat.messages);
//   };

//   const handleSelectChat = (chatId) => {
//     const selectedChat = chats.find((c) => c.id === chatId);
//     if (selectedChat) {
//       setCurrentChatId(chatId);
//       setMessages(selectedChat.messages || []);
//     }
//   };

//   const handleDeleteChat = (chatId) => {
//     const updated = chats.filter((c) => c.id !== chatId);
//     setChats(updated);
//     if (currentChatId === chatId) {
//       if (updated.length > 0) {
//         setCurrentChatId(updated[0].id);
//         setMessages(updated[0].messages || []);
//       } else {
//         setCurrentChatId(null);
//         setMessages([]);
//       }
//     }
//   };

//   const updateCurrentChat = (newMessages) => {
//     const updated = chats.map((chat) =>
//       chat.id === currentChatId
//         ? {
//             ...chat,
//             messages: newMessages,
//             updatedAt: new Date().toISOString(),
//             title:
//               newMessages.length > 1
//                 ? newMessages[1].text.substring(0, 30) +
//                   (newMessages[1].text.length > 30 ? "..." : "")
//                 : chat.title,
//           }
//         : chat
//     );
//     setChats(updated);
//     setMessages(newMessages);
//   };

//   return (
//     <Router>
//       <div className="App flex">
//         {/* Sidebar (always mounted, toggle with state) */}
//         <Sidebar
//           isOpen={isSidebarOpen}
//           onClose={() => setSidebarOpen(false)}
//           onSelectChat={handleSelectChat}
//           currentChatId={currentChatId}
//           conversations={chats}
//           onNewChat={handleNewChat}
//           onDeleteChat={handleDeleteChat}
//         />

//         {/* Routes */}
//         <Routes>
//           <Route path="/" element={<Landing />} />
//           <Route
//             path="/chat"
//             element={
//               <ChatInterface
//                 chats={chats}
//                 currentChatId={currentChatId}
//                 messages={messages}
//                 onNewChat={handleNewChat}
//                 onSelectChat={handleSelectChat}
//                 onDeleteChat={handleDeleteChat}
//                 updateCurrentChat={updateCurrentChat}
//                 onToggleSidebar={() => setSidebarOpen(true)}
//               />
//             }
//           />
//           <Route path="/signup" element={<SignUpForm />} />
//           <Route path="/login" element={<LoginForm />} />

//           {/* Playground with Nested Routes */}
//           <Route path="/playground" element={<Playground />}>
//             <Route path="qna" element={<QnA />} />
//             <Route path="talent-sourcing" element={<TalentSourcing />} />
//             <Route path="email-automation" element={<EmailAutomation />} />
//             <Route path="info-retriever" element={<InfoRetriever />} />
//             <Route path="sentiment-analyst" element={<SentimentAnalyst />} />
//             <Route path="data-analyst" element={<DataAnalyst />} />
//             <Route path="decision-support" element={<DecisionSupport />} />
//             <Route path="resume-optimizer" element={<ResumeOptimizer />} />
//           </Route>

//           {/* Coming Soon Pages */}
//           <Route
//             path="/api"
//             element={
//               <div className="min-h-screen bg-dark-bg flex items-center justify-center text-primary">
//                 API - Coming Soon
//               </div>
//             }
//           />
//           <Route
//             path="/pricing"
//             element={
//               <div className="min-h-screen bg-dark-bg flex items-center justify-center text-primary">
//                 Pricing - Coming Soon
//               </div>
//             }
//           />
//         </Routes>
//       </div>
//     </Router>
//   );
// }

// export default App;
