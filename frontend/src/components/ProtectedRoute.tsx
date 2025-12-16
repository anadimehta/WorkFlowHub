// import React from "react";
// import { Navigate } from "react-router-dom";

// export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
//   const token = localStorage.getItem("token");

//   if (!token) {
//     return <Navigate to="/" replace />;
//   }

//   return <>{children}</>;
// }

import { Navigate } from "react-router-dom";
import Layout from "./Layout";

interface ProtectedRouteProps {
  children: React.ReactNode;
  role?: "OWNER" | "WORKER";
}

export default function ProtectedRoute({
  children,
  role
}: ProtectedRouteProps) {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role");

  if (!token) return <Navigate to="/" replace />;
  if (role && userRole !== role) return <Navigate to="/" replace />;

  // 👇 Layout yahin inject hoga
  return <Layout>{children}</Layout>;
}

