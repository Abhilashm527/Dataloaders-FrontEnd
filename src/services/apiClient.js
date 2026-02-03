// src/services/apiClient.js
import axios from 'axios';
import { message } from 'antd';

// Get base URL for MockAPI endpoints - port 8080
const getBaseURL = () => {
  // For Vite
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return import.meta.env.VITE_API_BASE_URL || 'http://localhost:8083/api/v1/';
  }
  // For Create React App
  if (typeof process !== 'undefined' && process.env) {
    return process.env.REACT_APP_API_BASE_URL || 'http://localhost:8083/api/v1/';
  }
  // Fallback
  return 'http://localhost:8083/api/v1/';
};

// Get base URL for Auth endpoints - port 8082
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

const apiClient = axios.create({
  baseURL: getBaseURL(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Track if we're currently refreshing the token
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Request interceptor - Add auth token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors and token refresh
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch(err => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');

      if (!refreshToken) {
        // No refresh token, redirect to login
        handleAuthError();
        return Promise.reject(error);
      }

      try {
        // Attempt to refresh the token on Auth server (port 8082)
        const authBaseUrl = getAuthBaseURL();

        const response = await axios.post(
          `${authBaseUrl}/auth/refresh-token`,
          { refreshToken },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        // Update tokens in localStorage
        localStorage.setItem('accessToken', accessToken);
        if (newRefreshToken) {
          localStorage.setItem('refreshToken', newRefreshToken);
        }

        // Update the authorization header
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        // Process queued requests
        processQueue(null, accessToken);

        isRefreshing = false;

        // Retry the original request
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        handleAuthError();
        return Promise.reject(refreshError);
      }
    }

    // Check if error notification should be suppressed
    if (error.config?.suppressErrorNotification) {
      console.log('Error notification suppressed for:', error.config.url);
      return Promise.reject(error);
    }

    // Don't show error messages for environment/variable endpoints with 404
    const isEnvironmentEndpoint = error.config?.url?.includes('/environment');
    const is404 = error.response?.status === 404;

    if (isEnvironmentEndpoint && is404) {
      // Silently handle 404s for environment endpoints
      console.log('Resource not found (404) - handling silently');
      return Promise.reject(error);
    }

    // Handle other error responses
    if (error.response) {
      const status = error.response.status;

      // Don't show messages for environment endpoints
      if (isEnvironmentEndpoint) {
        console.log('Environment endpoint error - handling silently');
        return Promise.reject(error);
      }

      // Show error messages for other endpoints
      switch (status) {
        case 400:
          message.error(error.response.data?.message || 'Bad request');
          break;
        case 403:
          message.error('Access denied. You do not have permission.');
          break;
        case 404:
          message.error('Resource not found');
          break;
        case 500:
          message.error('Server error. Please try again later.');
          break;
        case 503:
          message.error('Service temporarily unavailable');
          break;
        default:
          console.error('API Error:', error.response.data);
      }
    } else if (error.request) {
      // Request was made but no response
      console.error('Network error:', error.message);
      message.error('Network error. Please check your connection.');
    } else {
      console.error('Error:', error.message);
    }

    return Promise.reject(error);
  }
);

// Helper function to handle authentication errors
const handleAuthError = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');

  // Redirect to login page
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
    message.error('Session expired. Please login again.');
  }
};

export default apiClient;