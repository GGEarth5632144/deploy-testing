// src/routers/ProtectedRoute.tsx
import { Navigate } from "react-router-dom";
import React from "react";

interface ProtectedRouteProps {
  isLoggedIn: boolean;
  children: React.ReactNode; // แทน JSX.Element
}

const ProtectedRoute = ({ isLoggedIn, children }: ProtectedRouteProps) => {
  if (!isLoggedIn) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>; 
};

export default ProtectedRoute;
