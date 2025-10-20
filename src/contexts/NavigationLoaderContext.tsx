import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Splash } from "@/components/Splash";

interface NavigationLoaderContextType {
  isLoading: boolean;
}

const NavigationLoaderContext = createContext<NavigationLoaderContextType | undefined>(undefined);

export function NavigationLoaderProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [lastNavigationTime, setLastNavigationTime] = useState(Date.now());
  const location = useLocation();

  useEffect(() => {
    const currentTime = Date.now();
    const timeSinceLastNav = currentTime - lastNavigationTime;
    const fourMinutesInMs = 4 * 60 * 1000;

    // Check if 4 minutes have passed since last navigation
    if (timeSinceLastNav >= fourMinutesInMs) {
      setIsLoading(true);
      
      // Show loader for 3 seconds
      const timer = setTimeout(() => {
        setIsLoading(false);
        setLastNavigationTime(Date.now());
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      // Update last navigation time for normal navigations
      setLastNavigationTime(Date.now());
    }
  }, [location.pathname]);

  return (
    <NavigationLoaderContext.Provider value={{ isLoading }}>
      {children}
      {isLoading && <Splash onFinish={() => {}} />}
    </NavigationLoaderContext.Provider>
  );
}

export function useNavigationLoader() {
  const context = useContext(NavigationLoaderContext);
  if (context === undefined) {
    throw new Error("useNavigationLoader must be used within a NavigationLoaderProvider");
  }
  return context;
}
