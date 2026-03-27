import apiClient from '@/shared/services/apiClient';

export interface IPcType {
  id: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IPcTypeRequest {
  code: string;
  name: string;
  description: string;
  isActive: boolean;
}

export interface IPcCategory {
  id: string;
  slug: string;
  name: string;
}

export interface IPcTypeSlot {
  id: string;
  pcTypeId: string;
  slotCode: string;
  slotName: string;
  minQty: number;
  maxQty: number;
  isRequired: boolean;
  sortOrder: number;
  categories: IPcCategory[]; 
}

export interface IPcTypeSlotRequest {
  slotCode: string;
  slotName: string;
  minQty: number;
  maxQty: number;
  isRequired: boolean;
  sortOrder: number;
  categoryIds: string[];
}

export const adminPcTypeApi = {
  // --------- QUẢN LÝ PC TYPE ---------
  
  getAllPcTypes: async (): Promise<IPcType[]> => {
    const response = await apiClient.get('/api/v1/pc-builds/types');
    return response.data?.data || response.data;
  },

  createPcType: async (data: IPcTypeRequest) => {
    const response = await apiClient.post('/api/v1/admin/pc-types', data);
    return response.data;
  },

  updatePcType: async (id: string, data: IPcTypeRequest) => {
    const response = await apiClient.put(`/api/v1/admin/pc-types/${id}`, data);
    return response.data;
  },

  deletePcType: async (id: string) => {
    const response = await apiClient.delete(`/api/v1/admin/pc-types/${id}`);
    return response.data;
  },

  // --------- QUẢN LÝ PC TYPE SLOTS ---------

  getSlotsByPcTypeId: async (pcTypeId: string): Promise<IPcTypeSlot[]> => {
    const response = await apiClient.get(`/api/v1/pc-builds/types/${pcTypeId}/slots`);
    return response.data?.data || response.data;
  },

  createSlot: async (pcTypeId: string, data: IPcTypeSlotRequest) => {
    const response = await apiClient.post(`/api/v1/admin/pc-types/${pcTypeId}/slots`, data);
    return response.data;
  },

  updateSlot: async (pcTypeId: string, slotId: string, data: IPcTypeSlotRequest) => {
    const response = await apiClient.put(`/api/v1/admin/pc-types/${pcTypeId}/slots/${slotId}`, data);
    return response.data;
  },

  deleteSlot: async (pcTypeId: string, slotId: string) => {
    const response = await apiClient.delete(`/api/v1/admin/pc-types/${pcTypeId}/slots/${slotId}`);
    return response.data;
  }
};
