const STATS = [
  { value: '€2.5M+', label: 'Saved by users', icon: '💰' },
  { value: '10,000+', label: 'Active codes', icon: '🎫' },
  { value: '5,000+', label: 'European stores', icon: '🏪' },
  { value: '92%', label: 'Success rate', icon: '✅' },
];

export function Stats() {
  return (
    <section className="py-12 border-y border-dark-border bg-dark-surface/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-3xl md:text-4xl font-bold gradient-text mb-1">
                {stat.value}
              </div>
              <div className="text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


