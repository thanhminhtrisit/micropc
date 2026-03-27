import { BaseService } from '@/shared/services/BaseService';
import type { CategoryDTO } from '@/shared/types';
import { type ApiResponse } from '@/shared/types/api.types';


// ============================================
// LENGACY TYPES (Kept for compatibility temporarily)
// ============================================
export interface PCTypeDTO {
  id: string;
  code: string;
  name: string;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PCTypeSlotDTO {
  id: string;
  pcTypeId: string;
  slotCode: string;
  slotName: string;
  minQty: number;
  maxQty: number;
  isRequired: boolean;
  sortOrder: number;
  categories: CategoryDTO[];
}

// ============================================
// NEW PC BUILDER API TYPES
// ============================================

export interface AiSuggestRequest {
  type: string;
  budget: number;
  note: string
}

export interface ComponentItem {
  categoryId: string;
  variantId: string;
  name: string;
  price: number;
}

export interface AiSuggestResponse {
  buildId: string;
  totalPrice: number;
  estimatedWattage: number;
  reasoning: string;
  components: ComponentItem[];
}

export interface PcBuildAiSaveRequest {
  pcTypeId: string;
  name: string;
  description?: string;
  aiResponse: AiSuggestResponse;
}

export interface ComponentSpecs {
  socket?: string;
  tdp?: number;
  ramSupport?: string[];
  [key: string]: unknown;
}

export interface ComponentDetail {
  id: string;
  name: string;
  category: string;
  price: number;
  specs: ComponentSpecs;
  imageUrl?: string;
}

export interface PaginationResponse<T> {
  content: T[];
  page: number;
  totalPages: number;
}

export interface CompatibilityCheckRequest {
  componentIds: string[];
}

export interface CompatibilityIssue {
  type: 'ERROR' | 'WARNING';
  message: string;
}

export interface CompatibilityCheckResponse {
  isCompatible: boolean;
  totalWattage: number;
  issues: CompatibilityIssue[];
}

export interface PcBuildCartRequest {
  pcTypeId: string | null;
  name?: string;
  description?: string;
  selectedVariants: {
    pcTypeSlotId: string | null;
    productVariantId: string;
    quantity: number;
  }[];
}

export interface PcBuildResponse {
  id: string;
  userId: string;
  pcTypeId: string;
  name: string;
  status: string;
  totalEstimated: number;
  selectedVariants?: any[];
}

class PcBuildService extends BaseService {
  constructor() {
    // Note: Legacy endpoints might still respond on /pc-builds, 
    // but the new docs specify /api/v1/pc-builder
    super('/api/v1/pc-builds');
  }

  // --- Legacy Endpoints (might need update later) ---
  async getPcTypes(): Promise<ApiResponse<PCTypeDTO[]>> {
    // Attempting to hit old path or new path, sticking to base path mapping for now.
    // If backend hasn't moved these, we might need a separate service.
    return this.client.get<ApiResponse<PCTypeDTO[]>>(`/api/v1/pc-builds/types`).then(r => r.data);
  }

  async getPcTypeSlots(typeId: string): Promise<ApiResponse<PCTypeSlotDTO[]>> {
    return this.client.get<ApiResponse<PCTypeSlotDTO[]>>(`/api/v1/pc-builds/types/${typeId}/slots`).then(r => r.data);
  }
  // ---------------------------------------------------

  /**
   * 1.1. Khởi tạo AI Gợi ý Cấu hình (Tích hợp RAG)
   */
  async aiSuggest(request: AiSuggestRequest): Promise<ApiResponse<AiSuggestResponse>> {
    return this.post<AiSuggestResponse>('/suggest-ai', request);
  }

  /**
   * Lưu cấu hình mảng linh kiện AI gợi ý trực tiếp
   */
  async saveAiBuild(data: PcBuildAiSaveRequest): Promise<ApiResponse<PcBuildResponse>> {
    return this.client.post<ApiResponse<PcBuildResponse>>(`/api/v1/pc-builds/save-ai-build`, data).then(r => r.data);
  }

