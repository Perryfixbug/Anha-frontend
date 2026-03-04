import { Container } from '@/components/Layout'

/**
 * Example Shop Page
 * Demonstrates proper usage of the Container component
 * and responsive layout patterns
 */
export default function ShopPage() {
  const sampleProducts = [
    {
      id: 1,
      name: 'Modern Sofa',
      price: '$1,299',
      image: '/placeholder-sofa.jpg',
    },
    {
      id: 2,
      name: 'Dining Chair',
      price: '$299',
      image: '/placeholder-chair.jpg',
    },
    {
      id: 3,
      name: 'Coffee Table',
      price: '$499',
      image: '/placeholder-table.jpg',
    },
    {
      id: 4,
      name: 'Side Table',
      price: '$199',
      image: '/placeholder-side-table.jpg',
    },
  ]

  return (
    <div className="bg-white">
      {/* Hero Section with Large Container */}
      <Container className="py-16" size="xl">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 md:text-5xl">
            Shop Our Collection
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Discover beautifully crafted furniture for your home
          </p>
        </div>
      </Container>

      {/* Filters Section */}
      <Container className="py-8 border-b border-gray-200" size="lg">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-2">
            <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50">
              All Products
            </button>
            <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50">
              Sofas
            </button>
            <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50">
              Chairs
            </button>
          </div>
          <select className="rounded-lg border border-gray-300 px-4 py-2 text-sm">
            <option>Sort by: Newest</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
            <option>Best Sellers</option>
          </select>
        </div>
      </Container>

      {/* Products Grid */}
      <Container className="py-12" size="lg">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {sampleProducts.map((product) => (
            <div
              key={product.id}
              className="group overflow-hidden rounded-lg border border-gray-200 transition-shadow hover:shadow-lg"
            >
              <div className="aspect-square w-full overflow-hidden bg-gray-100">
                <div className="flex h-full items-center justify-center text-gray-400">
                  Product Image
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900">{product.name}</h3>
                <p className="mt-2 text-lg font-bold text-gray-900">
                  {product.price}
                </p>
                <button className="mt-4 w-full rounded-lg bg-gray-900 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800">
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </Container>

      {/* Info Section with Smaller Container */}
      <Container className="py-12 text-center" size="md">
        <h2 className="text-2xl font-bold text-gray-900">Why Choose Us?</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <h3 className="font-semibold text-gray-900">Free Shipping</h3>
            <p className="mt-2 text-sm text-gray-600">On orders over $500</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Easy Returns</h3>
            <p className="mt-2 text-sm text-gray-600">
              30-day return guarantee
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Quality Assured</h3>
            <p className="mt-2 text-sm text-gray-600">
              Premium materials & craftsmanship
            </p>
          </div>
        </div>
      </Container>
    </div>
  )
}
