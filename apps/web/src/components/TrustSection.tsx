import Link from 'next/link';

export function TrustSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-dark-surface to-dark-bg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <span className="inline-block bg-emerald-500/20 text-emerald-400 text-sm font-semibold px-4 py-2 rounded-full mb-4">
            🔒 Confiance & Transparence
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Votre vie privée,
            <br />
            <span className="text-emerald-400">notre priorité</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Nous croyons en la transparence totale. Voici exactement ce que nous faisons 
            et ce que nous ne faisons PAS.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* What we DO */}
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-emerald-400 mb-6 flex items-center gap-3">
              <span className="text-3xl">✅</span>
              Ce que nous faisons
            </h3>
            <ul className="space-y-4">
              {[
                'Détecter les champs de code promo uniquement',
                'Afficher les meilleurs codes disponibles',
                'Collecter des statistiques anonymes de succès/échec',
                'Être transparents sur nos liens affiliés',
                'Respecter le RGPD et toutes les lois européennes',
                'Permettre la suppression de vos données à tout moment',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-300">
                  <span className="text-emerald-400 mt-1">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* What we DON'T */}
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-red-400 mb-6 flex items-center gap-3">
              <span className="text-3xl">🚫</span>
              Ce que nous ne faisons JAMAIS
            </h3>
            <ul className="space-y-4">
              {[
                'Lire vos mots de passe ou identifiants',
                'Accéder à vos informations bancaires',
                'Collecter votre historique de navigation',
                'Vendre vos données personnelles',
                'Afficher des publicités',
                'Suivre vos activités sur d\'autres sites',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-300">
                  <span className="text-red-400 mt-1">✗</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Certifications / Trust badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {[
            { icon: '🇪🇺', title: 'RGPD Compliant', desc: 'Données en Europe' },
            { icon: '🔐', title: 'SSL Encryption', desc: 'Connexion sécurisée' },
            { icon: '👁️', title: 'Open Source', desc: 'Code vérifiable' },
            { icon: '🛡️', title: 'No Ads Ever', desc: 'Zéro publicité' },
          ].map((badge, i) => (
            <div key={i} className="bg-dark-surface border border-dark-border rounded-xl p-6 text-center">
              <div className="text-4xl mb-3">{badge.icon}</div>
              <div className="font-semibold mb-1">{badge.title}</div>
              <div className="text-sm text-gray-500">{badge.desc}</div>
            </div>
          ))}
        </div>

        {/* Our business model */}
        <div className="bg-dark-surface border border-dark-border rounded-2xl p-8 max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold mb-6 text-center">
            💰 Comment ThriftShop gagne de l'argent?
          </h3>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="w-16 h-16 bg-brand-purple/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🤝</span>
              </div>
              <h4 className="font-semibold mb-2">Commissions d'affiliation</h4>
              <p className="text-sm text-gray-400">
                Certains marchands nous versent une commission quand vous achetez via notre lien. 
                Ça ne vous coûte rien de plus!
              </p>
            </div>
            <div>
              <div className="w-16 h-16 bg-brand-purple/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📊</span>
              </div>
              <h4 className="font-semibold mb-2">Données agrégées</h4>
              <p className="text-sm text-gray-400">
                Nous partageons des tendances anonymisées avec les marchands (ex: "20% des codes 
                échouent sur votre site").
              </p>
            </div>
            <div>
              <div className="w-16 h-16 bg-brand-purple/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">⭐</span>
              </div>
              <h4 className="font-semibold mb-2">Premium (bientôt)</h4>
              <p className="text-sm text-gray-400">
                Une version Pro avec des codes exclusifs et des alertes personnalisées. 
                La version gratuite restera toujours gratuite!
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Link
            href="/transparency"
            className="inline-flex items-center gap-2 text-brand-purple hover:text-brand-purple/80 font-semibold"
          >
            <span>En savoir plus sur notre transparence</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
























