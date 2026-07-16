import axios from 'axios';

// Since Next.js hosts frontend and API routes on the same origin, 
// we can use relative URLs.
const BASE_URL = ''; 

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

export default api;
