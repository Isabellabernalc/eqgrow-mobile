import { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync('token');
      if (token) {
        try {
          const r = await api.get('/auth/me');
          setUser(r.data);
        } catch {
          await SecureStore.deleteItemAsync('token');
        }
      }
      setLoading(false);
    })();
  }, []);

  const login = async (email, password) => {
    const r = await api.post('/auth/login', { email, password });
    await SecureStore.setItemAsync('token', r.data.token);
    setUser(r.data.user);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
