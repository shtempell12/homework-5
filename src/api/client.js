import axios from 'axios';

export const adminApi = axios.create({ baseURL: 'http://localhost:3003' });
export const productsApi = axios.create({ baseURL: 'http://localhost:3001' });
export const ordersApi = axios.create({ baseURL: 'http://localhost:3002' });

function addAuthInterceptor(instance) {
  instance.interceptors.request.use(config => {
    const token = localStorage.getItem('admin_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  instance.interceptors.response.use(
    r => r,
    err => {
      if (err.response?.status === 401) {
        localStorage.removeItem('admin_token');
        window.location.href = '/login';
      }
      return Promise.reject(err);
    }
  );
}

addAuthInterceptor(adminApi);
addAuthInterceptor(productsApi);
addAuthInterceptor(ordersApi);
