import { createContext, useContext, useEffect, useState } from "react";
import apiClient from "../ApiClient/interceptor.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const signin = async (signinData) => {
    const response = await apiClient.post("/auth/signin", signinData);
    setUser(response.data.data);
    return response.data.data;
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await apiClient.get("/auth/get-user");
        if (active) setUser(response.data.data);
      } catch (error) {
        console.log(error.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const isAuthenticated = !!user;

  const value = {
    user,
    setUser,
    loading,
    signin,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
