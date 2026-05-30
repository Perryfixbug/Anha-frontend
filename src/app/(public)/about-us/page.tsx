import {
  Armchair,
  BadgeCheck,
  Facebook,
  Instagram,
  Leaf,
  Lightbulb,
  Mail,
  PackageCheck,
  Recycle,
  ShieldCheck,
  Sofa,
  Twitter,
} from 'lucide-react'
import Link from 'next/link'

import { ROUTES } from '@/constants/routes'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

const heroImage =
  'https://res.cloudinary.com/djzmxvnvw/image/upload/v1779600259/resell.png'

const storyImage =
  'https://res.cloudinary.com/djzmxvnvw/image/upload/v1779600259/resell.png'

const contactEmail =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'anhafurni@gmail.com'

const socialLinks = [
  {
    href: process.env.NEXT_PUBLIC_FACEBOOK_URL || '#',
    icon: Facebook,
    label: 'Facebook',
  },
  {
    href: process.env.NEXT_PUBLIC_INSTAGRAM_URL || '#',
    icon: Instagram,
    label: 'Instagram',
  },
  {
    href: process.env.NEXT_PUBLIC_TWITTER_URL || '#',
    icon: Twitter,
    label: 'Twitter',
  },
]

const values = [
  {
    description:
      'Pieces are selected to feel calm, useful and easy to live with.',
    icon: Lightbulb,
    title: 'Thoughtful design',
  },
  {
    description:
      'Clear product details, practical materials and honest pricing.',
    icon: BadgeCheck,
    title: 'Honest materials',
  },
  {
    description:
      'Furniture should support real routines, not just look good once.',
    icon: Sofa,
    title: 'Everyday comfort',
  },
  {
    description:
      'Resell and trade-in help extend the life of well-loved furniture.',
    icon: Recycle,
    title: 'Responsible reuse',
  },
]

const services = [
  {
    description:
      'Browse curated furniture for living rooms, bedrooms, dining spaces and work corners.',
    icon: Armchair,
    title: 'Furniture store',
  },
  {
    description:
      'See complete looks and product combinations that make styling simpler.',
    icon: PackageCheck,
    title: 'Room sets',
  },
  {
    description:
      'Read practical inspiration and tips before choosing pieces for your home.',
    icon: Leaf,
    title: 'Inspiration',
  },
  {
    description: 'Sell used furniture or trade it in when your space changes.',
    icon: ShieldCheck,
    title: 'Resell & trade-in',
  },
]

export default function AboutUsPage() {
  return (
    <main className="bg-white">
      <section className="relative min-h-[560px] overflow-hidden">
        <img
          alt="Warm living room with layered furniture and decor"
          className="absolute inset-0 h-full w-full object-cover"
          src={optimizeCloudinaryUrl(heroImage)}
        />
        <div className="absolute inset-0 bg-black/35" />

        <div className="relative z-10 mx-auto flex min-h-[560px] max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-black uppercase tracking-[0.24em] text-brand-mint">
              About Anhà
            </p>
            <h1 className="mt-5 font-serif text-5xl font-normal leading-tight text-white md:text-6xl">
              Furniture for calmer, warmer everyday living.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/85">
              Anhà helps modern homes feel more considered, practical and
              personal through furniture, room ideas and circular resale.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-brand-mint">
            Our story
          </p>
          <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-brand-dark">
            A home should feel easy to return to.
          </h2>
        </div>

        <div className="space-y-6 text-base leading-8 text-brand-gray">
          <p>
            Anhà was built around a simple idea: choosing furniture should feel
            clear, inspiring and grounded in real life. We focus on pieces that
            work across everyday routines, changing spaces and different ways of
            living.
          </p>
          <p>
            From individual products to complete room sets, our goal is to make
            the home feel warmer without making the process complicated.
          </p>
        </div>
      </section>

      <section className="bg-[linear-gradient(to_right,#FDF4E8_50%,#FCF8F3_50%)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-4">
            {values.map((item) => {
              const Icon = item.icon
              return (
                <article
                  key={item.title}
                  className="rounded-md bg-white p-6 shadow-sm"
                >
                  <Icon className="h-9 w-9 text-brand-mint stroke-[1.6px]" />
                  <h3 className="mt-5 text-lg font-black text-brand-dark">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-brand-gray">
                    {item.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="overflow-hidden rounded-md">
          <img
            alt="Comfortable living room arranged with sofas and shelves"
            className="h-full min-h-[460px] w-full object-cover"
            src={storyImage}
          />
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-brand-mint">
            What we do
          </p>
          <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-brand-dark">
            Products, ideas and second chances for furniture.
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {services.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex gap-4">
                  <Icon className="mt-1 h-7 w-7 shrink-0 text-brand-dark stroke-[1.5px]" />
                  <div>
                    <h3 className="font-black text-brand-dark">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-brand-gray">
                      {item.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-md bg-brand-dark px-8 py-12 text-center md:px-12">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-brand-mint">
            Start with a room you love
          </p>
          <h2 className="mx-auto mt-4 max-w-3xl font-serif text-4xl font-bold leading-tight text-white">
            Explore furniture, room sets or give your old pieces a new path.
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              className="rounded-md bg-brand-mint px-6 py-3 text-sm font-black text-white transition hover:bg-brand-mint/90"
              href={ROUTES.PRODUCTS}
            >
              Explore products
            </Link>
            <Link
              className="rounded-md border border-white/30 px-6 py-3 text-sm font-black text-white transition hover:bg-white hover:text-brand-dark"
              href={ROUTES.ROOMS}
            >
              View room sets
            </Link>
            <Link
              className="rounded-md border border-white/30 px-6 py-3 text-sm font-black text-white transition hover:bg-white hover:text-brand-dark"
              href={ROUTES.RESELL}
            >
              Resell furniture
            </Link>
          </div>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 border-t border-white/10 pt-8 sm:flex-row">
            <a
              className="inline-flex items-center gap-2 text-sm font-black text-white transition hover:text-brand-mint"
              href={`mailto:${contactEmail}`}
            >
              <Mail className="h-4 w-4" />
              {contactEmail}
            </a>

            <div className="flex items-center gap-3">
              {socialLinks.map((item) => {
                const Icon = item.icon
                return (
                  <a
                    key={item.label}
                    aria-label={item.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-brand-mint hover:bg-brand-mint hover:text-white"
                    href={item.href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
