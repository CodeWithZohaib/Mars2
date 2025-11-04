import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, CheckCircle2, XCircle, Eye, EyeOff, Mail, Lock, User, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "../lib/api";
import toast, { Toaster } from "react-hot-toast";

// Zod validation schema
const signUpSchema = z.object({
  username: z.string()
    .min(1, "Username is required")
    .regex(/^(?![0-9]+$)[a-zA-Z0-9]+$/, "Username cannot contain only numbers"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
  phone: z.string()
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number cannot exceed 15 digits")
    .regex(/^\d+$/, "Phone number must contain only digits")
});

// Error Boundary Component
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="signup-container">
          <div className="error-boundary">
            <h2>Something went wrong.</h2>
            <p>{this.state.error.message}</p>
            <button onClick={() => this.setState({ hasError: false })}>Try Again</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const SignUpForm = () => {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  // React Hook Form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      phone: ""
    }
  });

  // Watch form values to maintain existing functionality
  const formData = watch();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValue(name, value);
  };

  const registerUser = async (userData) => {
    console.log("Watch here", userData);
    try {
      const response = await api.post("/api/signup/", userData);
      if (response.status === 201 || response.data?.success) {
        toast.success(" Registered Successfully!");
        return true;
      } else {
        toast.error("⚠ Registration failed.");
        return false;
      }
    } catch (error) {
      console.error("Signup Error:", error);
      
      // More specific error handling
      if (error.response?.status === 409) {
        toast.error("❌ An account with this email already exists.");
      } else if (error.response?.data?.message) {
        toast.error(`❌ ${error.response.data.message}`);
      } else {
        toast.error("❌ Something went wrong during signup.");
      }
      
      return false;
    }
  };

  const onSubmit = async (data) => {
    setError("");
    setIsLoading(true);
    
    try {
      const success = await registerUser(data);
      if (success) {
        setValue("username", "");
        setValue("email", "");
        setValue("password", "");
        setValue("phone", "");
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      }
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
        toast.error(err.response.data.message);
      } else if (err.response?.status === 409) {
        setError("⚠ An account with this email already exists.");
        toast.error("⚠ An account with this email already exists.");
      } else if (err.request) {
        setError("Network error. Please check your connection.");
        toast.error("Network error. Please check your connection.");
      } else {
        setError("An unexpected error occurred.");
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const inputFields = [
    { 
      name: "username", 
      icon: User, 
      type: "text", 
      placeholder: "Enter your username",
      label: "Username"
    },
    { 
      name: "email", 
      icon: Mail, 
      type: "email", 
      placeholder: "Enter your email",
      label: "Email"
    },
    { 
      name: "password", 
      icon: Lock, 
      type: showPassword ? "text" : "password", 
      placeholder: "Create a password",
      label: "Password"
    },
    { 
      name: "phone", 
      icon: Phone, 
      type: "tel", 
      placeholder: "Enter your phone number",
      label: "Phone Number"
    }
  ];

  return (
    <ErrorBoundary>
      <div className="min-h-screen w-full bg-gradient-to-br from-[#000] via-[#354C80] to-[#354C80] flex items-center justify-center p-4">
        
        {/* Main Container */}
        <div className="signup-container w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-8 items-center bg-[#dadada10] backdrop-blur-sm rounded-2xl pt-8 shadow-2xl">
          
          {/* Left Side - MARS AI Logo */}
          <div className="hidden lg:flex items-center justify-center order-1 lg:order-1">
            <div className="text-center">
              <h2 className="login-right-side text-[1.7rem] font-medium text-white mb-8 tracking-normal">MARS AI</h2>
              {/* Mars Icon Large */}
              <div className="mars-icon-large">
                <img src="/images/hero.png" alt="Mars AI Logo" className="w-60 h-60" />
              </div>
              {/* Terms */}
              <div className="terms text-center pt-4 mt-6">
                <p className="text-slate-500 text-xs">
                  By signing up, you agree to our{" "}
                  <a href="#" className="text-slate-400 hover:text-slate-300 underline">
                    Terms of Service
                  </a>
                  {" "}and{" "}
                  <a href="#" className="text-slate-400 hover:text-slate-300 underline">
                    Privacy Policy
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* Right Side - Sign Up Form */}
          <div className="w-full max-w-md mx-auto lg:mx-0 order-1 lg:order-2">
            <div className="p-8">
              
              {/* Header */}
              <div className="login-text-header text-center mb-6">
                <h1 className="login-text-header-top text-4xl font-medium text-white mb-2">Join Us Today</h1>
                <p className="text-slate-400 text-[0.9rem]">Create your account in seconds</p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="error-message mb-6 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 text-sm flex items-center gap-2">
                  <XCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="signup-form-input w-full lg:w-[80%] space-y-4 mx-auto">
                {inputFields.map((field, idx) => (
                  <div 
                    key={field.name}
                    style={{
                      opacity: 0,
                      animation: `fadeInUp 0.6s ease-out ${idx * 100}ms forwards`
                    }}
                  >
                    <label htmlFor={field.name} className="block text-sm font-medium text-slate-300 mb-2 capitalize">
                      {field.label}
                      <span className="text-red-400 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <field.icon className="signup-icons absolute left-3 top-1/3 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                      <input
                        type={field.type}
                        id={field.name}
                        {...register(field.name)}
                        onChange={handleChange}
                        className="signup-input w-full pl-10 pr-12 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                        placeholder={field.placeholder}
                      />
                      {field.name === "password" && (
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/3 transform -translate-y-1/2 text-slate-400 hover:text-slate-300 transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      )}
                    </div>
                    {errors[field.name] && (
                      <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                        <XCircle className="w-3 h-3" />
                        {errors[field.name].message}
                      </p>
                    )}
                  </div>
                ))}

                {/* Submit Button */}
                <div className="w-full lg:w-[80%] mx-auto">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="signup-input-button w-full mt-6 bg-gradient-to-r from-[#4B72C8] to-[#253862] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allied text-white font-medium py-3 px-4 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-5 h-5" />
                        Create Account
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Login prompt */}
              <div className="text-center pt-4">
                <p className="text-slate-400 text-sm">
                  Already have an account?{" "}
                  <a 
                    href="/login" 
                    className="text-blue-400 hover:text-blue-300 font-medium transition-colors duration-200"
                  >
                    Sign In
                  </a>
                </p>
              </div>

            </div>
          </div>
        </div>

        {/* Add Toaster for toast notifications */}
        <Toaster position="top-right" />

        {/* Custom CSS for animations */}
        <style jsx>{`
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </div>
    </ErrorBoundary>
  );
};

export default SignUpForm;