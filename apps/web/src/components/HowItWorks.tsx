import { Search, Zap, Sparkles, BadgeCheck } from 'lucide-react';

const STEPS = [
  {
    icon: Search,
    title: 'We Find Codes',
    description: 'Our team scours YouTube, TikTok, websites, newsletters, and more to discover the latest promo codes.',
    color: 'text-brand-purple',
    bgColor: 'bg-brand-purple/10',
  },
  {
    icon: BadgeCheck,
    title: 'We Verify Them',
    description: 'Every code is tested and verified. We only show codes with proven success rates from real users.',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
  },
  {
    icon: Zap,
    title: 'Auto-Apply Magic',
    description: 'Install our extension and codes are automatically applied at checkout. No more copy-pasting!',
    color: 'text-brand-teal',
    bgColor: 'bg-brand-teal/10',
  },
  {
    icon: Sparkles,
    title: 'You Save Money!',
    description: "That's it! Pop some tags and keep more money in your pocket. It's really that simple.",
    color: 'text-ticket-gold',
    bgColor: 'bg-ticket-gold/10',
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 bg-dark-surface/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            How ThriftShop Works
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Saving money has never been easier. Here's how we help you become a savings pro.
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {STEPS.map((step, index) => (
            <div key={index} className="relative">
              {/* Connector line */}
              {index < STEPS.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-dark-border to-transparent" />
              )}
              
              <div className="text-center">
                {/* Step number */}
                <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-dark-border text-sm font-bold mb-4">
                  {index + 1}
                </div>
                
                {/* Icon */}
                <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl ${step.bgColor} mb-6`}>
                  <step.icon size={36} className={step.color} />
                </div>
                
                {/* Content */}
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-gray-400">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}



