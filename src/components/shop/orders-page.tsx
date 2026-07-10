'use client';

import { useShopStore } from '@/store/shop-store';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, ArrowLeft, ShoppingBag } from 'lucide-react';

const statusConfig: Record<string, { label: string; color: string }> = {
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-700' },
  processing: { label: 'Processing', color: 'bg-amber-100 text-amber-700' },
  shipped: { label: 'Shipped', color: 'bg-purple-100 text-purple-700' },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700' },
};

export function OrdersPage() {
  const { user, navigate } = useShopStore();

  const { data, isLoading } = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: async () => {
      const res = await fetch('/api/orders', {
        headers: { Authorization: `Bearer ${user!.id}` },
      });
      if (!res.ok) throw new Error('Failed to fetch orders');
      return res.json();
    },
    enabled: !!user,
  });

  if (!user) {
    return (
      <main className="text-center py-20 px-4">
        <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Sign in to view orders</h2>
        <p className="text-muted-foreground mb-4">You need to be logged in to see your orders</p>
        <Button onClick={() => navigate('auth')}>Sign In</Button>
      </main>
    );
  }

  const orders = data?.orders || [];

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <Button variant="ghost" className="gap-1 mb-4" onClick={() => navigate('home')}>
        <ArrowLeft className="h-4 w-4" /> Continue Shopping
      </Button>
      <h1 className="text-2xl font-bold mb-6">Your Orders</h1>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6 space-y-3">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-32" />
                <Separator />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-4">When you place orders, they will appear here</p>
          <Button className="bg-amber-500 hover:bg-amber-600 text-black" onClick={() => navigate('home')}>
            Start Shopping
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: {
            id: string;
            status: string;
            total: number;
            items: { productName: string; productImage: string; productPrice: number; quantity: number }[];
            createdAt: string;
            paymentMethod: string;
            shippingAddr: string;
            shippingCity: string;
            shippingState: string;
            shippingZip: string;
          }) => {
            const config = statusConfig[order.status] || statusConfig.confirmed;
            return (
              <Card key={order.id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">
                        Order #{order.id.slice(0, 8).toUpperCase()}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className={config.color}>
                        {config.label}
                      </Badge>
                      <span className="font-bold text-lg">${order.total.toFixed(2)}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex gap-3">
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="w-14 h-14 object-cover rounded-md"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.productName}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity} &middot; ${item.productPrice.toFixed(2)} each</p>
                        </div>
                        <span className="text-sm font-medium shrink-0">
                          ${(item.productPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Separator className="my-3" />
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                    <span>Ship to: {order.shippingAddr}, {order.shippingCity}, {order.shippingState} {order.shippingZip}</span>
                    <span>Payment: {order.paymentMethod.replace('_', ' ')}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}