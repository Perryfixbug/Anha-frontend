my-ecommerce-app/
├── src/                    # Source code chính
│   ├── app/                # App Router (pages + layouts)
│   │   ├── (auth)/         # Route groups (không ảnh hưởng URL)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   ├── (public)/         # E-commerce routes
│   │   │   ├── cart/
│   │   │   │   └── page.tsx
│   │   │   ├── products/
│   │   │   │   ├── [id]/page.tsx
│   │   │   │   └── page.tsx
│   │   │   └── checkout/
│   │   ├── dashboard/      # Admin panel
│   │   ├── layout.tsx      # Root layout (global)
│   │   ├── page.tsx        # Home page (/)
│   │   ├── globals.css     # Tailwind global styles
│   │   └── loading.tsx     # Global loading UI
│   ├── components/         # Reusable UI components
│   │   ├── ui/             # Shadcn/Radix primitives (Button, Input...)
│   │   ├── layout/         # Header, Footer, Sidebar
│   │   ├── product/        # ProductCard, ProductList
│   │   ├── cart/           # CartItem, CartSummary
│   │   └── forms/          # Auth forms, Checkout form
│   ├── lib/                # Utilities & config
│   │   ├── api/            # API calls (products, orders)
│   │   ├── auth.ts         # NextAuth/JWT config
│   │   ├── utils.ts        # cn(), toast helpers
│   │   └── validation.ts   # Zod schemas
│   ├── hooks/              # Custom React hooks
│   │   ├── useCart.ts
│   │   └── useProducts.ts  # TanStack Query/SWR
│   └── types/              # TypeScript definitions
│       └── index.ts        # Product, Order, User types
├── public/                 # Static assets
│   ├── images/
│   └── favicon.ico
├── .env.local              # API keys, NEXT_PUBLIC_API_URL
├── .eslintrc.json          # ESLint + Prettier
├── tailwind.config.ts      # Tailwind config
├── tsconfig.json           # TypeScript strict
├── next.config.js          # Image optimization, env
├── package.json            # Dependencies (pnpm optimal)
└── turbo.json              # Monorepo (optional)
