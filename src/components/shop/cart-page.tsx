'use client';

import { useShopStore } from '@/store/shop-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useEffect } from 'react';

export function CartPage() {
  const {
    cart,
    cartSubtotal,
    cartLoading,
    fetchCart,
    updateCartItem,
    removeFromCart,
    user,
    navigate,
  } = useShopStore();

  useEffect(() => {
    if (user) fetchCart();
  }, [user, fetchCart]);

  const tax = Math.round(cartSubtotal * 0.08 * 100) / 100;
  const shipping = cartSubtotal > 50 ? 0 : 9.99;
  const total = Math.round((cartSubtotal + tax + shipping) * 100) / 100;

  if (cartLoading) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Skeleton className="h-8 w-32 mb-6" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4 flex gap-4">
                  <Skeleton className="w-24 h-24 rounded" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-32" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Skeleton className="h-64" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="text-center py-20 px-4">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Sign in to view your cart</h2>
        <p className="text-muted-foreground mb-4">You need to be logged in to manage your cart</p>
        <Button onClick={() => navigate('auth')}>Sign In</Button>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="text-center py-20 px-4">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-4">Looks like you haven&apos;t added anything yet</p>
        <Button onClick={() => navigate('home')}>Continue Shopping</Button>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <Button variant="ghost" className="gap-1 mb-4" onClick={() => navigate('home')}>
        <ArrowLeft className="h-4 w-4" /> Continue Shopping
      </Button>
      <h1 className="text-2xl font-bold mb-6">Shopping Cart ({cart.length} items)</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-3">
          {cart.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-24 h-24 object-cover rounded-md cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => navigate('product', item.productId)}
                  />
                  <div className="flex-1 min-w-0">
                    <h3
                      className="font-medium text-sm leading-tight line-clamp-2 cursor-pointer hover:text-amber-700"
                      onClick={() => navigate('product', item.productId)}
                    >
                      {item.product.name}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.product.category.name}
                    </p>
                    {item.product.comparePrice && (
                      <p className="text-xs text-red-500 mt-1">
                        Save ${(item.product.comparePrice - item.product.price).toFixed(2)}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border rounded-md">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={async () => {
                            if (item.quantity <= 1) {
                              await removeFromCart(item.id);
                              toast.success('Item removed from cart');
                            } else {
                              await updateCartItem(item.id, item.quantity - 1);
                            }
                          }}
                        >
                          {item.quantity <= 1 ? (
                            <Trash2 className="h-3 w-3" />
                          ) : (
                            <Minus className="h-3 w-3" />
                          )}
                        </Button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={async () => {
                            if (item.quantity < item.product.stock) {
                              await updateCartItem(item.id, item.quantity + 1);
                            }
                          }}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <span className="font-bold">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order summary */}
        <div>
          <Card className="sticky top-32">
            <CardContent className="p-6 space-y-4">
              <h2 className="font-bold text-lg">Order Summary</h2>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${cartSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                    {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                {shipping === 0 && (
                  <p className="text-xs text-green-600 bg-green-50 p-2 rounded">
                    You qualify for free shipping!
                  </p>
                )}
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <Button
                className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold"
                size="lg"
                onClick={() => navigate('checkout')}
              >
                Proceed to Checkout
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}