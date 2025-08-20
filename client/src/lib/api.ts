import { apiRequest } from './queryClient';

export const api = {
  get: async (url: string) => {
    const response = await apiRequest('GET', url);
    return response;
  },

  post: async (url: string, data?: any) => {
    const response = await apiRequest('POST', url, data);
    return response;
  },

  put: async (url: string, data?: any) => {
    const response = await apiRequest('PUT', url, data);
    return response;
  },

  delete: async (url: string) => {
    const response = await apiRequest('DELETE', url);
    return response;
  }
};
