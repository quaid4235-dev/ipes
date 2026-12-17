import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [loggedIn, setLoggedIn] = useState(null); // null = unknown yet
  const [username, setUsername] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const data = await api.get('/admin/me');
      setLoggedIn(data.loggedIn);
    } catch {
      setLoggedIn(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = async (username, password) => {
    const data = await api.post('/admin/login', { username, password });
    setLoggedIn(true);
    setUsername(data.username);
    return data;
  };
  const logout = async () => {
    await api.post('/admin/logout', {});
    setLoggedIn(false);
    setUsername(null);
  };

  return (
    <AuthContext.Provider value={{ loggedIn, username, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
