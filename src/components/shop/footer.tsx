'use client';

import { useShopStore } from '@/store/shop-store';

export function Footer() {
  const { navigate } = useShopStore();

  return (
    <footer className="mt-auto border-t bg-zinc-900 text-white">
      {/* Back to top button area */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="w-full py-3 bg-zinc-800 text-sm hover:bg-zinc-700 transition-colors text-center"
      >
        Back to top
      </button>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold text-sm mb-3 text-zinc-300">Get to Know Us</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><button className="hover:text-white transition-colors">About test Shop</button></li>
              <li><button className="hover:text-white transition-colors">Careers</button></li>
              <li><button className="hover:text-white transition-colors">Press Releases</button></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-sm mb-3 text-zinc-300">Make Money with Us</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><button className="hover:text-white transition-colors">Sell products</button></li>
              <li><button className="hover:text-white transition-colors">Become an Affiliate</button></li>
              <li><button className="hover:text-white transition-colors">Advertise</button></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-sm mb-3 text-zinc-300">Customer Service</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><button onClick={() => navigate('orders')} className="hover:text-white transition-colors">Your Orders</button></li>
              <li><button className="hover:text-white transition-colors">Returns & Replacements</button></li>
              <li><button className="hover:text-white transition-colors">Shipping Info</button></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-sm mb-3 text-zinc-300">Let Us Help You</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><button className="hover:text-white transition-colors">Help Center</button></li>
              <li><button className="hover:text-white transition-colors">Account Settings</button></li>
              <li><button className="hover:text-white transition-colors">Contact Us</button></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-amber-500 rounded flex items-center justify-center">
              <span className="text-xs font-bold text-black">tS</span>
            </div>
            <span className="text-sm text-zinc-400">
              &copy; {new Date().getFullYear()} test Shop. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-zinc-500">
            <button className="hover:text-white transition-colors">Privacy</button>
            <button className="hover:text-white transition-colors">Terms</button>
            <button className="hover:text-white transition-colors">Cookies</button>
          </div>
        </div>
      </div>
    </footer>
  );
}