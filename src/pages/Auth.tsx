import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRoleFromDB } from "@/hooks/useUserRoleFromDB";
import { toast } from "sonner";
import { z } from "zod";
import logo from "@/assets/logo.png";
import { Splash } from "@/components/Splash";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const signupSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Name must be at least 2 characters"),
});

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showLoginSplash, setShowLoginSplash] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
  });
  
  const { signIn, signUp, user } = useAuth();
  const { getDashboardPath, loading: roleLoading } = useUserRoleFromDB();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user && !roleLoading) {
      navigate(getDashboardPath(), { replace: true });
    }
  }, [user, roleLoading, navigate, getDashboardPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignUp) {
        // Validate signup form
        const validated = signupSchema.parse(formData);
        const { error } = await signUp(validated.email, validated.password, validated.fullName);
        
        if (error) {
          if (error.message.includes("already registered")) {
            toast.error("This email is already registered. Please sign in instead.");
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success("Account created! Please check your email to verify your account.");
          setFormData({ email: "", password: "", fullName: "" });
          setIsSignUp(false);
        }
        setLoading(false);
      } else {
        // Validate login form
        const validated = loginSchema.parse({ email: formData.email, password: formData.password });
        const { error } = await signIn(validated.email, validated.password);
        
        if (error) {
          if (error.message.includes("Invalid login credentials")) {
            toast.error("Invalid email or password");
          } else {
            toast.error(error.message);
          }
          setLoading(false);
        } else {
          toast.success("Welcome back!");
          // Show splash for 10 seconds before navigation
          setShowLoginSplash(true);
          // Keep loading true, splash will handle the rest
        }
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error("An unexpected error occurred");
      }
      setLoading(false);
    }
  };

  // Show splash during login
  if (showLoginSplash) {
    return <Splash onFinish={() => setShowLoginSplash(false)} />;
  }

  // Show splash during loading
  if (loading) {
    return <Splash onFinish={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[hsl(156,65%,12%)] via-[hsl(156,70%,18%)] to-[hsl(156,65%,15%)] flex flex-col">
      {/* Header Section - Matches reference design */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Logo and Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm mb-4 border-4 border-white/30">
            <img src={logo} alt="Hanspace Logo" className="h-12 w-12" />
          </div>
          <h1 className="text-white text-4xl font-bold mb-2 tracking-tight">Hanspace</h1>
          <p className="text-white/90 text-base font-medium">Property Management System</p>
        </div>
      </div>

      {/* Sign In Card - Matches reference design */}
      <div className="bg-white rounded-t-[32px] px-6 py-8 shadow-2xl">
        <div className="max-w-md mx-auto">
          {/* Title */}
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            {isSignUp ? "Create Account" : "Sign In"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-sm font-medium text-gray-700">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="h-12 bg-gray-50 border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary rounded-lg"
                  required
                  disabled={loading}
                />
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="h-12 bg-gray-50 border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary rounded-lg"
                required
                disabled={loading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="h-12 bg-gray-50 border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary rounded-lg pr-10"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
              {!isSignUp && (
                <div className="text-right pt-1">
                  <Link to="/forgot-password" className="text-sm text-[hsl(156,70%,18%)] hover:text-[hsl(156,65%,22%)] font-medium transition-colors">
                    Forgot Password?
                  </Link>
                </div>
              )}
              {isSignUp && (
                <p className="text-xs text-gray-500 pt-1">
                  Must be at least 6 characters
                </p>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 font-semibold text-base rounded-full bg-[hsl(156,70%,18%)] hover:bg-[hsl(156,65%,22%)] text-white shadow-lg transition-all duration-200" 
              disabled={loading}
            >
              {isSignUp ? "Sign Up" : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setFormData({ email: "", password: "", fullName: "" });
                }}
                disabled={loading}
                className="text-[hsl(156,70%,18%)] hover:text-[hsl(156,65%,22%)] font-semibold transition-colors"
              >
                {isSignUp ? "Sign in" : "Sign up"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
