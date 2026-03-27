export interface ShippingAddress {
  label: string
  receiverName: string
  phoneNumber: string
  addressLine: string
  ward: string
  district: string
  city: string
  postalCode: string
  isDefault: boolean
}

export interface UserProfile {
  id: string
  email: string
  username: string
  firstName: string
  lastName: string
  phoneNumber: string
  dateOfBirth: string
  gender: string
  avatarUrl: string
  shippingAddresses: ShippingAddress[]
  loyaltyPoints: number
  profileCompleted: boolean
  completionPercentage: number
  status: string
  totalOrders: number
  totalSpent: number
  updatedAt: string
}

export interface OrderItemSnapshot {
  id: number
  productNameSnapshot: string
  unitPrice: number
  quantity: number
  lineTotal: number
  productVariantId: string
}

export interface Order {
  id: number
  orderNumber: string
  createdAt: string
  grandTotal: number
  status: string
  orderItems: OrderItemSnapshot[]
}
