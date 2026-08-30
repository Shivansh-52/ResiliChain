const API_BASE = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api` 
  : (import.meta.env.PROD ? '/api' : 'http://localhost:3000/api');

export default API_BASE;
