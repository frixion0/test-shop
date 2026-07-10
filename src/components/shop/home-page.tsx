'use client';

import { useShopStore } from '@/store/shop-store';
import { useQuery } from '@tanstack/react-query';
import {
  Star,
  ChevronRight,
  Zap,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';

interface Product {
  id: string;
  name: string;
  price: number;
  comparePrice: number | null;
  image: string;
  rating: number;
  reviewCount: number;
  featured: boolean;
  stock: number;
  category: { id: string; name: string; slug: string };
}

function ProductCard({ product, onSelect }: { product: Product; onSelect: () => void }) {
  const { addToCart, user, navigate } = useShopStore();
  const [adding, setAdding] = useState(false);

  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      navigate('auth');
      return;
    }
    setAdding(true);
    await addToCart(product.id);
    setAdding(false);
  };

  return (
    <Card
      className="group cursor-pointer border hover:shadow-lg transition-all duration-300 overflow-hidden"
      onClick={onSelect}
    >
      <div className="relative aspect-square overflow-hidden bg-zinc-100">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {discount > 0 && (
          <Badge className="absolute top-2 left-2 bg-red-500 text-white text-xs">
            -{discount}%
          </Badge>
        )}
        {product.stock < 10 && (
          <Badge className="absolute top-2 right-2 bg-amber-500 text-white text-xs">
            Only {product.stock} left
          </Badge>
        )}
      </div>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground mb-1">{product.category.name}</p>
        <h3 className="font-medium text-sm leading-tight line-clamp-2 mb-2 group-hover:text-amber-700 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center gap-1 mb-2">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-medium">{product.rating}</span>
          <span className="text-xs text-muted-foreground">({product.reviewCount.toLocaleString()})</span>
        </div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-bold">${product.price.toFixed(2)}</span>
          {product.comparePrice && (
            <span className="text-sm text-muted-foreground line-through">
              ${product.comparePrice.toFixed(2)}
            </span>
          )}
        </div>
        <Button
          size="sm"
          className="w-full bg-zinc-900 hover:bg-zinc-800 text-white"
          onClick={handleAddToCart}
          disabled={adding || product.stock === 0}
        >
          {product.stock === 0 ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
        </Button>
      </CardContent>
    </Card>
  );
}

function ProductGrid({ products, onSelect, loading }: { products: Product[]; onSelect: (id: string) => void; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <Skeleton className="aspect-square" />
            <div className="p-4 space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-8 w-full" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-lg text-muted-foreground">No products found</p>
        <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onSelect={() => onSelect(product.id)} />
      ))}
    </div>
  );
}

export function HomePage() {
  const { navigate, searchQuery, selectedCategory, setSelectedCategory, sortBy, setSortBy } =
    useShopStore();

  const { data, isLoading } = useQuery({
    queryKey: ['products', searchQuery, selectedCategory, sortBy],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategory) params.set('category', selectedCategory);
      if (sortBy) params.set('sort', sortBy);
      const res = await fetch(`/api/products?${params}`);
      return res.json();
    },
  });

  const { data: featuredData } = useQuery({
    queryKey: ['featured'],
    queryFn: async () => {
      const res = await fetch('/api/products?featured=true&limit=6');
      return res.json();
    },
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await fetch('/api/products?limit=100');
      const json = await res.json();
      const cats = new Map<string, { name: string; slug: string }>();
      json.products?.forEach((p: Product) => {
        cats.set(p.category.slug, { name: p.category.name, slug: p.category.slug });
      });
      return Array.from(cats.values());
    },
  });

  const products: Product[] = data?.products || [];
  const featuredProducts: Product[] = featuredData?.products || [];
  const categories = categoriesData || [];
  const isSearching = searchQuery || selectedCategory;

  return (
    <main className="min-h-screen">
      {/* Hero banner - only show when not searching */}
      {!isSearching && (
        <section className="bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 text-white">
          <div className="max-w-7xl mx-auto px-4 py-12 md:py-20">
            <div className="max-w-2xl">
              <Badge variant="secondary" className="bg-amber-500/20 text-amber-400 border-amber-500/30 mb-4">
                <Zap className="h-3 w-3 mr-1" />
                Hot Deals This Week
              </Badge>
              <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">
                Discover Amazing Products at Unbeatable Prices
              </h1>
              <p className="text-zinc-300 text-lg mb-6">
                Shop from thousands of products with fast, free delivery and easy returns.
              </p>
              <Button
                size="lg"
                className="bg-amber-500 hover:bg-amber-600 text-black font-semibold"
                onClick={() => document.getElementById('featured-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Shop Now <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Category pills - only show when not searching */}
        {!isSearching && (
          <section className="mb-8">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <Button
                variant={selectedCategory === null ? 'default' : 'outline'}
                size="sm"
                className="shrink-0"
                onClick={() => setSelectedCategory(null)}
              >
                All
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.slug}
                  variant={selectedCategory === cat.slug ? 'default' : 'outline'}
                  size="sm"
                  className="shrink-0"
                  onClick={() => setSelectedCategory(cat.slug)}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          </section>
        )}

        {/* Featured section - only show when not searching */}
        {!isSearching && featuredProducts.length > 0 && (
          <section id="featured-section" className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-amber-600" />
                <h2 className="text-xl font-bold">Featured Products</h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-amber-600"
                onClick={() => setSelectedCategory(null)}
              >
                View All <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {featuredProducts.map((product: Product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={() => navigate('product', product.id)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Search/Filter bar */}
        {isSearching && (
          <section className="mb-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {searchQuery ? `Results for "${searchQuery}"` : selectedCategory}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {data?.pagination?.total || 0} products found
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-sm border rounded-md px-3 py-1.5 bg-background"
                >
                  <option value="createdAt">Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="reviews">Most Reviews</option>
                </select>
                {(searchQuery || selectedCategory) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedCategory(null);
                      useShopStore.getState().setSearchQuery('');
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Category pills when searching */}
        {isSearching && (
          <section className="mb-6">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <Button
                variant={selectedCategory === null ? 'default' : 'outline'}
                size="sm"
                className="shrink-0"
                onClick={() => setSelectedCategory(null)}
              >
                All
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.slug}
                  variant={selectedCategory === cat.slug ? 'default' : 'outline'}
                  size="sm"
                  className="shrink-0"
                  onClick={() => setSelectedCategory(cat.slug)}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          </section>
        )}

        {/* All products */}
        <section>
          {!isSearching && (
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">All Products</h2>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-sm border rounded-md px-3 py-1.5 bg-background"
              >
                <option value="createdAt">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="reviews">Most Reviews</option>
              </select>
            </div>
          )}
          <ProductGrid
            products={isSearching ? products : products}
            onSelect={(id) => navigate('product', id)}
            loading={isLoading}
          />
        </section>
      </div>
    </main>
  );
}