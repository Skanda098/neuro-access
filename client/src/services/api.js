import axios from 'axios';

const backendOrigin = import.meta.env.VITE_BACKEND_URL
  ? import.meta.env.VITE_BACKEND_URL.replace(/\/+$/, '')
  : 'http://localhost:5000';

const API = axios.create({
  baseURL: `${backendOrigin}/api`
});

export const fetchProfile = () => API.get('/profile');
export const updateProfileAPI = (profileData) => API.put('/profile', profileData);
export const processUrlAPI = (url, language = 'en') =>
  API.post('/adapter/process', { url, language });
export const translateContentAPI = (payload) =>
  API.post('/adapter/translate', payload);
