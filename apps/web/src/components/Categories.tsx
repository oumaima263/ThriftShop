import Link from 'next/link';

const CATEGORIES = [
  { name: 'Fashion', icon: '👗', slug: 'fashion', count: 2500, color: 'from-pink-500 to-rose-500' },
  { name: 'Electronics', icon: '📱', slug: 'electronics', count: 1800, color: 'from-blue-500 to-cyan-500' },
  { name: 'Food & Delivery', icon: '🍕', slug: 'food', count: 950, color: 'from-orange-500 to-amber-500' },
  { name: 'Travel', icon: '✈️', slug: 'travel', count: 620, color: 'from-sky-500 to-indigo-500' },
  { name: 'Beauty', icon: '💄', slug: 'beauty', count: 890, color: 'from-purple-500 to-pink-500' },
  { name: 'Sports', icon: '⚽', slug: 'sports', count: 540, color: 'from-green-500 to-emerald-500' },
  { name: 'Home & Garden', icon: '🏠', slug: 'home', count: 720, color: 'from-teal-500 to-cyan-500' },
  { name: 'Gaming', icon: '🎮', slug: 'gaming', count: 430, color: 'from-violet-500 to-purple-500' },
];

export function Categories() {
  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Browse by Category
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Find codes for your favorite stores across all categories
          </p>
        </div>

        {/* Categories grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map((category, index) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="card p-6 text-center group hover:scale-105 transition-all stagger-item"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${category.color} mb-4 group-hover:scale-110 transition-transform`}>
                <span className="text-3xl">{category.icon}</span>
              </div>
              <h3 className="font-semibold text-lg mb-1">{category.name}</h3>
              <p className="text-sm text-gray-500">{category.count.toLocaleString()} codes</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}



