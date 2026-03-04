# Ecommerce Furniture Layout Components

This directory contains the base layout components for the ecommerce furniture website.

## Components

### 1. **Header** (`Header.tsx`)
A responsive header component with:
- Logo (branding)
- Navigation links (Home, Shop, About, Contact)
- Search button (desktop/tablet)
- Shopping cart with item counter
- User avatar/account button
- Mobile hamburger menu with collapsible navigation

**Usage:**
```tsx
import { Header } from '@/components/layout';

<Header 
  onCartClick={() => handleCart()} 
  onUserClick={() => handleUser()} 
/>
```

**Props:**
- `onCartClick?: () => void` - Callback when cart button is clicked
- `onUserClick?: () => void` - Callback when user button is clicked

### 2. **Footer** (`Footer.tsx`)
A comprehensive footer with:
- Newsletter subscription form with email validation
- 4 column layout (Shop, Company, Support, Legal)
- Social media links
- Copyright information
- Responsive grid (2 cols on mobile, 4 cols on desktop)

**Usage:**
```tsx
import { Footer } from '@/components/layout';

<Footer onNewsletterSubmit={(email) => console.log(email)} />
```

**Props:**
- `onNewsletterSubmit?: (email: string) => void` - Callback when user subscribes

### 3. **Container** (`Container.tsx`)
A responsive wrapper component for consistent spacing and max-width:
- Provides responsive padding
- Multiple size options (sm, md, lg, xl, full)
- Consistent gutters across all breakpoints
- Perfect for page content

**Usage:**
```tsx
import { Container } from '@/components/layout';

<Container size="lg" className="py-12">
  <h1>Your Content Here</h1>
</Container>
```

**Props:**
- `children: ReactNode` - Content to wrap
- `size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'` - Max-width breakpoint (default: 'lg')
- `className?: string` - Additional Tailwind classes

**Size Reference:**
- `sm`: max-w-2xl (narrow content)
- `md`: max-w-4xl (default page width)
- `lg`: max-w-6xl (wider layouts)
- `xl`: max-w-7xl (full-width content)
- `full`: no max-width constraint

### 4. **Root Layout** (`app/layout.tsx`)
The main application layout that:
- Sets up the HTML document structure
- Includes metadata for SEO
- Renders Header, main content, and Footer
- Uses flexbox to keep footer at bottom
- Sets default styling (white background)

## Layout Structure

```
HTML
├── BODY (flex, min-h-screen, flex-col)
│   ├── HEADER (sticky, z-40)
│   ├── MAIN (flex-1) - main content area
│   └── FOOTER (border-top)
```

The `flex-1` on main ensures the footer stays at the bottom even with little content.

## Responsive Breakpoints

All components follow Tailwind's breakpoint system:
- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px

## Accessibility Features

- Proper ARIA labels on interactive elements
- Semantic HTML (header, footer, nav, main)
- Keyboard navigation support
- Focus states on buttons
- Proper color contrast ratios

## Example: Full Page Implementation

```tsx
import { Container } from '@/components/layout';

export default function ShopPage() {
  return (
    <Container size="lg" className="py-12">
      <h1 className="text-4xl font-bold">Shop Our Collection</h1>
      <p className="text-gray-600">Browse our premium furniture selection</p>
      
      {/* Your product grid here */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        {/* Products */}
      </div>
    </Container>
  );
}
```

## Customization

### Changing the Logo
Edit the logo text in `Header.tsx`, line ~21:
```tsx
<span className="text-2xl font-bold text-gray-900">Furniture Co</span>
```

### Adding Navigation Links
Update the `navigationLinks` array in `Header.tsx`

### Modifying Footer Columns
Update the `footerColumns` array in `Footer.tsx`

### Color Scheme
All components use Tailwind's color palette. To change colors:
- Update `bg-gray-*` classes
- Update `text-gray-*` classes
- Update `border-gray-*` classes

## Dependencies

- Next.js 14+ (App Router)
- React 18+
- TailwindCSS 3+
- lucide-react (for icons)

## Notes

- All components use "use client" directive for interactivity
- Header and Footer handle their own state management
- Container is a simple presentational component
- All components are TypeScript compatible with proper interfaces
- Icons from lucide-react can be customized or replaced
