import apiClient from "@/shared/services/apiClient";


export interface WarrantyPolicyDTO {
    id: string;
    name: string;
    durationMonths: number;
    terms: string;
    provider: string;
    brandId?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface WarrantyRegistrationDTO {
    id: string;
    customerPhone: string;
    customerName?: string;
    customerEmail?: string;
    serialNumber: string;
    productVariantId: string;
    warrantyPolicyId: string;
    warrantyPolicyName?: string;
    activationDate: string;
    expirationDate: string;
    status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
}

export interface WarrantyTicketDTO {
    id: string;
    registrationId: string;
    customerPhone: string;
    customerName: string;
    requestDate: string;
    issueDescription: string;
    appearanceNote?: string;
    receivedStaffId?: string;
    repairType: 'WARRANTY_FREE' | 'PAID_REPAIR';
    status: 'RECEIVED' | 'CHECKING' | 'QUOTING' | 'REPAIRING' | 'WAITING_FOR_PARTS' | 'FIXED' | 'QC_CHECKING' | 'DELIVERED' | 'REJECTED';
    technicianId?: string;
    diagnosis?: string;
    images?: { url: string; publicId: string }[];
    quotedPrice?: number;
    isCustomerAgreed?: boolean;
    resolveDate?: string;
    actualDeliveryDate?: string;
    qcNote?: string;
    staffNote?: string;
}

export interface PaginatedResponse<T> {
    success: boolean;
    message: string;
    data: {
        content: T[];
        totalPages: number;
        totalElements: number;
        size: number;
        number: number;
    }
}

class WarrantyService {
    // ---- Warranty Policies ----
    async getPoliciesAdmin(params: { search?: string, page: number, size: number }): Promise<PaginatedResponse<WarrantyPolicyDTO>> {
        const response = await apiClient.get('/api/v1/warranty-policies/admin', { params });
        return response.data;
    }

    async createPolicy(body: Partial<WarrantyPolicyDTO>): Promise<any> {
        const response = await apiClient.post('/api/v1/warranty-policies', body);
        return response.data;
    }

    async updatePolicy(id: string, body: Partial<WarrantyPolicyDTO>): Promise<any> {
        const response = await apiClient.put(`/api/v1/warranty-policies/${id}`, body);
        return response.data;
    }

    async deletePolicy(id: string): Promise<any> {
        const response = await apiClient.delete(`/api/v1/warranty-policies/${id}`);
        return response.data;
    }

    // ---- Warranty Registrations ----
    async getRegistrationsAdmin(params: { search?: string, page: number, size: number }): Promise<PaginatedResponse<WarrantyRegistrationDTO>> {
        const response = await apiClient.get('/api/v1/warranty-registrations/admin', { params });
        return response.data;
    }

    async createRegistration(body: Partial<WarrantyRegistrationDTO>): Promise<any> {
        const response = await apiClient.post('/api/v1/warranty-registrations', body);
        return response.data;
    }

    async updateRegistration(id: string, body: Partial<WarrantyRegistrationDTO>): Promise<any> {
        const response = await apiClient.put(`/api/v1/warranty-registrations/${id}`, body);
        return response.data;
    }

    async deleteRegistration(id: string): Promise<any> {
        const response = await apiClient.delete(`/api/v1/warranty-registrations/${id}`);
        return response.data;
    }

    // ---- Warranty Tickets ----
    async getTicketsAdmin(params: { search?: string, status?: string, page: number, size: number }): Promise<PaginatedResponse<WarrantyTicketDTO>> {
        const response = await apiClient.get('/api/v1/warranty-tickets/admin', { params });
        return response.data;
    }

    async createTicket(body: Partial<WarrantyTicketDTO>): Promise<any> {
        const response = await apiClient.post('/api/v1/warranty-tickets/receive', body);
        return response.data;
    }

    async updateTicketStatus(id: string, status: string): Promise<any> {
        const response = await apiClient.patch(`/api/v1/warranty-tickets/${id}/status`, null, { params: { status } });
        return response.data;
    }

    async assignTechnician(id: string, technicianId: string): Promise<any> {
        const response = await apiClient.patch(`/api/v1/warranty-tickets/${id}/assign`, null, { params: { technicianId } });
        return response.data;
    }

    async updateTicketDetails(id: string, ticketData: Partial<WarrantyTicketDTO>): Promise<any> {
        const response = await apiClient.patch(`/api/v1/warranty-tickets/${id}/details`, ticketData);
        return response.data;
    }

    async getTicketById(id: string): Promise<any> {
        const response = await apiClient.get(`/api/v1/warranty-tickets/${id}`);
        return response.data;
    }

    async findRegistrationsByPhone(phone: string): Promise<any> {
        const response = await apiClient.get('/api/v1/warranty-registrations/search/by-phone', { params: { phone } });
        return response.data;
    }

    async findRegistrationsBySerial(serial: string): Promise<any> {
        const response = await apiClient.get('/api/v1/warranty-registrations/search/by-serial', { params: { serial } });
        return response.data;
    }

    async getTicketsByPhone(phone: string): Promise<any> {
        const response = await apiClient.get(`/api/v1/warranty-tickets/phone/${phone}`);
        return response.data;
    }

    async uploadImage(file: File, folder: string = 'products'): Promise<{ url: string; publicId: string }> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folder);
        
        const response = await apiClient.post('/api/v1/products/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }
}

export const warrantyService = new WarrantyService();
