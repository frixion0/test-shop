import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const {
      shippingName,
      shippingAddr,
      shippingCity,
      shippingState,
      shippingZip,
      shippingCountry,
      paymentMethod,
      cardNumber,
      cardExpiry,
      cardCvc,
    } = body;

    // Get cart items
    const cartItems = await db.cartItem.findMany({
      where: { userId: token },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    // Simulate payment processing
    if (paymentMethod === 'credit_card') {
      if (!cardNumber || !cardExpiry || !cardCvc) {
        return NextResponse.json({ error: 'Card details required' }, { status: 400 });
      }
      // Simulate payment delay
      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const shipping = subtotal > 50 ? 0 : 9.99;
    const total = Math.round((subtotal + tax + shipping) * 100) / 100;

    // Create order
    const order = await db.order.create({
      data: {
        userId: token,
        status: 'confirmed',
        total,
        subtotal,
        tax,
        shipping,
        shippingName,
        shippingAddr,
        shippingCity,
        shippingState,
        shippingZip,
        shippingCountry: shippingCountry || 'US',
        paymentMethod,
        paymentStatus: 'paid',
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            productPrice: item.product.price,
            productImage: item.product.image,
            quantity: item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    // Clear cart
    await db.cartItem.deleteMany({ where: { userId: token } });

    // Update stock
    for (const item of cartItems) {
      await db.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}