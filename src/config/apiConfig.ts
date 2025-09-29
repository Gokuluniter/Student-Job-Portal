// API Configuration for Job Platforms
// Add your API keys here or set them as environment variables

export const API_CONFIG = {
  // RapidAPI keys for various job platforms
  RAPIDAPI_KEY: process.env.REACT_APP_RAPIDAPI_KEY || '',
  
  // LinkedIn API (requires LinkedIn Developer Account)
  LINKEDIN_CLIENT_ID: process.env.REACT_APP_LINKEDIN_CLIENT_ID || '',
  LINKEDIN_CLIENT_SECRET: process.env.REACT_APP_LINKEDIN_CLIENT_SECRET || '',
  
  // Indeed API (via RapidAPI)
  INDEED_API_KEY: process.env.REACT_APP_INDEED_API_KEY || '',
  
  // Upwork API (requires Upwork Developer Account)
  UPWORK_API_KEY: process.env.REACT_APP_UPWORK_API_KEY || '',
  UPWORK_API_SECRET: process.env.REACT_APP_UPWORK_API_SECRET || '',
  
  // Naukri.com API (requires Naukri Developer Account)
  NAUKRI_API_KEY: process.env.REACT_APP_NAUKRI_API_KEY || '',
  
  // Glassdoor API (via RapidAPI)
  GLASSDOOR_API_KEY: process.env.REACT_APP_GLASSDOOR_API_KEY || '',
  
  // General settings
  CACHE_DURATION: 15 * 60 * 1000, // 15 minutes
  MAX_RETRIES: 3,
  REQUEST_TIMEOUT: 10000, // 10 seconds
  
  // Rate limiting settings
  RATE_LIMITS: {
    linkedin: 100, // requests per minute
    indeed: 60,
    upwork: 30,
    naukri: 50,
    glassdoor: 40
  }
};

// Environment check
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isProduction = process.env.NODE_ENV === 'production';

// API endpoints
export const API_ENDPOINTS = {
  linkedin: 'https://api.linkedin.com/v2/jobSearch',
  indeed: 'https://indeed-indeed.p.rapidapi.com/apisearch',
  upwork: 'https://www.upwork.com/api/v3/jobs/search',
  naukri: 'https://api.naukri.com/v1/jobs',
  glassdoor: 'https://api.glassdoor.com/api/api.htm'
};

export default API_CONFIG;
