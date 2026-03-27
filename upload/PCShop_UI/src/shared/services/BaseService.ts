import { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import apiClient from './apiClient';
import { type ApiResponse } from '@/shared/types/api.types';

export abstract class BaseService {
  protected client: AxiosInstance;
  protected basePath: string;

  constructor(basePath: string) {
    this.client = apiClient;
    this.basePath = basePath;
  }

  protected async get<T>(url: string = '', config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const finalConfig = { ...config };
    if (finalConfig.params) {
      const cleanParams: Record<string, unknown> = {};
      Object.entries(finalConfig.params).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          cleanParams[key] = value;
        }
      });
      finalConfig.params = cleanParams;
    }
    const response = await this.client.get<ApiResponse<T>>(`${this.basePath}${url}`, finalConfig);
    return response.data;
  }

  protected async post<T>(url: string = '', data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(`${this.basePath}${url}`, data, config);
    return response.data;
  }

  protected async put<T>(url: string = '', data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(`${this.basePath}${url}`, data, config);
    return response.data;
  }

  protected async delete<T>(url: string = '', config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(`${this.basePath}${url}`, config);
    return response.data;
  }
}
