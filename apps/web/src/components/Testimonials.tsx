'use client';

import Link from 'next/link';

export function Testimonials() {
  return (
    <section className="py-24 overflow-hidden">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <span className="inline-block bg-pink-500/20 text-pink-400 text-sm font-semibold px-4 py-2 rounded-full mb-4">
            💬 Communauté
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Rejoignez les premiers
            <br />
            <span className="text-pink-400">utilisateurs</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            ThriftShop est un projet tout neuf! Soyez parmi les premiers à l'essayer 
            et aidez-nous à l'améliorer.
          </p>
        </div>

        {/* Why use ThriftShop */}
        <div className="bg-dark-surface border border-dark-border rounded-2xl p-8 mb-12">
          <h3 className="text-2xl font-bold mb-6 text-center">
            🎯 Pourquoi ThriftShop ?
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-brand-purple/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🆓</span>
              </div>
              <h4 className="font-semibold mb-2">100% Gratuit</h4>
              <p className="text-sm text-gray-400">
                Pas de publicités, pas d'abonnement, pas de frais cachés
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-brand-purple/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🔒</span>
              </div>
              <h4 className="font-semibold mb-2">Respect de la Vie Privée</h4>
              <p className="text-sm text-gray-400">
                Aucune donnée personnelle collectée ni vendue
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-brand-purple/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">💡</span>
              </div>
              <h4 className="font-semibold mb-2">Aidez-nous à grandir</h4>
              <p className="text-sm text-gray-400">
                Vos retours améliorent l'app pour tout le monde
              </p>
            </div>
          </div>
        </div>

        {/* Call to action */}
        <div className="bg-gradient-to-r from-brand-purple/20 to-pink-500/20 border border-brand-purple/30 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">
            Soyez le premier à nous donner votre avis!
          </h3>
          <p className="text-gray-400 mb-6">
            Installez l'extension, testez-la, et dites-nous ce que vous en pensez. 
            Vos retours sont précieux!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="#extension"
              className="inline-flex items-center justify-center gap-2 bg-brand-purple hover:bg-brand-purple/90 text-white font-bold px-8 py-4 rounded-xl transition-all hover:scale-105"
            >
              <span>🧩</span>
              <span>Installer l'Extension</span>
            </Link>
            <a
              href="mailto:contact@qalamsoftware.fr?subject=Feedback ThriftShop"
              className="inline-flex items-center justify-center gap-2 bg-dark-surface hover:bg-dark-bg border border-dark-border text-white font-semibold px-8 py-4 rounded-xl transition-all"
            >
              <span>✉️</span>
              <span>Envoyer un Feedback</span>
            </a>
          </div>
        </div>

        {/* Future testimonials placeholder */}
        <div className="mt-12 text-center">
          <p className="text-gray-500 text-sm">
            Les témoignages de vrais utilisateurs apparaîtront ici une fois que nous aurons 
            des retours authentiques. Pas de faux avis chez ThriftShop! 🤝
          </p>
        </div>
      </div>
    </section>
  );
}
