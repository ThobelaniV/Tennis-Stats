import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";


export function ProtectedRoute({
  children,
}: {
  children: ReactNode;
}) {
  const {
    user,
    loading,
  } = useAuth();


  /*
   * AuthContext is currently checking the stored JWT
   * with GET /auth/me.
   *
   * Do not redirect while that check is happening.
   */
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Loading MatchPoint...
      </div>
    );
  }


  /*
   * No authenticated user after the session check.
   */
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }


  /*
   * Authenticated user.
   */
  return (
    <>
      {children}
    </>
  );
}