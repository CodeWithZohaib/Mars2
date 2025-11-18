import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { AuthProvider } from "./components/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import ChatInterface from "./pages/ChatInterface";
import Playground from "./pages/Playground";
import SignUpForm from "./pages/SignUpForm";
import LoginForm from "./pages/LoginForm";
import Pricing from "./pages/PricingPlans";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>

            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/signup" element={<SignUpForm />} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/pricing" element={<Pricing />} />

            {/* Protected Routes */}
            <Route
              path="/chat"
              element={
                <ProtectedRoute>
                  <ChatInterface />
                </ProtectedRoute>
              }
            />

            <Route
              path="/playground/:agent?"
              element={
                <ProtectedRoute>
                  <Playground />
                </ProtectedRoute>
              }
            />

            {/* Coming Soon Page */}
            <Route
              path="/api"
              element={
                <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center text-primary">
                  <div className="text-center">
                    <h1 className="text-4xl font-bold mb-4">API - Coming Soon</h1>
                    <p className="text-lg mb-8">
                      Our API documentation will be available soon.
                    </p>
                    <Link
                      to="/"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 inline-flex items-center gap-2"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 19l-7-7m0 0l7-7m-7 7h18"
                        />
                      </svg>
                      Back to Home
                    </Link>
                  </div>
                </div>
              }
            />

          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
