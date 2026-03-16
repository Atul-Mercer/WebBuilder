// import exios from 'axios';

// const api = exios.create({
//   baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
//   withCredentials: true,
// });

// export default api;


import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000',
  withCredentials: true, // 🔥 THIS IS THE FIX
});

export default api;
