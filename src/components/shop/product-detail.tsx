'use client';

import { useShopStore } from '@/store/shop-store';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import {
  Star,
  ShoppingCart,
  ArrowLeft,
  Truck,
  Shield,
  RotateCcw,
  Package,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export function ProductDetailPage() {
  const { selectedProductId, navigate, addToCart, user } = useShopStore();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['product', selectedProductId],
    queryFn: async () => {
      const res = await fetch(`/api/products/${selectedProductId}`);
      if (!res.ok) throw new Error('Product not found');
      return res.json();
    },
    enabled: !!selectedProductId,
  });

  const product = data?.product;

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-48" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <p className="text-lg text-muted-foreground">Product not found</p>
        <Button variant="link" onClick={() => navigate('home')}>
          Back to shop
        </Button>
      </div>
    );
  }

  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  const handleAddToCart = async () => {
    if (!user) {
      navigate('auth');
      return;
    }
    setAdding(true);
    await addToCart(product.id, quantity);
    setAdding(false);
    toast.success('Added to cart!', {
      description: `${quantity}x ${product.name} added to your cart`,
    });
  };

  const handleBuyNow = async () => {
    if (!user) {
      navigate('auth');
      return;
    }
    setAdding(true);
    await addToCart(product.id, quantity);
    setAdding(false);
    navigate('cart');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Button variant="ghost" size="sm" className="h-auto p-0 gap-1" onClick={() => navigate('home')}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <span>/</span>
        <button
          onClick={() => {
            useShopStore.getState().setSelectedCategory(product.category.slug);
            navigate('home');
          }}
          className="hover:text-foreground transition-colors"
        >
          {product.category.name}
        </button>
        <span>/</span>
        <span className="text-foreground truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Product image */}
        <div className="aspect-square rounded-lg overflow-hidden bg-zinc-100">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product info */}
        <div className="space-y-5">
          <div>
            <Badge variant="secondary" className="mb-2">{product.category.name}</Badge>
            <h1 className="text-2xl md:text-3xl font-bold leading-tight">{product.name}</h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(product.rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-zinc-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-sm text-muted-foreground">
              ({product.reviewCount.toLocaleString()} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold">${product.price.toFixed(2)}</span>
            {product.comparePrice && (
              <>
                <span className="text-xl text-muted-foreground line-through">
                  ${product.comparePrice.toFixed(2)}
                </span>
                <Badge className="bg-red-500 text-white">-{discount}% OFF</Badge>
              </>
            )}
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">About this item</h3>
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>
          </div>

          {/* Stock */}
          <div className="text-sm">
            {product.stock > 10 ? (
              <span className="text-green-600 font-medium">In Stock</span>
            ) : product.stock > 0 ? (
              <span className="text-amber-600 font-medium">Only {product.stock} left - order soon</span>
            ) : (
              <span className="text-red-600 font-medium">Out of Stock</span>
            )}
          </div>

          {/* Quantity & Add to cart */}
          <div className="flex items-center gap-3">
            <div className="flex items-center border rounded-md">
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                -
              </Button>
              <span className="w-10 text-center font-medium">{quantity}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
              >
                +
              </Button>
            </div>
            <Button
              size="lg"
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-semibold"
              onClick={handleAddToCart}
              disabled={adding || product.stock === 0}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              {adding ? 'Adding...' : 'Add to Cart'}
            </Button>
          </div>

          <Button
            size="lg"
            className="w-full bg-zinc-900 hover:bg-zinc-800 text-white"
            onClick={handleBuyNow}
            disabled={adding || product.stock === 0}
          >
            Buy Now
          </Button>

          {/* Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {[
              { icon: Truck, label: 'Free Delivery', desc: 'On orders over $50' },
              { icon: RotateCcw, label: 'Easy Returns', desc: '30-day return policy' },
              { icon: Shield, label: 'Secure Payment', desc: '100% protected' },
            ].map(({ icon: Icon, label, desc }) => (
              <Card key={label} className="border-dashed">
                <CardContent className="p-3 flex items-center gap-2">
                  <Icon className="h-4 w-4 text-amber-600 shrink-0" />
                  <div>
                    <p className="text-xs font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}