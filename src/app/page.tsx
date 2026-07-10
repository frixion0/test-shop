'use client';

import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { Header } from '@/components/shop/header';
import { Footer } from '@/components/shop/footer';
import { HomePage } from '@/components/shop/home-page';
import { ProductDetailPage } from '@/components/shop/product-detail';
import { CartPage } from '@/components/shop/cart-page';
import { CheckoutPage } from '@/components/shop/checkout-page';
import { OrdersPage } from '@/components/shop/orders-page';
import { AuthPage } from '@/components/shop/auth-page';
import { useShopStore } from '@/store/shop-store';
import { AnimatePresence, motion } from 'framer-motion';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      retry: 1,
    },
  },
});

function PageRouter() {
  const { currentPage, fetchCart, user } = useShopStore();

  useEffect(() => {
    if (user) {
      fetchCart();
    }
  }, [user, fetchCart]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentPage + (useShopStore.getState().selectedProductId || '')}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
      >
        {currentPage === 'home' && <HomePage />}
        {currentPage === 'product' && <ProductDetailPage />}
        {currentPage === 'cart' && <CartPage />}
        {currentPage === 'checkout' && <CheckoutPage />}
        {currentPage === 'orders' && <OrdersPage />}
        {currentPage === 'auth' && <AuthPage />}
      </motion.div>
    </AnimatePresence>
  );
}

export default function ShopPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <PageRouter />
        <Footer />
        <Toaster position="bottom-right" richColors />
      </div>
    </QueryClientProvider>
  );
}