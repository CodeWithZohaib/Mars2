import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../components/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Lock } from "lucide-react";
import api from "../lib/api";
import toast, { Toaster } from "react-hot-toast";

// Zod validation schema
const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character")
});

const LoginForm = () => {
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // React Hook Form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setError: setFormError,
    clearErrors
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  // Watch form values for debugging
  const formData = watch();

const { login } = useAuth();
const loginUser = async (userData) => {
  try {
    const response = await api.post("/api/login/", userData);
    console.log("Login Response:", response.data);

    // Token nikaal liya
    const accessToken = response.data.meta.access;

    // Step 1: Save in localStorage
    localStorage.setItem("access_token", accessToken);

    // Step 2: Update AuthContext (MOST IMPORTANT FIX)
    login(accessToken);

    // Step 3: Redirect to chat (successful login)
    navigate("/chat");

    return response.data;

  } catch (error) {
    console.error("Login Error:", error);
    throw error;
  }
};


  const onSubmit = async (data) => {
    setError("");
    setFieldErrors({ email: "", password: "" });
    clearErrors();
    setIsLoading(true);

    try {
      console.log("Form data:", data);
      const response = await loginUser(data);
      localStorage.setItem("authToken", response.token);
      toast.success("Login successful! Redirecting...");
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      // Clear any previous field errors
      setFieldErrors({ email: "", password: "" });

      if (err.response) {
        if (err.response.status === 401) {
          // Since the API returns generic error, we'll try to determine which field is wrong
          // Check if email format is valid first
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(data.email)) {
            setFieldErrors(prev => ({ ...prev, email: "Please enter a valid email address" }));
            setError("");
          } else {
            // If email is valid, assume password is wrong
            setFieldErrors(prev => ({ ...prev, password: "Invalid password" }));
            setError("");
          }
          
          // Also show a general error toast
          toast.error("Invalid credentials");
        } else if (err.response.status === 404) {
          // Email not found
          setFieldErrors(prev => ({ ...prev, email: "Email not found" }));
          setError("");
          toast.error("Email not found");
        } else if (err.response.data?.message) {
          setError(err.response.data.message);
          toast.error(err.response.data.message);
        } else {
          setError("Login failed. Please try again.");
          toast.error("Login failed. Please try again.");
        }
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

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#000] via-[#354C80] to-[#354C80] flex items-center justify-center p-4">

      {/* Main Container */}          
      <div className="login-container w-full max-w-6xl  mx-auto grid lg:grid-cols-2 gap-8 items-center bg-[#dadada10] backdrop-blur-sm rounded-2xl pt-8 shadow-2xl ">

        {/* Left Side - Login Form */}
        <div className="w-full max-w-md mx-auto lg:mx-0">
          <div className="">

            {/* Header */}
            <div className="text-left ">
              <h1 className="login-text-header text-4xl font-normal text-white mb-2">Log in</h1>
            </div>

            {/* General Error Message */}
            {error && (
              <div className="error-message mb-6 p-3 bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="email-text block text-sm font-medium text-slate-300 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-[1.47rem] transform -translate-y-1/2 h-5 w-5 text-white" />
                  <input
                    type="email"
                    id="email"
                    {...register("email")}
                    className="input w-[80%] pl-10 pr-4 py-3 bg-[#ffffff67] border border-slate-600 rounded-sm text-white placeholder-white focus:outline-none focus:border-white focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                    placeholder="Enter your email"
                  />
                </div>
                {(errors.email || fieldErrors.email) && (
                  <p className="text-red-400 text-xs mt-1 ml-1">
                    {errors.email?.message || fieldErrors.email}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="email-text block text-sm font-medium text-slate-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-[1.42rem] transform -translate-y-1/2 h-5 w-5 text-white" />
                  <input
                    type="password"
                    id="password"
                    {...register("password")}
                    className="input w-[80%] pl-10 pr-4 py-3 bg-[#ffffff67] border border-slate-600 rounded-sm text-white placeholder-white focus:outline-none focus:border-white focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                    placeholder="Enter your password"
                  />
                </div>
                {(errors.password || fieldErrors.password) && (
                  <p className="text-red-400 text-xs mt-1 ml-1">
                    {errors.password?.message || fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="input-button w-[50%] bg-gradient-to-r from-[#4B72C8] to-[#253862] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white tracking-wider font-normal  py-3 px-4 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Logging in...
                  </>
                ) : (
                  "Login"
                )}
              </button>

              {/* Sign up prompt */}
              <div className="sign-up-prompt pt-4 ">
                <p className="text-slate-400 text-sm">
                  Don't have an account?{" "}
                  <a
                    href="/signup"
                    className="text-blue-400 hover:text-blue-300 font-medium transition-colors duration-200"
                  >
                    Sign up
                  </a>
                </p>
              </div>

            </form>
          </div>
        </div>

        {/* Right Side - MARS AI Logo */}
        <div className=" hidden lg:flex items-center justify-center">
          <div className="text-center">
            <h2 className="login-right-side text-[1.7rem] font-medium text-white mb-18 tracking-tight">MARS AI</h2>

            {/* Mars Icon Large */}
            <div className="">
              <img src="/images/hero.png" alt="Example" className="w-60 h-60 " />
            </div>

          </div>
        </div>

      </div>
      
      {/* Add Toaster for toast notifications */}
      <Toaster position="top-right" />
    </div>
  );
};

export default LoginForm;