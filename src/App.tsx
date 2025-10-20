import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import ScrollToTop from "@/components/ScrollToTop";
import { AuthProvider } from "@/contexts/AuthContext";
import { NavigationLoaderProvider } from "@/contexts/NavigationLoaderContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Splash } from "@/components/Splash";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import TenantDashboard from "./pages/TenantDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Payments from "./pages/Payments";
import Maintenance from "./pages/Maintenance";
import Messages from "./pages/Messages";
import Documents from "./pages/Documents";
import Tenants from "./pages/Tenants";
import Properties from "./pages/Properties";
import PropertyUnits from "./pages/PropertyUnits";
import MaintenanceManager from "./pages/MaintenanceManager";
import FinancialReports from "./pages/FinancialReports";
import PropertyOverview from "./pages/PropertyOverview";
import UserManagement from "./pages/UserManagement";
import ManagerExpenses from "./pages/ManagerExpenses";
import AllUnits from "./pages/AllUnits";
import OccupiedUnits from "./pages/OccupiedUnits";
import VacantUnits from "./pages/VacantUnits";
import Profile from "./pages/Profile";

const queryClient = new QueryClient();

const App = () => {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Check if splash has been shown in this session
    const splashShown = sessionStorage.getItem("splashShown");
    if (splashShown) {
      setShowSplash(false);
    }
  }, []);

  const handleSplashFinish = () => {
    sessionStorage.setItem("splashShown", "true");
    setShowSplash(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {showSplash && <Splash onFinish={handleSplashFinish} />}
        <BrowserRouter>
          <AuthProvider>
            <NavigationLoaderProvider>
              <ScrollToTop />
              <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
            
            {/* Protected Routes */}
            <Route path="/tenant-dashboard" element={<ProtectedRoute><TenantDashboard /></ProtectedRoute>} />
            <Route path="/manager-dashboard" element={<ProtectedRoute><ManagerDashboard /></ProtectedRoute>} />
            <Route path="/admin-dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
            <Route path="/maintenance" element={<ProtectedRoute><Maintenance /></ProtectedRoute>} />
            <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
            <Route path="/documents" element={<ProtectedRoute><Documents /></ProtectedRoute>} />
            <Route path="/tenants" element={<ProtectedRoute><Tenants /></ProtectedRoute>} />
            <Route path="/properties" element={<ProtectedRoute><Properties /></ProtectedRoute>} />
            <Route path="/properties/:propertyId/units" element={<ProtectedRoute><PropertyUnits /></ProtectedRoute>} />
            <Route path="/maintenance-manager" element={<ProtectedRoute><MaintenanceManager /></ProtectedRoute>} />
            <Route path="/manager-expenses" element={<ProtectedRoute><ManagerExpenses /></ProtectedRoute>} />
            <Route path="/financial-reports" element={<ProtectedRoute><FinancialReports /></ProtectedRoute>} />
            <Route path="/property-overview" element={<ProtectedRoute><PropertyOverview /></ProtectedRoute>} />
            <Route path="/user-management" element={<ProtectedRoute><UserManagement /></ProtectedRoute>} />
            <Route path="/all-units" element={<ProtectedRoute><AllUnits /></ProtectedRoute>} />
            <Route path="/occupied-units" element={<ProtectedRoute><OccupiedUnits /></ProtectedRoute>} />
            <Route path="/vacant-units" element={<ProtectedRoute><VacantUnits /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
              </Routes>
            </NavigationLoaderProvider>
          </AuthProvider>
        </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
