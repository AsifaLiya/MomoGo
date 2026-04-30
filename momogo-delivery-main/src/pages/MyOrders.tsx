import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Clock, MapPin, Phone, MessageSquareHeart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Order } from '@/types/order';

const ACTIVE_STATUSES: Order['status'][] = ['pending', 'confirmed', 'preparing', 'out_for_delivery'];

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-purple-100 text-purple-800',
    out_for_delivery: 'bg-indigo-100 text-indigo-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

const formatStatus = (status: string) => {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const MyOrders: React.FC = () => {
  const navigate = useNavigate();
  const { user, isLoading, isAdmin } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [reviewingOrderId, setReviewingOrderId] = useState<string | null>(null);
  const [reviewSubmittingOrderId, setReviewSubmittingOrderId] = useState<string | null>(null);
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewedOrderIds, setReviewedOrderIds] = useState<string[]>([]);

  const fetchOrders = async () => {
    if (!user || isAdmin) return;

    try {
      setLoadingOrders(true);
      const [data, reviewed] = await Promise.all([
        apiRequest<Order[]>('/api/orders'),
        apiRequest<{ reviewedOrderIds: string[] }>('/api/reviews/my-order-ids'),
      ]);

      setOrders(data);
      setReviewedOrderIds(reviewed.reviewedOrderIds || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load your orders',
        variant: 'destructive',
      });
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleSubmitExperience = async (orderId: string) => {
    if (!reviewMessage.trim()) {
      toast({
        title: 'Review message required',
        description: 'Please write your experience before submitting.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setReviewSubmittingOrderId(orderId);

      await apiRequest(`/api/reviews/order/${orderId}`, {
        method: 'POST',
        body: JSON.stringify({
          rating: reviewRating,
          quote: reviewMessage.trim(),
        }),
      });

      setReviewedOrderIds((previous) => Array.from(new Set([...previous, orderId])));
      setReviewingOrderId(null);
      setReviewMessage('');
      setReviewRating(5);

      toast({
        title: 'Thank you for your review',
        description: 'Your experience has been shared successfully.',
      });
    } catch (error) {
      toast({
        title: 'Could not submit review',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setReviewSubmittingOrderId(null);
    }
  };

  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/auth');
      return;
    }

    if (!isLoading && isAdmin) {
      navigate('/admin/dashboard');
    }
  }, [isLoading, user, isAdmin, navigate]);

  useEffect(() => {
    fetchOrders();
  }, [user, isAdmin, toast]);

  const handleCancelOrder = async (orderId: string) => {
    try {
      setCancellingOrderId(orderId);
      await apiRequest(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
      });

      toast({
        title: 'Order cancelled',
        description: 'Your pending order was cancelled successfully.',
      });

      await fetchOrders();
    } catch (error) {
      toast({
        title: 'Cancel failed',
        description: error instanceof Error ? error.message : 'Unable to cancel this order',
        variant: 'destructive',
      });
    } finally {
      setCancellingOrderId(null);
    }
  };

  const activeOrders = useMemo(
    () => orders.filter((order) => ACTIVE_STATUSES.includes(order.status)),
    [orders]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    );
  }

  if (!user || isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border py-4 px-6">
        <div className="container mx-auto flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-foreground">My Orders</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-4">Pending / Active Orders</h2>

          {loadingOrders ? (
            <div className="bg-card rounded-xl p-6 shadow-card text-muted-foreground">Loading orders...</div>
          ) : activeOrders.length === 0 ? (
            <div className="bg-card rounded-xl p-6 shadow-card text-muted-foreground">
              You have no pending orders right now.
            </div>
          ) : (
            <div className="space-y-4">
              {activeOrders.map((order) => (
                <div key={order._id} className="bg-card rounded-xl p-6 shadow-card border border-primary/20">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Order #{order._id.slice(-6)}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {formatStatus(order.status)}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    {order.items.map((item) => (
                      <div key={`${order._id}-${item.menuItemId}-${item.name}`} className="flex justify-between text-sm">
                        <span>{item.name} x {item.quantity}</span>
                        <span className="font-medium">৳{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-border pt-3 space-y-2 text-sm">
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span className="text-primary">৳{order.totalAmount}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{order.customerInfo.address}, {order.customerInfo.city}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <span>{order.customerInfo.phone}</span>
                    </div>
                    {order.status === 'pending' && (
                      <Button
                        variant="outline"
                        className="mt-2"
                        disabled={cancellingOrderId === order._id}
                        onClick={() => handleCancelOrder(order._id)}
                      >
                        {cancellingOrderId === order._id ? 'Cancelling...' : 'Cancel Order'}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-4">Order History</h2>

          {loadingOrders ? (
            <div className="bg-card rounded-xl p-6 shadow-card text-muted-foreground">Loading order history...</div>
          ) : orders.length === 0 ? (
            <div className="bg-card rounded-xl p-8 shadow-card text-center">
              <Package className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-60" />
              <p className="text-foreground font-medium">No orders yet</p>
              <p className="text-sm text-muted-foreground">Your placed orders will appear here.</p>
              <Button className="mt-4" onClick={() => navigate('/')}>Order Now</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={`${order._id}-history`} className="bg-card rounded-xl p-6 shadow-card">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>#{order._id.slice(-6)} • {new Date(order.createdAt).toLocaleString()}</span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {formatStatus(order.status)}
                    </span>
                  </div>

                  <div className="space-y-1 text-sm text-muted-foreground">
                    {order.items.map((item) => (
                      <p key={`${order._id}-${item.menuItemId}-${item.quantity}`}>{item.name} x {item.quantity}</p>
                    ))}
                  </div>

                  <div className="mt-3 pt-3 border-t border-border flex justify-between text-sm font-medium">
                    <span>{order.items.length} item{order.items.length > 1 ? 's' : ''}</span>
                    <span>৳{order.totalAmount}</span>
                  </div>

                  {order.status === 'delivered' && (
                    <div className="mt-4 border-t border-border pt-4">
                      {reviewedOrderIds.includes(order._id) ? (
                        <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                          <MessageSquareHeart className="w-4 h-4" />
                          Experience shared. Thank you!
                        </div>
                      ) : reviewingOrderId === order._id ? (
                        <div className="space-y-3">
                          <p className="text-sm font-medium text-foreground">Share your experience for this delivered order</p>
                          <div>
                            <label className="text-sm text-muted-foreground" htmlFor={`rating-${order._id}`}>
                              Rating
                            </label>
                            <select
                              id={`rating-${order._id}`}
                              value={reviewRating}
                              onChange={(event) => setReviewRating(Number(event.target.value))}
                              className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                              <option value={5}>5 - Excellent</option>
                              <option value={4}>4 - Very Good</option>
                              <option value={3}>3 - Good</option>
                              <option value={2}>2 - Fair</option>
                              <option value={1}>1 - Poor</option>
                            </select>
                          </div>

                          <Textarea
                            value={reviewMessage}
                            onChange={(event) => setReviewMessage(event.target.value)}
                            placeholder="Tell us about your food and delivery experience"
                            className="min-h-[110px]"
                          />

                          <div className="flex flex-wrap gap-2">
                            <Button
                              onClick={() => handleSubmitExperience(order._id)}
                              disabled={reviewSubmittingOrderId === order._id}
                            >
                              {reviewSubmittingOrderId === order._id ? 'Submitting...' : 'Submit Experience'}
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setReviewingOrderId(null);
                                setReviewMessage('');
                                setReviewRating(5);
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button variant="outline" onClick={() => setReviewingOrderId(order._id)}>
                          Share Experience
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default MyOrders;
