import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { handleDemoRequest, shouldUseDemoAdapter } from './demoApiAdapter.ts';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const api: AxiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor to attach JWT token and support standalone GitHub Pages demo mode
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('tnu_pms_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (shouldUseDemoAdapter()) {
      config.adapter = async (reqConfig) => {
        const data = await handleDemoRequest(reqConfig);
        return {
          data,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: reqConfig,
        };
      };
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response interceptor to handle unified response envelope and fallback gracefully if /api is unreachable
api.interceptors.response.use(
  (response) => response.data,
  async (error: AxiosError<any>) => {
    const status = error.response?.status;
    const isNetworkOrStaticMiss = !error.response || status === 404 || status === 405;
    if (isNetworkOrStaticMiss && error.config && !(error.config as any)._demoRetried) {
      try {
        (error.config as any)._demoRetried = true;
        return await handleDemoRequest(error.config);
      } catch (demoErr: any) {
        const msg =
          demoErr?.response?.data?.error ||
          demoErr?.message ||
          'Authentication or demo request failed';
        return Promise.reject(new Error(msg));
      }
    }

    const errorMsg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';
    return Promise.reject(new Error(errorMsg));
  }
);

export default api;
