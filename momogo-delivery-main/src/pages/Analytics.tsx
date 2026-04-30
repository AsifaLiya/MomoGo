import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BarChart3, DollarSign, Package, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/api';
import { AnalyticsOverview } from '@/types/analytics';

const statusOrder: Array<keyof AnalyticsOverview['statusBreakdown']> = [
  'pending',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

const formatStatus = (status: string) =>
  status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const Analytics: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();

  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login');
      return;
    }

    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const response = await apiRequest<AnalyticsOverview>('/api/orders/analytics/overview');
        setData(response);
      } catch (error) {
        toast({
          title: 'Error',
          description: error instanceof Error ? error.message : 'Failed to load analytics',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [isAdmin, navigate, toast]);

  const maxOrders = useMemo(() => {
    if (!data?.ordersByDay.length) return 1;
    return Math.max(...data.ordersByDay.map((day) => day.orders), 1);
  }, [data]);

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border py-4 px-6">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin/dashboard')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          </div>
          <Button variant="outline" onClick={() => navigate('/admin/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-pulse text-muted-foreground">Loading analytics...</div>
          </div>
        ) : !data ? (
          <div className="text-center py-12 text-muted-foreground">No analytics data available.</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-card rounded-xl p-6 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <Package className="w-5 h-5 text-primary" />
                </div>
                <p className="text-2xl font-bold text-foreground">{data.summary.totalOrders}</p>
              </div>

              <div className="bg-card rounded-xl p-6 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
                <p className="text-2xl font-bold text-foreground">৳{data.summary.totalRevenue}</p>
              </div>

              <div className="bg-card rounded-xl p-6 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">Average Order</p>
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <p className="text-2xl font-bold text-foreground">৳{data.summary.averageOrderValue}</p>
              </div>

              <div className="bg-card rounded-xl p-6 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">Delivered</p>
                  <BarChart3 className="w-5 h-5 text-primary" />
                </div>
                <p className="text-2xl font-bold text-foreground">{data.statusBreakdown.delivered}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card rounded-xl p-6 shadow-card">
                <h2 className="text-lg font-semibold mb-4">Order Status Breakdown</h2>
                <div className="space-y-3">
                  {statusOrder.map((status) => (
                    <div key={status} className="flex items-center justify-between border-b border-border pb-2">
                      <p className="text-sm text-foreground">{formatStatus(status)}</p>
                      <p className="font-semibold">{data.statusBreakdown[status]}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-card rounded-xl p-6 shadow-card">
                <h2 className="text-lg font-semibold mb-4">Top Selling Items</h2>
                {data.topItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No sales data available.</p>
                ) : (
                  <div className="space-y-3">
                    {data.topItems.map((item) => (
                      <div key={item.name} className="flex items-center justify-between border-b border-border pb-2">
                        <div>
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold">৳{item.revenue}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 bg-card rounded-xl p-6 shadow-card">
              <h2 className="text-lg font-semibold mb-4">Last 7 Days Orders</h2>
              <div className="space-y-4">
                {data.ordersByDay.map((day) => (
                  <div key={day.date}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm text-foreground">{new Date(day.date).toLocaleDateString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {day.orders} orders • ৳{day.revenue}
                      </p>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${(day.orders / maxOrders) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Analytics;
