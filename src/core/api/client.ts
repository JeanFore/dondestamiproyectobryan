import axios from 'axios';

import { env } from '@/core/config/env';

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 20_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// apiClient.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response) {
//       const { status, data } = error.response;
//       error.message = data?.detail ?? `HTTP ${status}`;
//     } else if (error.request) {
//       error.message = 'Sin respuesta del servidor (verifica la API)';
//     } else {
//       error.message = error.message ?? 'Error desconocido';
//     }
//     return Promise.reject(error);
//   }
// );

export type ApiClient = typeof apiClient;
