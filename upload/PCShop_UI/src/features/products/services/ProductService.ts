import { BaseService } from '../../../shared/services/BaseService';
// import { ApiResponse, PaginationResponse } from '../shared/types/api.types';

// Example interfaces
export interface Product {
    id: string;
    name: string;
    price: number;
    description: string;
}

class ProductService extends BaseService {
  constructor() {
    super('/products');
  }

  async getAllProducts() {
    return this.get<Product[]>('');
  }

  async getProductById(id: string) {
    return this.get<Product>(`/${id}`);
  }

  async createProduct(data: Partial<Product>) {
    return this.post<Product>('', data);
  }

  async updateProduct(id: string, data: Partial<Product>) {
    return this.put<Product>(`/${id}`, data);
  }

  async deleteProduct(id: string) {
    return this.delete<void>(`/${id}`);
  }
}

export const productService = new ProductService();
