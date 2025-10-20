import { useEffect, useState } from "react";
import logo from "@/assets/logo.png";

interface SplashProps {
  onFinish: () => void;
}

export const Splash = ({ onFinish }: SplashProps) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onFinish, 500); // Wait for fade out animation
    }, 15000); // Stays for 15 seconds total - plenty of time after animations

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center transition-opacity duration-500 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
      style={{
        background: 'linear-gradient(135deg, hsl(156 65% 12%) 0%, hsl(156 70% 18%) 50%, hsl(156 65% 15%) 100%)'
      }}
    >
      <div className="flex flex-col items-center gap-10 animate-in fade-in zoom-in duration-700">
        {/* Logo with enhanced glow effect */}
        <div className="relative">
          <div className="absolute inset-0 bg-accent/30 rounded-full blur-[100px] animate-pulse"></div>
          <div className="absolute inset-0 bg-white/10 rounded-full blur-2xl"></div>
          <div className="relative bg-white/15 backdrop-blur-md p-8 rounded-3xl border border-white/20 shadow-2xl">
            <img
              src={logo}
              alt="Hanspace Logo"
              className="h-24 w-24 md:h-32 md:w-32 drop-shadow-2xl animate-in spin-in-180 duration-1000"
            />
          </div>
        </div>
        
        {/* Brand text */}
        <div className="text-center space-y-3">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-2 tracking-tight animate-in slide-in-from-bottom-4 duration-700 delay-300">
            Hanspace
          </h1>
          <div className="h-1 w-24 bg-gradient-to-r from-transparent via-accent to-transparent mx-auto rounded-full"></div>
          <p className="text-white/80 text-base md:text-lg font-medium tracking-wide animate-in slide-in-from-bottom-4 duration-700 delay-500">
            Property Management Excellence
          </p>
        </div>
        
        {/* Loading indicator */}
        <div className="flex gap-2 animate-in fade-in duration-700 delay-700">
          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
};
