import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Setup an axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Intercept requests to automatically add the Bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("Token attached to request:", config.url);
    } else {
      console.log("No token found in localStorage for request:", config.url);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const saveResume = async (resumeData) => {
  // Notice we no longer pass the email!
  const response = await api.post('/save', {
    resume: resumeData,
  });
  return response.data;
};

export const optimizeResume = async (jdData) => {
  // We no longer pass the email in the URL!
  try {
    const response = await api.post('/optimize', {
      jd: jdData,
    });
    return { data: response.data };
  } catch (error) {
    if (error.response && error.response.status === 403) {
      return { error: 'quota_exceeded', message: error.response.data.error };
    }
    throw error;
  }
};

export const getSavedResume = async () => {
  const response = await api.get('/resume');
  console.log(response)
  return response.data;
};

export const getHistory = async () => {
  const response = await api.get('/history');
  return response.data;
};
