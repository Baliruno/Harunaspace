import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserRoleFromDB } from "@/hooks/useUserRoleFromDB";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const { loading: roleLoading, getDashboardPath } = useUserRoleFromDB();

  if (loading || roleLoading) {
    return (
      <div className="min-h-screen p-6 space-y-6">
        <Skeleton className="h-16 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const dashboardPaths = new Set(["/tenant-dashboard", "/manager-dashboard", "/admin-dashboard"]);
  const desiredPath = getDashboardPath();

  if (dashboardPaths.has(location.pathname) && location.pathname !== desiredPath) {
    return <Navigate to={desiredPath} replace />;
  }

  return <>{children}</>;
}

