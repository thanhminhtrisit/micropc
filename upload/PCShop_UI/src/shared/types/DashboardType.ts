export interface StatMetric {
  value: number;
  percentageChange: number;
  trend: 'up' | 'down' | 'neutral';
  target?: number;
}

export interface OrderDashboardStatsResponse {
  totalOrders: StatMetric;
  totalRevenue: StatMetric;
  pendingAndProcessing: StatMetric;
  deliveredToday: StatMetric;
}

export interface ProductDashboardStatsResponse {
  totalProducts: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
}
