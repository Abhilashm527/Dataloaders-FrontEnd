const environments = {
  development: {
    API_BASE_URL: 'http://localhost:8080/api/v1/mockapi',
    TIMEOUT: 30000,
  },
  staging: {
    API_BASE_URL: 'https://staging-api.example.com/api/v1',
    TIMEOUT: 30000,
  },
  production: {
    API_BASE_URL: 'https://api.example.com/api/v1',
    TIMEOUT: 30000,
  }
};

// Get current environment from environment variable or default to development
const currentEnv = import.meta.env.VITE_APP_ENV || 'development';

const config = environments[currentEnv] || environments.development;

export default config;