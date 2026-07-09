import {
  createContext,
  useContext,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import {
  saveToken,
  removeToken,
  isAuthenticated,
} from "../services/auth";
import type {
  LoginCredentials,
  LoginResponse,
} from "../types/auth";

interface AuthContextType {
  authenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate();

  const [authenticated, setAuthenticated] = useState(
    isAuthenticated()
  );

  async function login(credentials: LoginCredentials) {
    const response = await api.post<LoginResponse>(
      "/auth/login/",
      credentials
    );

    saveToken(response.data.access);
    setAuthenticated(true);

    navigate("/tasks");
  }

  function logout() {
    removeToken();
    setAuthenticated(false);

    navigate("/login");
  }

  return (
    <AuthContext.Provider
      value={{
        authenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}