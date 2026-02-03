// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { message } from 'antd';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// Get base URL for auth endpoints - separate server on port 8082
const getAuthBaseURL = () => {
  // For Vite
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return import.meta.env.VITE_AUTH_BASE_URL || 'http://localhost:8082/api/v1';
  }
  // For Create React App
  if (typeof process !== 'undefined' && process.env) {
    return process.env.REACT_APP_AUTH_BASE_URL || 'http://localhost:8082/api/v1';
  }
  // Fallback
  return 'http://localhost:8082/api/v1';
};

const AUTH_BASE_URL = getAuthBaseURL();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    try {
      const token = localStorage.getItem('accessToken');
      const storedUser = localStorage.getItem('user');
      
      if (token && storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      console.log('Login attempt to:', `${AUTH_BASE_URL}/auth/login`);
      
      const response = await axios.post(
        `${AUTH_BASE_URL}/auth/login`,
        { email, password },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('Login response:', response.data);
      const data = response.data;
      
      // Store tokens and user info
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      setUser(data.user);
      message.success('Login successful!');
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      message.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (token) {
        console.log('Logout attempt to:', `${AUTH_BASE_URL}/auth/logout`);
        await axios.post(
          `${AUTH_BASE_URL}/auth/logout`,
          {},
          {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        );
      }
      message.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with logout even if API call fails
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  const refreshToken = async () => {
    try {
      const refresh = localStorage.getItem('refreshToken');
      if (!refresh) {
        throw new Error('No refresh token available');
      }

      console.log('Refresh token attempt to:', `${AUTH_BASE_URL}/auth/refresh-token`);
      
      const response = await axios.post(
        `${AUTH_BASE_URL}/auth/refresh-token`,
        { refreshToken: refresh },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const data = response.data;
      localStorage.setItem('accessToken', data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }
      return data.accessToken;
    } catch (error) {
      console.error('Token refresh error:', error);
      logout();
      throw error;
    }
  };
    const signup = async (signupData) => {
    try {
        console.log('Signup attempt to:', `${AUTH_BASE_URL}/auth/signup`);

        const response = await axios.post(
        `${AUTH_BASE_URL}/auth/signup`,
        signupData,
        {
            headers: {
            'Content-Type': 'application/json',
            },
        }
        );

        console.log('Signup response:', response.data);
        const data = response.data;

        // Store tokens and user info
        if (data.accessToken) {
        localStorage.setItem('accessToken', data.accessToken);
        }
        if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
        }
        if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        }

        message.success('Signup successful!');
        return { success: true };
    } catch (error) {
        console.error('Signup error:', error);
        const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'Signup failed';
        message.error(errorMessage);
        return { success: false, error: errorMessage };
    }
    };
    // inside AuthProvider in AuthContext.jsx
    const fetchUserInfo = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      try {
        const response = await axios.get(`${AUTH_BASE_URL}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          withCredentials: true,
        });
        const userData = response.data;
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      } catch (error) {
        console.error('Error fetching user info:', error);
      }
    };
     const updateUser = async (updatedData) => {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        message.error('Not authenticated');
        return;
      }

      try {
        const response = await axios.put(`${AUTH_BASE_URL}/auth/profile`, updatedData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        const updatedUser = response.data;
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        message.success('Profile updated successfully!');
        return updatedUser;
      } catch (error) {
        console.error('Error updating user:', error);
        const errorMessage = error.response?.data?.message || 'Failed to update profile';
        message.error(errorMessage);
        throw error;
      }
    };
    const changePassword = async (updatedPassword) => {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        message.error('Not authenticated');
        return;
      }
      try {
        const response = await axios.post(`${AUTH_BASE_URL}/auth/change-password`, updatedPassword, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        message.success('Password updated successfully!');
        return updatedPassword;
      } catch (error) {
        console.error('Error updating password:', error);
        const errorMessage = error.response?.data?.message || 'Failed to update password';
        message.error(errorMessage);
        throw error;
      }
    };

  const value = {
    user,
    login,
    logout,
    refreshToken,
    signup,
    fetchUserInfo,
    updateUser,
    changePassword,
    isAuthenticated: !!user,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};