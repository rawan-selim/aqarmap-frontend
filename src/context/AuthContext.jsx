import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

const STORAGE_USER_KEY = "aqarmap_user";
const STORAGE_TOKEN_KEY = "aqarmap_token";

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);
  const [token, setToken] = useState(() =>
    localStorage.getItem(STORAGE_TOKEN_KEY),
  );

  const saveSession = (authData) => {
    const userPayload = {
      userId: authData.userId,
      fullName: authData.fullName,
      email: authData.email,
      role: authData.role,
      expiresAt: authData.expiresAt,
    };

    localStorage.setItem(STORAGE_TOKEN_KEY, authData.token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userPayload));
    setToken(authData.token);
    setUser(userPayload);
  };

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    saveSession(response.data);
    return response.data;
  };

  const register = async (registerData) => {
    const response = await api.post("/auth/register", registerData);
    saveSession(response.data);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
