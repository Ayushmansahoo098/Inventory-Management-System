import { createContext, useContext, useEffect, useState } from 'react';
import apiClient, { getApiErrorMessage } from '../api/client.js';
import { clearAuth, getStoredToken, getStoredUser, saveAuth, updateStoredUser } from '../utils/storage.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(true);

  const hydrateUser = async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await apiClient.get('/auth/me');
      setUser(response.data.data);
      updateStoredUser(response.data.data);
    } catch (_error) {
      clearAuth();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    hydrateUser();
  }, []);

  const persist = (payload, rememberMe = false) => {
    saveAuth(payload, rememberMe);
    setUser(payload.user);
  };

  const login = async ({ email, password, rememberMe }) => {
    try {
      const response = await apiClient.post('/auth/login', { email, password, rememberMe });
      persist(response.data.data, rememberMe);
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  };

  const register = async ({ name, email, password }) => {
    try {
      const response = await apiClient.post('/auth/register', { name, email, password });
      persist(response.data.data, true);
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Logout should still clear local session even if server call fails.
    } finally {
      clearAuth();
      setUser(null);
    }
  };

  const updateProfile = async (payload) => {
    try {
      const response = await apiClient.put('/auth/profile', payload);
      setUser(response.data.data);
      updateStoredUser(response.data.data);
      return response.data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  };

  const changePassword = async (payload) => {
    try {
      const response = await apiClient.put('/auth/password', payload);
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  };

  const refreshUser = async () => {
    await hydrateUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        refreshUser,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'Admin',
        isManager: user?.role === 'Manager',
        hasRole: (roles = []) => !roles.length || roles.includes(user?.role)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

