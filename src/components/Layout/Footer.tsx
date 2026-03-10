'use client'

import { Send } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 py-16 mt-12">
      {/* CONTAINER CHUẨN ĐỒNG BỘ VỚI HEADER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Tăng lên grid-cols-5 để chia đều 5 cột */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12 text-left">
          {/* CỘT 1: THÔNG TIN */}
          <div>
            <h3 className="text-2xl font-serif font-bold text-brand-dark mb-4">
              Anhà
            </h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Worldwide furniture store since 2020.
            </p>
          </div>

          {/* CỘT 2: MENU */}
          <div>
            <h4 className="font-bold text-brand-dark mb-6">Menu</h4>
            <ul className="space-y-4 text-gray-500 text-sm">
              <li className="hover:text-brand-mint cursor-pointer transition-colors">
                Products
              </li>
              <li className="hover:text-brand-mint cursor-pointer transition-colors">
                Rooms
              </li>
              <li className="hover:text-brand-mint cursor-pointer transition-colors">
                Inspirations
              </li>
              <li className="hover:text-brand-mint cursor-pointer transition-colors">
                About Us
              </li>
            </ul>
          </div>

          {/* CỘT 3: ACCOUNT */}
          <div>
            <h4 className="font-bold text-brand-dark mb-6">Account</h4>
            <ul className="space-y-4 text-gray-500 text-sm">
              <li className="hover:text-brand-mint cursor-pointer transition-colors">
                My Account
              </li>
              <li className="hover:text-brand-mint cursor-pointer transition-colors">
                Checkout
              </li>
              <li className="hover:text-brand-mint cursor-pointer transition-colors">
                My Cart
              </li>
            </ul>
          </div>

          {/* CỘT 4: STAY CONNECTED (Đã bổ sung) */}
          <div>
            <h4 className="font-bold text-brand-dark mb-6">Stay Connected</h4>
            <ul className="space-y-4 text-gray-500 text-sm">
              <li className="hover:text-brand-mint cursor-pointer transition-colors">
                Facebook
              </li>
              <li className="hover:text-brand-mint cursor-pointer transition-colors">
                Instagram
              </li>
              <li className="hover:text-brand-mint cursor-pointer transition-colors">
                Twitter
              </li>
            </ul>
          </div>

          {/* CỘT 5: STAY UPDATED */}
          <div>
            <h4 className="font-bold text-brand-dark mb-6">Stay Updated</h4>
            <div className="flex w-full">
              <input
                className="w-full bg-gray-50 px-4 py-2.5 focus:outline-none focus:bg-gray-100 transition-colors text-sm border border-transparent focus:border-gray-200 rounded-l-sm"
                placeholder="Enter your email"
                type="email"
              />
              <button
                aria-label="Subscribe"
                className="bg-brand-mint text-white px-4 py-2.5 hover:bg-brand-mint/90 transition-colors flex items-center justify-center flex-shrink-0 rounded-r-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="mt-16 pt-8 border-t border-gray-100 text-[13px] text-gray-400">
          © 2026 Anhà Living. All Rights Reserved.
        </div>
      </div>
    </footer>
  )
}
