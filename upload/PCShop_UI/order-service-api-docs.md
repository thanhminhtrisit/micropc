# Order Service APIs

This document consolidates all the API endpoints provided by the `order-service` for frontend developers to integrate. The base path for these APIs is `/api/v1` through the API Gateway, but they are defined under their respective resource controllers.

## DTO Definitions
The request and response objects used across the APIs share the following structures.

### Cart
#### `CartRequest`
```json
{
  "userId": "string",
  "cartType": "string (Enum)",
  "status": "string (Enum: CartStatus)"
}
```

#### `CartResponse`
```json
{
  "id": 1,
  "userId": "string",
  "cartType": "string (Enum)",
  "status": "string (Enum: CartStatus)",
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

### Cart Item
#### `CartItemRequest`
```json
{
  "cartId": 1,
  "productVariantId": 12,
  "pcBuildId": 5,
  "quantity": 2,
  "unitPriceSnapshot": 15000000.00
}
```

#### `CartItemResponse`
```json
{
  "id": 1,
  "cartId": 1,
  "productVariantId": 12,
  "pcBuildId": 5,
  "quantity": 2,
  "unitPriceSnapshot": 15000000.00,
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

### Order
#### `OrderRequest`
```json
{
  "userId": "string",
  "cartId": 1,
  "promotionId": 2,
  "orderNumber": "ORD-12345",
  "status": "string (Enum: OrderStatus)",
  "shippingFee": 30000.00,
  "taxTotal": 150000.00
}
```

#### `OrderResponse`
```json
{
  "id": 1,
  "userId": "string",
  "cartId": 1,
  "promotionId": 2,
  "orderNumber": "ORD-12345",
  "status": "string (Enum: OrderStatus)",
  "subtotal": 15000000.00,
  "discountTotal": 500000.00,
  "shippingFee": 30000.00,
  "taxTotal": 150000.00,
  "grandTotal": 14680000.00,
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

### Order Item
#### `OrderItemRequest`
```json
{
  "orderId": 1,
  "productVariantId": 12,
  "productNameSnapshot": "string",
  "skuSnapshot": "string",
  "unitPrice": 15000000.00,
  "quantity": 2,
  "warrantyPolicyId": 1
}
```

#### `OrderItemResponse`
```json
{
  "id": 1,
  "orderId": 1,
  "productVariantId": 12,
  "productNameSnapshot": "string",
  "skuSnapshot": "string",
  "unitPrice": 15000000.00,
  "quantity": 2,
  "lineTotal": 30000000.00,
  "warrantyPolicyId": 1,
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

### Promotion
#### `PromotionRequest`
```json
{
  "code": "DISCOUNT20",
  "name": "Giảm 20k",
  "discountType": "string (Enum: DiscountType)",
  "discountValue": 20000.00,
  "minOrderAmount": 100000.00,
  "maxDiscountAmount": 50000.00,
  "startAt": "2024-01-01T00:00:00.000Z",
  "endAt": "2024-12-31T23:59:59.000Z",
  "usageLimit": 100,
  "perUserLimit": 1,
  "isActive": "boolean/string (Enum: ActiveStatus)"
}
```

#### `PromotionResponse`
```json
{
  "id": 1,
  "code": "DISCOUNT20",
  "name": "Giảm 20k",
  "discountType": "string (Enum: DiscountType)",
  "discountValue": 20000.00,
  "minOrderAmount": 100000.00,
  "maxDiscountAmount": 50000.00,
  "startAt": "2024-01-01T00:00:00.000Z",
  "endAt": "2024-12-31T23:59:59.000Z",
  "usageLimit": 100,
  "perUserLimit": 1,
  "isActive": "boolean/string (Enum: ActiveStatus)",
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

### Payment
#### `CreatePaymentRequest`
```json
{
  "orderId": 1,
  "paymentType": "string (Enum: ONE_TIME, INSTALLMENT_3M, INSTALLMENT_6M, INSTALLMENT_12M)"
}
```

#### `CreatePaymentResponse`
```json
{
  "transactionId": 1,
  "vnpTxnRef": "string",
  "totalAmount": 150000.00,
  "paymentUrl": "string"
}
```

---

## 1. Cart API (`/api/v1/carts`)

Endpoints for managing user carts and assigning/removing orders or items to a cart.

| Method | Endpoint | Request Body | Response |
|---|---|---|---|
| `GET` | `/api/v1/carts` | None | `[CartResponse]` |
| `GET` | `/api/v1/carts/me` | None (Requires Auth) | `CartResponse` |
| `GET` | `/api/v1/carts/{id}` | None | `CartResponse` |
| `POST` | `/api/v1/carts` | `CartRequest` | `CartResponse` |
| `PUT` | `/api/v1/carts/{id}` | `CartRequest` | `CartResponse` |
| `DELETE` | `/api/v1/carts/{id}` | None | `204 No Content` |
| `PATCH` | `/api/v1/carts/{cartId}/orders/{orderId}` | None | `CartResponse` |
| `DELETE` | `/api/v1/carts/{cartId}/orders/{orderId}` | None | `CartResponse` |
| `PATCH` | `/api/v1/carts/{cartId}/items/{cartItemId}` | None | `CartResponse` |
| `DELETE` | `/api/v1/carts/{cartId}/items/{cartItemId}` | None | `CartResponse` |

---

## 2. Cart Item API (`/api/v1/cart-items`)

Endpoints for managing individual items within a cart.

| Method | Endpoint | Request Body | Response |
|---|---|---|---|
| `GET` | `/api/v1/cart-items` | None | `[CartItemResponse]` |
| `GET` | `/api/v1/cart-items/{id}` | None | `CartItemResponse` |
| `GET` | `/api/v1/cart-items/cart/{cartId}` | None | `[CartItemResponse]` |
| `POST` | `/api/v1/cart-items` | `CartItemRequest` | `CartItemResponse` |
| `PUT` | `/api/v1/cart-items/{id}` | `CartItemRequest` | `CartItemResponse` |
| `DELETE` | `/api/v1/cart-items/{id}` | None | `204 No Content` |

---

## 3. Order API (`/api/v1/orders`)

Endpoints for managing orders, including assigning promotions and items to an order.

| Method | Endpoint | Request Body | Response |
|---|---|---|---|
| `GET` | `/api/v1/orders` | None | `[OrderResponse]` |
| `GET` | `/api/v1/orders/{id}` | None | `OrderResponse` |
| `POST` | `/api/v1/orders` | `OrderRequest` | `OrderResponse` |
| `PUT` | `/api/v1/orders/{id}` | `OrderRequest` | `OrderResponse` |
| `DELETE` | `/api/v1/orders/{id}` | None | `204 No Content` |
| `PATCH` | `/api/v1/orders/{orderId}/promotion/{promotionId}` | None | `OrderResponse` |
| `DELETE` | `/api/v1/orders/{orderId}/promotion` | None | `OrderResponse` |
| `PATCH` | `/api/v1/orders/{orderId}/items/{orderItemId}` | None | `OrderResponse` |
| `DELETE` | `/api/v1/orders/{orderId}/items/{orderItemId}` | None | `OrderResponse` |

---

## 4. Order Item API (`/api/v1/order-items`)

Endpoints for managing individual items within an order.

| Method | Endpoint | Request Body | Response |
|---|---|---|---|
| `GET` | `/api/v1/order-items` | None | `[OrderItemResponse]` |
| `GET` | `/api/v1/order-items/{id}` | None | `OrderItemResponse` |
| `GET` | `/api/v1/order-items/order/{orderId}` | None | `[OrderItemResponse]` |
| `POST` | `/api/v1/order-items` | `OrderItemRequest` | `OrderItemResponse` |
| `PUT` | `/api/v1/order-items/{id}` | `OrderItemRequest` | `OrderItemResponse` |
| `DELETE` | `/api/v1/order-items/{id}` | None | `204 No Content` |

---

## 5. Promotion API (`/api/v1/promotions`)

Endpoints for managing promotions/discounts.

| Method | Endpoint | Request Body | Response |
|---|---|---|---|
| `GET` | `/api/v1/promotions` | None | `[PromotionResponse]` |
| `GET` | `/api/v1/promotions/{id}` | None | `PromotionResponse` |
| `POST` | `/api/v1/promotions` | `PromotionRequest` | `PromotionResponse` |
| `PUT` | `/api/v1/promotions/{id}` | `PromotionRequest` | `PromotionResponse` |
| `DELETE` | `/api/v1/promotions/{id}` | None | `204 No Content` |

---

## 6. Payment API (`/api/v1/payment`)

Endpoints for initiating payments and receiving VNPay webhooks/callbacks.

| Method | Endpoint | Request Body | Response | Description |
|---|---|---|---|---|
| `POST` | `/api/v1/payment/create` | `CreatePaymentRequest` | `CreatePaymentResponse` | Create a new payment transaction and get VNPay URL |
| `GET` | `/api/v1/payment/vnpay-ipn` | Query Parameters | `IpnResponse` | VNPay server-to-server webhook (Source of Truth) |
| `GET` | `/api/v1/payment/vnpay-return` | Query Parameters | Configured JSON | Frontend redirect payload for UI status |

---

## 7. Unified Checkout API (`/api/v1/orders/checkout`)

This API simplifies the checkout process for frontends by moving Cart Items to an Order and generating a payment URL in a single step.

| Method | Endpoint | Request Body | Response | Description |
|---|---|---|---|---|
| `POST` | `/api/v1/orders/checkout` | `CheckoutRequest` | `CheckoutResponse` | Checkout cart to order and get VNPay URL |

#### `CheckoutRequest`
```json
{
  "promotionId": 5,
  "shippingFee": 30000,
  "taxTotal": 10000,
  "paymentType": "string (Enum: ONE_TIME, INSTALLMENT_3M, INSTALLMENT_6M, INSTALLMENT_12M)"
}
```

#### `CheckoutResponse`
```json
{
  "orderId": 12,
  "orderNumber": "ORD-A1B2C3D4",
  "grandTotal": 1250000.00,
  "vnpUrl": "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=125000000&vnp_Command=pay..."
}
```
