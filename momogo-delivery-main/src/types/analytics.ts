export interface AnalyticsSummary {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
}

export interface AnalyticsDay {
  date: string;
  orders: number;
  revenue: number;
}

export interface TopItem {
  name: string;
  quantity: number;
  revenue: number;
}

export interface AnalyticsOverview {
  summary: AnalyticsSummary;
  statusBreakdown: {
    pending: number;
    confirmed: number;
    preparing: number;
    out_for_delivery: number;
    delivered: number;
    cancelled: number;
  };
  ordersByDay: AnalyticsDay[];
  topItems: TopItem[];
}
