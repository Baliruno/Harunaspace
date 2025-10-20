import { useLocation } from "react-router-dom";

export type UserRole = "tenant" | "manager" | "admin" | null;

export function useUserRole(): UserRole {
  const location = useLocation();
  const path = location.pathname;

  // Detect role based on current route
  if (path.includes("tenant") || path === "/payments" || path === "/maintenance" || path === "/documents") {
    return "tenant";
  }
  
  if (path.includes("manager") || path === "/tenants" || path === "/properties" || path === "/maintenance-manager") {
    return "manager";
  }
  
  if (path.includes("admin") || path === "/financial-reports" || path === "/property-overview" || path === "/user-management") {
    return "admin";
  }

  // Messages page can be accessed by all roles, detect from referrer or default to null
  if (path === "/messages") {
    // Check session storage or previous route to determine role
    const storedRole = sessionStorage.getItem("userRole") as UserRole;
    return storedRole || null;
  }

  return null;
}
