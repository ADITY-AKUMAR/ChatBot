import { createContext, useState, useEffect, useContext } from 'react';
import { getUserProfile, loginUser, registerUser, updateOnlineStatus } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is logged in on page load
  useEffect(() => {
    const checkLoggedIn = async () => {
      try {
        const token = localStorage.getItem('userToken');
        if (token) {
          const response = await getUserProfile();
          setCurrentUser(response.data);
          // Update online status when user logs in
          await updateOnlineStatus(true);
        }
      } catch (err) {
        console.error('Auth check error:', err);
        localStorage.removeItem('userToken');
      } finally {
        setLoading(false);
      }
    };

    checkLoggedIn();

    // Set up event listener for window close/refresh
    const handleBeforeUnload = async () => {
      if (currentUser) {
        try {
          await updateOnlineStatus(false);
        } catch (err) {
          console.error('Error updating online status:', err);
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [currentUser]);

  // Register new user
  const register = async (name, email, password) => {
    try {
      setError(null);
      const response = await registerUser({ name, email, password });
      localStorage.setItem('userToken', response.data.token);
      setCurrentUser(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      throw err;
    }
  };

  // Login user
  const login = async (email, password) => {
    try {
      setError(null);
      const response = await loginUser({ email, password });
      localStorage.setItem('userToken', response.data.token);
      setCurrentUser(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      throw err;
    }
  };

  // Logout user
  const logout = async () => {
    try {
      // Update online status to false before logging out
      if (currentUser) {
        await updateOnlineStatus(false);
      }
      localStorage.removeItem('userToken');
      setCurrentUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const value = {
    currentUser,
    loading,
    error,
    register,
    login,
    logout,
    setCurrentUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;