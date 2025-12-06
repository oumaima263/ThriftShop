import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata = {
  title: 'Transparency - ThriftShop',
  description: 'How ThriftShop works and how we make money. Full transparency about our business model.',
};

export default function TransparencyPage() {
  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-4">Transparence</h1>
        <p className="text-xl text-gray-400 mb-12">
          Nous croyons que vous méritez de savoir exactement comment ThriftShop fonctionne.
        </p>

        <div className="space-y-12">
          
          {/* BETA NOTICE */}
          <section className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-amber-400 mb-4 flex items-center gap-3">
              <span className="text-2xl">🚀</span>
              Nous sommes en Beta!
            </h2>
            <p className="text-gray-300">
              ThriftShop vient de lancer. Nous n'avons pas encore des milliers d'utilisateurs 
              ou des millions d'euros économisés à afficher. Nous préférons être honnêtes 
              plutôt que d'inventer des chiffres marketing. Les vraies statistiques apparaîtront 
              ici au fur et à mesure de notre croissance.
            </p>
          </section>

          {/* HOW WE MAKE MONEY */}
          <section>
            <h2 className="text-2xl font-semibold mb-6">💰 Comment nous gagnons de l'argent</h2>
            <div className="bg-dark-surface p-6 rounded-xl border border-dark-border">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                      ✓
                    </div>
                    <div>
                      <h3 className="font-semibold">Commissions d'Affiliation</h3>
                      <p className="text-gray-400 text-sm">
                        Quand vous cliquez certains liens et achetez, nous recevons une 
                        petite commission du marchand.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center text-red-400">
                      ✗
                    </div>
                    <div>
                      <h3 className="font-semibold">Ce qu'on ne fait PAS</h3>
                      <p className="text-gray-400 text-sm">
                        Pas de pubs, pas de vente de données personnelles, 
                        pas d'abonnement caché.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* AFFILIATE BREAKDOWN - HONEST */}
          <section>
            <h2 className="text-2xl font-semibold mb-6">📊 Nos codes (données réelles)</h2>
            <div className="bg-dark-surface p-6 rounded-xl border border-dark-border">
              <p className="text-gray-300 mb-4">
                Actuellement, nous avons un petit nombre de codes pendant notre phase de lancement. 
                Ces chiffres évolueront au fur et à mesure que nous ajoutons des partenariats.
              </p>
              <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-lg">
                <p className="text-amber-400 text-sm">
                  <strong>Note:</strong> Nous préférons afficher "5 codes vérifiés" plutôt que 
                  "50,000+ codes" non vérifiés. La qualité prime sur la quantité.
                </p>
              </div>
            </div>
          </section>

          {/* HOW WE RANK CODES */}
          <section>
            <h2 className="text-2xl font-semibold mb-6">🏆 Comment nous classons les codes</h2>
            <div className="bg-dark-surface p-6 rounded-xl border border-dark-border">
              <p className="text-gray-300 mb-6">
                Les codes sont classés par <strong>qualité et valeur pour vous</strong>, 
                PAS par commission que nous gagnons.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 text-center">
                    <span className="text-2xl font-bold text-brand-purple">40%</span>
                  </div>
                  <div className="flex-1 bg-dark-bg p-4 rounded-lg">
                    <h3 className="font-semibold">Taux de Succès</h3>
                    <p className="text-gray-400 text-sm">Basé sur les retours réels des utilisateurs</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-16 text-center">
                    <span className="text-2xl font-bold text-brand-purple">30%</span>
                  </div>
                  <div className="flex-1 bg-dark-bg p-4 rounded-lg">
                    <h3 className="font-semibold">Valeur de la Réduction</h3>
                    <p className="text-gray-400 text-sm">Plus la réduction est grande, mieux c'est</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-16 text-center">
                    <span className="text-2xl font-bold text-brand-purple">20%</span>
                  </div>
                  <div className="flex-1 bg-dark-bg p-4 rounded-lg">
                    <h3 className="font-semibold">Fraîcheur</h3>
                    <p className="text-gray-400 text-sm">Les codes récents sont privilégiés</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-16 text-center">
                    <span className="text-2xl font-bold text-brand-purple">10%</span>
                  </div>
                  <div className="flex-1 bg-dark-bg p-4 rounded-lg">
                    <h3 className="font-semibold">Exclusivité</h3>
                    <p className="text-gray-400 text-sm">Codes exclusifs de nos partenariats</p>
                  </div>
                </div>
              </div>

              <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-lg mt-6">
                <p className="text-emerald-400 text-sm">
                  <strong>Important:</strong> Le montant de notre commission n'est PAS un facteur 
                  de classement. Un code non-affilié avec 95% de succès sera toujours mieux classé 
                  qu'un code affilié avec 70% de succès.
                </p>
              </div>
            </div>
          </section>

          {/* DATA WE COLLECT */}
          <section>
            <h2 className="text-2xl font-semibold mb-6">📦 Données que nous collectons</h2>
            <div className="bg-dark-surface p-6 rounded-xl border border-dark-border">
              <p className="text-gray-300 mb-6">
                Voici exactement ce que nous collectons et pourquoi:
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-dark-bg rounded-lg">
                  <span className="text-2xl">📊</span>
                  <div>
                    <h4 className="font-semibold">Statistiques anonymisées de codes</h4>
                    <p className="text-gray-400 text-sm">
                      "Le code X a fonctionné 94% du temps" - sans savoir QUI l'a utilisé.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-4 bg-dark-bg rounded-lg">
                  <span className="text-2xl">🏪</span>
                  <div>
                    <h4 className="font-semibold">Tendances marchands (agrégées)</h4>
                    <p className="text-gray-400 text-sm">
                      "30% des codes échouent sur le site Y" - pour aider les marchands 
                      à corriger leurs problèmes.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-lg mt-6">
                <h4 className="font-semibold text-red-400 mb-2">Ce que nous ne collectons JAMAIS:</h4>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>❌ Votre historique de navigation</li>
                  <li>❌ Vos achats ou montants</li>
                  <li>❌ Vos informations personnelles identifiables</li>
                  <li>❌ Vos mots de passe ou données bancaires</li>
                </ul>
              </div>
            </div>
          </section>

          {/* CONTACT */}
          <section>
            <h2 className="text-2xl font-semibold mb-6">💬 Des questions?</h2>
            <div className="bg-dark-surface p-6 rounded-xl border border-dark-border">
              <p className="text-gray-300 mb-4">
                La transparence est au cœur de ThriftShop. Si vous avez des questions 
                sur notre fonctionnement, n'hésitez pas!
              </p>
              <a 
                href="mailto:hello@thriftshop.me"
                className="inline-block px-6 py-3 bg-brand-purple rounded-lg hover:bg-brand-purple/90 transition"
              >
                Contactez-nous
              </a>
            </div>
          </section>

        </div>
      </main>
      <Footer />
    </>
  );
}
