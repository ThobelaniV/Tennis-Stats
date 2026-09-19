import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type {
  AuthUser,
} from "../types";

import {
  API_URL,
  AUTH_SESSION_EXPIRED_EVENT,
} from "../services/api";


const TOKEN_KEY =
  "matchpoint_access_token";


interface BackendUser {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
}


interface AuthResponse {
  access_token: string;
  token_type: string;
  user: BackendUser;
}


interface AuthContextValue {
  user: AuthUser | null;

  token: string | null;

  loading: boolean;

  login: (
    email: string,
    password: string,
  ) => Promise<void>;

  signup: (
    name: string,
    email: string,
    password: string,
  ) => Promise<void>;

  updateProfile: (
    updates: Partial<AuthUser>,
  ) => void;

  logout: () => void;
}


const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined,
  );


function backendUserToAuthUser(
  backendUser: BackendUser,
): AuthUser {
  return {
    name: backendUser.name,
    email: backendUser.email,
    role: "Coach",
  };
}


function getStoredToken(): string | null {
  return localStorage.getItem(
    TOKEN_KEY,
  );
}


export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [
    user,
    setUser,
  ] =
    useState<AuthUser | null>(
      null,
    );


  const [
    token,
    setToken,
  ] =
    useState<string | null>(
      getStoredToken,
    );


  const [
    loading,
    setLoading,
  ] =
    useState(
      true,
    );


  /*
   * -----------------------------------------------------
   * Restore existing login when the application starts.
   * -----------------------------------------------------
   *
   * We do NOT trust a user object stored in localStorage.
   *
   * Instead:
   *
   * localStorage token
   *        ↓
   * GET /auth/me
   *        ↓
   * FastAPI verifies JWT
   *        ↓
   * backend returns authenticated user
   */
  useEffect(() => {
    let active = true;

    const restoreSession =
      async () => {
        const storedToken =
          getStoredToken();

        const isCurrent = () => active && getStoredToken() === storedToken;

        if (!storedToken) {
          setLoading(
            false,
          );

          return;
        }


        try {
          const response =
            await fetch(
              `${API_URL}/auth/me`,
              {
                method:
                  "GET",

                headers: {
                  Authorization:
                    `Bearer ${storedToken}`,
                },
              },
            );


          if (!response.ok) {
            throw new Error(
              "Session is no longer valid",
            );
          }


          const backendUser:
            BackendUser =
            await response.json();

          if (!isCurrent()) return;

          setToken(
            storedToken,
          );


          setUser(
            backendUserToAuthUser(
              backendUser,
            ),
          );

          setLoading(false);
        } catch (error) {
          if (!isCurrent()) return;

          console.error(
            "Failed to restore authentication session:",
            error,
          );


          localStorage.removeItem(
            TOKEN_KEY,
          );


          setToken(
            null,
          );


          setUser(
            null,
          );
          setLoading(
            false,
          );
        }
      };


    restoreSession();

    const clearSession = () => {
      setToken(null);
      setUser(null);
      setLoading(false);
    };

    const syncSession = (event: StorageEvent) => {
      if (event.key !== TOKEN_KEY && event.key !== null) return;

      // Another tab changed accounts; hide the old data while verifying it.
      setUser(null);
      setToken(getStoredToken());
      setLoading(true);
      void restoreSession();
    };

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, clearSession);
    window.addEventListener("storage", syncSession);

    return () => {
      active = false;
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, clearSession);
      window.removeEventListener("storage", syncSession);
    };
  }, []);


  /*
   * -----------------------------------------------------
   * Login
   * -----------------------------------------------------
   */
  const login =
    async (
      email: string,
      password: string,
    ) => {
      const response =
        await fetch(
          `${API_URL}/auth/login`,
          {
            method:
              "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                email,
                password,
              }),
          },
        );


      if (!response.ok) {
        let message =
          "Unable to sign in";


        try {
          const errorData =
            await response.json();


          if (
            typeof errorData.detail ===
            "string"
          ) {
            message =
              errorData.detail;
          }
        } catch {
          // Keep default message.
        }


        throw new Error(
          message,
        );
      }


      const data:
        AuthResponse =
        await response.json();


      localStorage.setItem(
        TOKEN_KEY,
        data.access_token,
      );


      setToken(
        data.access_token,
      );


      setUser(
        backendUserToAuthUser(
          data.user,
        ),
      );

      setLoading(false);
    };


  /*
   * -----------------------------------------------------
   * Sign up
   * -----------------------------------------------------
   */
  const signup =
    async (
      name: string,
      email: string,
      password: string,
    ) => {
      const response =
        await fetch(
          `${API_URL}/auth/signup`,
          {
            method:
              "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                name,
                email,
                password,
              }),
          },
        );


      if (!response.ok) {
        let message =
          "Unable to create account";


        try {
          const errorData =
            await response.json();


          if (
            typeof errorData.detail ===
            "string"
          ) {
            message =
              errorData.detail;
          } else if (
            Array.isArray(
              errorData.detail,
            )
          ) {
            message =
              errorData.detail
                .map(
                  (
                    error: {
                      msg?: string;
                    },
                  ) =>
                    error.msg ??
                    "Invalid signup information",
                )
                .join(
                  ". ",
                );
          }
        } catch {
          // Keep default message.
        }


        throw new Error(
          message,
        );
      }


      const data:
        AuthResponse =
        await response.json();


      /*
       * Signup automatically logs the coach in because
       * the backend returns an access token.
       */
      localStorage.setItem(
        TOKEN_KEY,
        data.access_token,
      );


      setToken(
        data.access_token,
      );


      setUser(
        backendUserToAuthUser(
          data.user,
        ),
      );

      setLoading(false);
    };


  /*
   * -----------------------------------------------------
   * Update local profile representation.
   * -----------------------------------------------------
   *
   * We keep this because other MatchPoint components
   * may already depend on updateProfile().
   *
   * Later we can add PUT /auth/me if profile editing
   * needs to persist to PostgreSQL.
   */
  const updateProfile =
    (
      updates:
        Partial<AuthUser>,
    ) => {
      setUser(
        current => {
          if (!current) {
            return current;
          }


          return {
            ...current,
            ...updates,
          };
        },
      );
    };


  /*
   * -----------------------------------------------------
   * Logout
   * -----------------------------------------------------
   */
  const logout =
    () => {
      localStorage.removeItem(
        TOKEN_KEY,
      );


      setToken(
        null,
      );


      setUser(
        null,
      );

      setLoading(false);
    };


  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


export function useAuth() {
  const ctx =
    useContext(
      AuthContext,
    );


  if (!ctx) {
    throw new Error(
      "useAuth must be used within AuthProvider",
    );
  }


  return ctx;
}
