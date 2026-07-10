'use client';

import { useShopStore } from '@/store/shop-store';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Lock,
  CreditCard,
  Truck,
  CheckCircle2,
  Loader2,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

type Step = 'shipping' | 'payment' | 'confirm';

export function CheckoutPage() {
  const { user, cart, cartSubtotal, clearCart, navigate } = useShopStore();
  const [step, setStep] = useState<Step>('shipping');
  const [processing, setProcessing] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const router = useRouter();

  const [shipping, setShipping] = useState({
    name: user?.name || '',
    addr: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    zip: user?.zipCode || '',
    country: user?.country || 'US',
  });

  const [payment, setPayment] = useState({
    method: 'credit_card' as 'credit_card' | 'paypal',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
    cardName: '',
  });

  const tax = Math.round(cartSubtotal * 0.08 * 100) / 100;
  const shippingCost = cartSubtotal > 50 ? 0 : 9.99;
  const total = Math.round((cartSubtotal + tax + shippingCost) * 100) / 100;

  const validateShipping = () => {
    if (!shipping.name || !shipping.addr || !shipping.city || !shipping.state || !shipping.zip) {
      toast.error('Please fill in all required fields');
      return false;
    }
    return true;
  };

  const validatePayment = () => {
    if (payment.method === 'credit_card') {
      if (!payment.cardNumber || !payment.cardExpiry || !payment.cardCvc || !payment.cardName) {
        toast.error('Please fill in card details');
        return false;
      }
    }
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!user) return;
    setProcessing(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.id}`,
        },
        body: JSON.stringify({
          shippingName: shipping.name,
          shippingAddr: shipping.addr,
          shippingCity: shipping.city,
          shippingState: shipping.state,
          shippingZip: shipping.zip,
          shippingCountry: shipping.country,
          paymentMethod: payment.method,
          cardNumber: payment.cardNumber,
          cardExpiry: payment.cardExpiry,
          cardCvc: payment.cardCvc,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || 'Checkout failed');
        setProcessing(false);
        return;
      }

      const data = await res.json();
      setOrderId(data.order.id);
      setStep('confirm');
      await clearCart();
      toast.success('Order placed successfully!');
    } catch {
      toast.error('Something went wrong');
    } finally {
      setProcessing(false);
    }
  };

  if (!user) {
    return (
      <main className="text-center py-20 px-4">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Sign in to checkout</h2>
        <Button onClick={() => navigate('auth')}>Sign In</Button>
      </main>
    );
  }

  if (cart.length === 0 && !orderId) {
    return (
      <main className="text-center py-20 px-4">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
        <Button onClick={() => navigate('home')}>Continue Shopping</Button>
      </main>
    );
  }

  // Order confirmation
  if (step === 'confirm' && orderId) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="h-10 w-10 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Order Placed!</h1>
        <p className="text-muted-foreground mb-1">
          Thank you for your purchase, {user.name}.
        </p>
        <p className="text-sm text-muted-foreground mb-6">
          Order ID: <span className="font-mono font-medium">{orderId.slice(0, 8)}</span>
        </p>
        <p className="text-sm text-muted-foreground mb-8">
          You&apos;ll receive an email confirmation shortly. Your order is being processed and will ship soon.
        </p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={() => navigate('orders')}>
            View Orders
          </Button>
          <Button className="bg-amber-500 hover:bg-amber-600 text-black" onClick={() => navigate('home')}>
            Continue Shopping
          </Button>
        </div>
      </main>
    );
  }

  const steps: { key: Step; label: string; icon: typeof Truck }[] = [
    { key: 'shipping', label: 'Shipping', icon: Truck },
    { key: 'payment', label: 'Payment', icon: CreditCard },
    { key: 'confirm', label: 'Review', icon: CheckCircle2 },
  ];
  const currentStepIdx = steps.findIndex((s) => s.key === step);

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <Button variant="ghost" className="gap-1 mb-4" onClick={() => navigate('cart')}>
        <ArrowLeft className="h-4 w-4" /> Back to Cart
      </Button>
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>

      {/* Progress */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {steps.map((s, i) => {
          const Icon = s.icon;
          const isActive = i === currentStepIdx;
          const isDone = i < currentStepIdx;
          return (
            <div key={s.key} className="flex items-center">
              {i > 0 && <div className={`w-12 h-0.5 ${isDone ? 'bg-green-500' : 'bg-zinc-200'}`} />}
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isDone ? 'bg-green-500 text-white' : isActive ? 'bg-amber-500 text-black' : 'bg-zinc-200 text-muted-foreground'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                </div>
                <span className={`text-xs ${isActive ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>
                  {s.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Form area */}
        <div className="lg:col-span-3">
          {step === 'shipping' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" /> Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input id="name" value={shipping.name} onChange={(e) => setShipping({ ...shipping, name: e.target.value })} placeholder="John Doe" />
                </div>
                <div>
                  <Label htmlFor="addr">Street Address *</Label>
                  <Input id="addr" value={shipping.addr} onChange={(e) => setShipping({ ...shipping, addr: e.target.value })} placeholder="123 Main St, Apt 4B" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input id="city" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} placeholder="San Francisco" />
                  </div>
                  <div>
                    <Label htmlFor="state">State *</Label>
                    <Input id="state" value={shipping.state} onChange={(e) => setShipping({ ...shipping, state: e.target.value })} placeholder="CA" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="zip">ZIP Code *</Label>
                    <Input id="zip" value={shipping.zip} onChange={(e) => setShipping({ ...shipping, zip: e.target.value })} placeholder="94102" />
                  </div>
                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" value={shipping.country} onChange={(e) => setShipping({ ...shipping, country: e.target.value })} />
                  </div>
                </div>
                <Button className="w-full bg-zinc-900 hover:bg-zinc-800" onClick={() => { if (validateShipping()) setStep('payment'); }}>
                  Continue to Payment
                </Button>
              </CardContent>
            </Card>
          )}

          {step === 'payment' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" /> Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Payment method toggle */}
                <div className="flex gap-3">
                  <Button
                    variant={payment.method === 'credit_card' ? 'default' : 'outline'}
                    className="flex-1"
                    onClick={() => setPayment({ ...payment, method: 'credit_card' })}
                  >
                    <CreditCard className="h-4 w-4 mr-2" /> Credit Card
                  </Button>
                  <Button
                    variant={payment.method === 'paypal' ? 'default' : 'outline'}
                    className="flex-1"
                    onClick={() => setPayment({ ...payment, method: 'paypal' })}
                  >
                    <span className="font-bold text-blue-600">P</span> PayPal
                  </Button>
                </div>

                {payment.method === 'credit_card' && (
                  <>
                    <div>
                      <Label htmlFor="cardName">Name on Card</Label>
                      <Input id="cardName" value={payment.cardName} onChange={(e) => setPayment({ ...payment, cardName: e.target.value })} placeholder="John Doe" />
                    </div>
                    <div>
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <Input id="cardNumber" value={payment.cardNumber} onChange={(e) => setPayment({ ...payment, cardNumber: e.target.value })} placeholder="4242 4242 4242 4242" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiry">Expiry Date</Label>
                        <Input id="expiry" value={payment.cardExpiry} onChange={(e) => setPayment({ ...payment, cardExpiry: e.target.value })} placeholder="MM/YY" />
                      </div>
                      <div>
                        <Label htmlFor="cvc">CVC</Label>
                        <Input id="cvc" value={payment.cardCvc} onChange={(e) => setPayment({ ...payment, cardCvc: e.target.value })} placeholder="123" />
                      </div>
                    </div>
                  </>
                )}

                {payment.method === 'paypal' && (
                  <div className="bg-blue-50 p-6 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">You will be redirected to PayPal to complete payment</p>
                  </div>
                )}

                <div className="flex items-center gap-1 text-xs text-muted-foreground justify-center">
                  <Lock className="h-3 w-3" /> Your payment is encrypted and secure
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setStep('shipping')}>
                    Back
                  </Button>
                  <Button className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-semibold" onClick={() => { if (validatePayment()) setStep('confirm'); }}>
                    Review Order
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 'confirm' && (
            <Card>
              <CardHeader>
                <CardTitle>Review Your Order</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Shipping summary */}
                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">Shipping Address</span>
                    <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setStep('shipping')}>Edit</Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {shipping.name}<br />
                    {shipping.addr}<br />
                    {shipping.city}, {shipping.state} {shipping.zip}
                  </p>
                </div>

                {/* Payment summary */}
                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">Payment</span>
                    <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setStep('payment')}>Edit</Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {payment.method === 'credit_card' ? `Card ending in ****${payment.cardNumber.slice(-4)}` : 'PayPal'}
                  </p>
                </div>

                {/* Items */}
                <div>
                  <h3 className="font-medium mb-3">Items ({cart.length})</h3>
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <img src={item.product.image} alt={item.product.name} className="w-12 h-12 object-cover rounded" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <span className="text-sm font-medium">${(item.product.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => setStep('payment')}>
                    Back
                  </Button>
                  <Button
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-semibold"
                    disabled={processing}
                    onClick={handlePlaceOrder}
                  >
                    {processing ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...</>
                    ) : (
                      `Place Order - $${total.toFixed(2)}`
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Order summary sidebar */}
        <div className="lg:col-span-2">
          <Card className="sticky top-32">
            <CardContent className="p-6 space-y-4">
              <h2 className="font-bold text-lg">Order Summary</h2>
              <Separator />
              <div className="space-y-2 text-sm max-h-48 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="text-muted-foreground truncate mr-2">
                      {item.product.name} x{item.quantity}
                    </span>
                    <span className="shrink-0">${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${cartSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className={shippingCost === 0 ? 'text-green-600 font-medium' : ''}>
                    {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              {cartSubtotal > 0 && cartSubtotal <= 50 && (
                <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                  Add ${(50 - cartSubtotal).toFixed(2)} more for free shipping!
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}