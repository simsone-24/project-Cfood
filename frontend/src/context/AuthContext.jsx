import { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUser, login as loginService, register as registerService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    getCurrentUser()
      .then((response) => setUser(response.data.user))
      .catch(() => {
        localStorage.removeItem('token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const signIn = async (credentials) => {
    const response = await loginService(credentials);
    const { token, user: userData } = response.data;
    localStorage.setItem('token', token);
    setUser(userData);
    return response;
  };

  const signUp = async (userData) => {
    const response = await registerService(userData);
    const { token, user } = response.data;
    localStorage.setItem('token', token);
    setUser(user);
    return response;
  };

  const signOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('rememberCustomer');
    setUser(null);
  };

  const refreshUser = (userData) => {
    setUser(userData);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
