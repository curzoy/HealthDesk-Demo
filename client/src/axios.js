import axios from 'axios';
import { BASE_URL } from './config'; // Adjust the path as necessary

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

export default api;