  /**
   * 1.2. Lấy danh sách linh kiện theo danh mục
   */
  async getComponents(params: {
    category?: string;
    socket?: string;
    ramType?: string;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    size?: number;
  }): Promise<ApiResponse<PaginationResponse<ComponentDetail>>> {
    const queryParams = {
      categorySlug: params.category,
      page: params.page,
      size: params.size,
      isActive: true
    };

    return this.client.get<ApiResponse<PaginationResponse<any>>>(`/api/v1/product-variants`, { params: queryParams }).then(r => {
      const response = r.data;
      if (response.success && response.data && response.data.content) {
        // Map ProductListDTO to ComponentDetail
        response.data.content = response.data.content.map((dto: any) => ({
          id: dto.variantId,
          name: dto.name,
          category: params.category || '',
          price: dto.price,
          specs: {}, // Backend doesn't return specs in ListDTO yet
          imageUrl: dto.thumbnailUrl
        }));
      }
      return response as ApiResponse<PaginationResponse<ComponentDetail>>;
    });
  }

  /**
   * 1.3. Kiểm tra tình trạng tương thích
   */
  async checkCompatibility(componentIds: string[]): Promise<ApiResponse<CompatibilityCheckResponse>> {
    return this.post<CompatibilityCheckResponse>('/compatibility/check', { componentIds });
  }

  /**
   * 1.4. Lưu cấu hình (Save/Cart)
   */
  async saveBuildToCart(request: PcBuildCartRequest): Promise<ApiResponse<PcBuildResponse>> {
    return this.post<PcBuildResponse>('/cart', request);
  }

  async getMyBuilds(): Promise<ApiResponse<PcBuildResponse[]>> {
    return this.client.get<ApiResponse<PcBuildResponse[]>>(`/api/v1/pc-builds`).then(r => r.data);
  }

  async getBuildById(id: string): Promise<ApiResponse<PcBuildResponse>> {
    return this.client.get<ApiResponse<PcBuildResponse>>(`/api/v1/pc-builds/${id}`).then(r => r.data);
  }

  // --- Management APIs (Staff/Admin) ---

  async getPendingBuilds(): Promise<ApiResponse<any[]>> {
    return this.client.get<ApiResponse<any[]>>(`/api/v1/pc-builds/pending`).then(r => r.data);
  }

  async getAllBuilds(): Promise<ApiResponse<any[]>> {
    return this.client.get<ApiResponse<any[]>>(`/api/v1/pc-builds`).then(r => r.data);
  }

  async claimBuild(buildId: string, staffId: string, staffName: string): Promise<ApiResponse<any>> {
    return this.client.patch<ApiResponse<any>>(`/api/v1/pc-builds/${buildId}/claim`, null, {
      params: { staffId, staffName }
    }).then(r => r.data);
  }

  async assignStaff(buildId: string, staffId: string, staffName: string, adminId: string): Promise<ApiResponse<any>> {
    return this.client.patch<ApiResponse<any>>(`/api/v1/pc-builds/${buildId}/assign`, null, {
      params: { staffId, staffName, adminId }
    }).then(r => r.data);
  }

  async updateBuildStatus(buildId: string, status: string): Promise<ApiResponse<any>> {
    return this.client.patch<ApiResponse<any>>(`/api/v1/pc-builds/${buildId}/status`, null, {
      params: { status }
    }).then(r => r.data);
  }

  async getAssignedBuilds(staffId: string): Promise<ApiResponse<any[]>> {
    try {
      const r = await this.client.get<ApiResponse<any[]>>(`/api/v1/pc-builds/assigned/${staffId}`);
      return r.data;
    } catch {
      return this.client.get<ApiResponse<any[]>>(`/api/v1/pc-builds`, { params: { staffId, status: 'CLAIMED,BUILDING' } }).then(r => r.data);
    }
  }

  async getHistoryBuilds(staffId: string): Promise<ApiResponse<any[]>> {
    try {
      const r = await this.client.get<ApiResponse<any[]>>(`/api/v1/pc-builds/history/${staffId}`);
      return r.data;
    } catch {
      return this.client.get<ApiResponse<any[]>>(`/api/v1/pc-builds`, { params: { staffId, status: 'COMPLETED' } }).then(r => r.data);
    }
  }
}

export const pcBuildService = new PcBuildService();
