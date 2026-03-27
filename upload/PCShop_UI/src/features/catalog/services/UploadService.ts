import { BaseService } from '@/shared/services/BaseService';
import { type ApiResponse } from '@/shared/types/api.types';
import { type ImageDTO } from '@/shared/types';

class UploadService extends BaseService {
  constructor() {
    super('/api/v1/upload');
  }

  async uploadImage(file: File): Promise<ApiResponse<ImageDTO>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.post<ImageDTO>('', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  }
}

export const uploadService = new UploadService();
