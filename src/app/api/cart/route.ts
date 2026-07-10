import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ cart: [], subtotal: 0 });
    }

    const cartItems = await db.cartItem.findMany({
      where: { userId: token },
      include: { product: { include: { category: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    return NextResponse.json({ cart: cartItems, subtotal });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { action, productId, quantity } = await request.json();

    if (action === 'add') {
      const existing = await db.cartItem.findFirst({
        where: { userId: token, productId },
      });
      if (existing) {
        const updated = await db.cartItem.update({
          where: { id: existing.id },
          data: { quantity: existing.quantity + (quantity || 1) },
          include: { product: true },
        });
        return NextResponse.json({ cartItem: updated });
      }
      const cartItem = await db.cartItem.create({
        data: { userId: token, productId, quantity: quantity || 1 },
        include: { product: true },
      });
      return NextResponse.json({ cartItem });
    }

    if (action === 'update') {
      const cartItem = await db.cartItem.update({
        where: { id: productId },
        data: { quantity },
        include: { product: true },
      });
      return NextResponse.json({ cartItem });
    }

    if (action === 'remove') {
      await db.cartItem.delete({ where: { id: productId } });
      return NextResponse.json({ success: true });
    }

    if (action === 'clear') {
      await db.cartItem.deleteMany({ where: { userId: token } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}