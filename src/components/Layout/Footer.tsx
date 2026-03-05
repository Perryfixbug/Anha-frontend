'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Mail } from 'lucide-react'

interface FooterColumn {
  title: string
  links: Array<{
    label: string
    href: string
  }>
}

interface FooterProps {
  onNewsletterSubmit?: (email: string) => void
}

export const Footer: React.FC<FooterProps> = ({ onNewsletterSubmit }) => {
  const [email, setEmail] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      onNewsletterSubmit?.(email)
      setEmail('')
      setIsSubmitted(true)
      setTimeout(() => setIsSubmitted(false), 3000)
    }
  }

  const footerColumns: FooterColumn[] = [
    {
      title: 'Shop',
      links: [
        { label: 'All Products', href: '/shop' },
        { label: 'Sofas', href: '/shop/sofas' },
        { label: 'Chairs', href: '/shop/chairs' },
        { label: 'Tables', href: '/shop/tables' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', href: '/about' },
        { label: 'Contact', href: '/contact' },
        { label: 'Blog', href: '/blog' },
        { label: 'Careers', href: '/careers' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'FAQ', href: '/faq' },
        { label: 'Shipping', href: '/shipping' },
        { label: 'Returns', href: '/returns' },
        { label: 'Track Order', href: '/track' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Terms of Service', href: '/terms' },
        { label: 'Cookie Policy', href: '/cookies' },
        { label: 'Accessibility', href: '/accessibility' },
      ],
    },
  ]

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      {/* Newsletter Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-6 border-b border-gray-200 py-12">
          <div className="mx-auto max-w-md">
            <h3 className="text-center text-lg font-semibold text-gray-900">
              Subscribe to Our Newsletter
            </h3>
            <p className="mt-2 text-center text-sm text-gray-600">
              Get exclusive offers and updates on new furniture collections.
            </p>

            <form className="mt-4 flex gap-2" onSubmit={handleNewsletterSubmit}>
              <input
                aria-label="Email for newsletter"
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm placeholder-gray-500 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                placeholder="Enter your email"
                type="email"
                value={email}
                required
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
                type="submit"
              >
                <Mail className="h-4 w-4" />
                <span className="hidden sm:inline">Subscribe</span>
              </button>
            </form>

            {isSubmitted && (
              <p className="mt-3 text-center text-sm text-green-600">
                Thank you for subscribing!
              </p>
            )}
          </div>
        </div>

        {/* Footer Columns */}
        <div className="grid grid-cols-2 gap-6 py-12 sm:grid-cols-4">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h4 className="text-sm font-semibold text-gray-900">
                {column.title}
              </h4>
              <ul className="mt-4 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      className="text-sm text-gray-600 transition-colors hover:text-gray-900"
                      href={link.href}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-gray-200 py-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-gray-600">
              &copy; 2024 Furniture Co. All rights reserved.
            </p>
            <div className="flex gap-6">
              {/* <Link
                className="text-sm text-gray-600 transition-colors hover:text-gray-900"
                href="#"
              >
                Twitter
              </Link>
              <Link
                className="text-sm text-gray-600 transition-colors hover:text-gray-900"
                href="#"
              >
                Facebook
              </Link>
              <Link
                className="text-sm text-gray-600 transition-colors hover:text-gray-900"
                href="#"
              >
                Instagram
              </Link> */}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
