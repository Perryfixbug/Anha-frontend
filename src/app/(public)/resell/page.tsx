import {
  BadgeCheck,
  Camera,
  ClipboardCheck,
  Headphones,
  PackageCheck,
  ShieldCheck,
  Truck,
  Trophy,
} from 'lucide-react'
import Link from 'next/link'

import { ROUTES } from '@/constants/routes'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

const heroImage =
  'https://res.cloudinary.com/djzmxvnvw/image/upload/v1779600259/resell.png'

const processItems = [
  {
    description: 'Send photos and basic details',
    icon: Camera,
    title: 'Submit item',
  },
  {
    description: 'We review quality and condition',
    icon: ClipboardCheck,
    title: 'Get grading',
  },
  {
    description: 'Approved items receive a fair offer',
    icon: BadgeCheck,
    title: 'Receive offer',
  },
  {
    description: 'We arrange pickup after confirmation',
    icon: Truck,
    title: 'Schedule pickup',
  },
]

const benefits = [
  {
    description: 'crafted from top materials',
    icon: Trophy,
    title: 'High Quality',
  },
  {
    description: 'Over 2 years',
    icon: ShieldCheck,
    title: 'Warranty Protection',
  },
  {
    description: 'Order over 150 $',
    icon: PackageCheck,
    title: 'Free Shipping',
  },
  {
    description: 'Dedicated support',
    icon: Headphones,
    title: '24 / 7 Support',
  },
]

export default function ResellPage() {
  return (
    <main className="bg-white">
      <section className="relative min-h-[640px] w-full overflow-hidden lg:min-h-[720px]">
        <img
          alt="Styled living room with sofas and shelves"
          className="absolute inset-0 h-full w-full object-cover"
          src={optimizeCloudinaryUrl(heroImage)}
        />
        <div className="absolute inset-0 bg-black/35" />

        <div className="relative z-10 flex min-h-[640px] items-center justify-center px-4 text-center lg:min-h-[720px]">
          <div>
            <h1 className="font-serif text-4xl font-normal text-white md:text-5xl">
              Resell Your Furnitures
            </h1>
            <Link
              className="mt-6 inline-flex border-2 border-brand-mint px-8 py-3 text-lg font-black text-brand-mint transition hover:bg-brand-mint hover:text-white"
              href={ROUTES.RESELL_SUBMIT}
            >
              Submit Request
            </Link>
          </div>
        </div>
      </section>

      <section className="w-full bg-[linear-gradient(to_right,#FDF4E8_48%,#FCF8F3_48%)] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-serif text-2xl font-bold text-brand-dark">
            Our Grading Process
          </h2>

          <div className="mt-8 grid gap-8 md:grid-cols-4">
            {processItems.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex items-center gap-4">
                  <Icon className="h-10 w-10 shrink-0 text-brand-dark stroke-[1.5px]" />
                  <div>
                    <h3 className="text-base font-bold text-brand-dark">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-brand-gray">
                      {item.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-brand-mint">
            Circular furniture
          </p>
          <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-brand-dark">
            Give well-loved furniture a second home.
          </h2>
          <p className="mt-5 text-base leading-8 text-brand-gray">
            Share photos, size, material and condition. Our team will review the
            item, grade it, and contact you with the next step if it fits Anhà
            resale standards.
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {benefits.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex items-center gap-4">
                  <Icon className="h-9 w-9 shrink-0 text-brand-dark stroke-[1.5px]" />
                  <div>
                    <h3 className="font-bold text-brand-dark">{item.title}</h3>
                    <p className="mt-1 text-sm text-brand-gray">
                      {item.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}
