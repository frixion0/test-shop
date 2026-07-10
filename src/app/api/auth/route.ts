import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import * as crypto from 'crypto';

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export async function POST(request: NextRequest) {
  try {
    const { action, email, password, name } = await request.json();

    if (action === 'login') {
      const user = await db.user.findUnique({ where: { email } });
      if (!user) {
        return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
      }
      const hashedPassword = hashPassword(password);
      if (user.password !== hashedPassword) {
        return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
      }
      const { password: _, ...safeUser } = user;
      return NextResponse.json({ user: safeUser, token: user.id });
    }

    if (action === 'register') {
      const existingUser = await db.user.findUnique({ where: { email } });
      if (existingUser) {
        return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
      }
      const user = await db.user.create({
        data: {
          email,
          name: name || email.split('@')[0],
          password: hashPassword(password),
        },
      });
      const { password: _, ...safeUser } = user;
      return NextResponse.json({ user: safeUser, token: user.id });
    }

    if (action === 'me') {
      const token = request.headers.get('Authorization')?.replace('Bearer ', '');
      if (!token) {
        return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
      }
      const user = await db.user.findUnique({
        where: { id: token },
        select: { id: true, email: true, name: true, phone: true, address: true, city: true, state: true, zipCode: true, country: true },
      });
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      return NextResponse.json({ user });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}