'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { 
  Chrome, 
  Smartphone, 
  Globe, 
  Shield, 
  Zap, 
  CheckCircle,
  ArrowRight,
  Download,
  Play,
  Settings,
  Keyboard,
  Eye
} from 'lucide-react';

type Platform = 'web' | 'extension' | 'android' | 'ios';

const PLATFORMS = [
  { id: 'web' as Platform, name: 'Site Web', icon: Globe, color: 'from-blue-500 to-cyan-500' },
  { id: 'extension' as Platform, name: 'Extension', icon: Chrome, color: 'from-purple-500 to-pink-500' },
  { id: 'android' as Platform, name: 'Android', icon: Smartphone, color: 'from-green-500 to-emerald-500' },
  { id: 'ios' as Platform, name: 'iOS', icon: Smartphone, color: 'from-gray-400 to-gray-600' },
];

export default function HowItWorksPage() {
  const [activePlatform, setActivePlatform] = useState<Platform>('web');

  return (
    <div className="min-h-screen bg-dark-bg text-white">
      <Header />
      
      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 text-center mb-16">
          <span className="inline-block bg-brand-purple/20 text-brand-purple text-sm font-semibold px-4 py-2 rounded-full mb-4">
            💡 Comment ça marche ?
          </span>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Économisez <span className="text-brand-purple">automatiquement</span>
            <br />sur tous vos achats
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            ThriftShop détecte et applique les meilleurs codes promo pour vous. 
            Voici comment ça fonctionne sur chaque plateforme.
          </p>
        </section>

        {/* Platform selector */}
        <section className="max-w-4xl mx-auto px-4 mb-12">
          <div className="flex flex-wrap justify-center gap-4">
            {PLATFORMS.map((platform) => {
              const Icon = platform.icon;
              return (
                <button
                  key={platform.id}
                  onClick={() => setActivePlatform(platform.id)}
                  className={`
                    flex items-center gap-3 px-6 py-4 rounded-xl transition-all
                    ${activePlatform === platform.id 
                      ? 'bg-gradient-to-r ' + platform.color + ' text-white shadow-lg scale-105' 
                      : 'bg-dark-surface border border-dark-border hover:border-gray-600'}
                  `}
                >
                  <Icon size={24} />
                  <span className="font-semibold">{platform.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Platform content */}
        <section className="max-w-5xl mx-auto px-4">
          {activePlatform === 'web' && <WebExplanation />}
          {activePlatform === 'extension' && <ExtensionExplanation />}
          {activePlatform === 'android' && <AndroidExplanation />}
          {activePlatform === 'ios' && <IOSExplanation />}
        </section>

        {/* FAQ */}
        <section className="max-w-4xl mx-auto px-4 mt-20">
          <h2 className="text-3xl font-bold text-center mb-12">Questions fréquentes</h2>
          <div className="space-y-4">
            <FAQItem 
              question="Est-ce que ThriftShop est gratuit ?"
              answer="Oui, ThriftShop est 100% gratuit pour les utilisateurs. Nous nous rémunérons via l'affiliation : quand vous achetez via nos liens, le marchand nous verse une petite commission (sans surcoût pour vous)."
            />
            <FAQItem 
              question="Mes données sont-elles en sécurité ?"
              answer="Absolument. Nous ne collectons PAS vos mots de passe, données bancaires ou informations personnelles. L'AccessibilityService Android et le clavier iOS ne lisent QUE les champs 'code promo'. Voir notre politique de confidentialité."
            />
            <FAQItem 
              question="Pourquoi iOS est différent d'Android ?"
              answer="Apple ne permet pas aux apps d'interagir avec d'autres apps pour des raisons de sécurité. Sur iOS, nous utilisons donc un clavier personnalisé qui peut suggérer des codes quand vous êtes dans un champ de texte."
            />
            <FAQItem 
              question="Les codes sont-ils toujours valides ?"
              answer="Nous vérifions régulièrement la validité des codes et affichons un taux de succès basé sur les retours utilisateurs. Les codes expirés sont automatiquement supprimés."
            />
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-4xl mx-auto px-4 mt-20 text-center">
          <div className="bg-gradient-to-r from-brand-purple to-brand-pink p-8 md:p-12 rounded-3xl">
            <h2 className="text-3xl font-bold mb-4">Prêt à économiser ?</h2>
            <p className="text-lg opacity-90 mb-8">
              Installez ThriftShop maintenant et ne ratez plus jamais une réduction !
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link 
                href="/#extension" 
                className="bg-white text-brand-purple px-8 py-4 rounded-xl font-bold hover:scale-105 transition"
              >
                🧩 Extension Navigateur
              </Link>
              <Link 
                href="/codes" 
                className="bg-white/20 text-white px-8 py-4 rounded-xl font-bold hover:bg-white/30 transition"
              >
                🏷️ Voir les codes
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

// ============================================
// PLATFORM EXPLANATIONS
// ============================================

function WebExplanation() {
  return (
    <div className="space-y-8">
      <div className="bg-dark-surface rounded-2xl border border-dark-border p-8">
        <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
          <Globe className="text-blue-400" />
          Site Web thriftshop.me
        </h3>
        
        <div className="space-y-6">
          <Step 
            number={1}
            title="Parcourez les codes"
            description="Explorez notre catalogue de codes promo par catégorie ou recherchez votre boutique préférée."
          />
          <Step 
            number={2}
            title="Cliquez sur 'Shop Now'"
            description="Quand vous trouvez un code intéressant, cliquez sur le bouton Shop Now."
          />
          <Step 
            number={3}
            title="Code copié automatiquement"
            description="Le code est copié dans votre presse-papier. Pour certains sites (SHEIN, ASOS...), il est même intégré dans l'URL !"
          />
          <Step 
            number={4}
            title="Achetez et économisez"
            description="Vous êtes redirigé vers le site marchand. Collez le code au checkout si nécessaire."
          />
        </div>

        {/* Sites avec URL auto */}
        <div className="mt-8 p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
          <h4 className="font-bold text-emerald-400 mb-4">✨ Sites avec application automatique</h4>
          <p className="text-gray-300 text-sm mb-4">
            Pour ces sites, le code est directement intégré dans l'URL. Pas besoin de copier/coller !
          </p>
          <div className="flex flex-wrap gap-2">
            {['SHEIN', 'ASOS', 'Boohoo', 'PrettyLittleThing', 'Gymshark', 'HelloFresh', 'NordVPN'].map(site => (
              <span key={site} className="bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-sm">
                {site}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ExtensionExplanation() {
  return (
    <div className="space-y-8">
      <div className="bg-dark-surface rounded-2xl border border-dark-border p-8">
        <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
          <Chrome className="text-purple-400" />
          Extension Navigateur
        </h3>

        <p className="text-gray-300 mb-8">
          L'extension est la méthode la plus efficace ! Elle fonctionne en arrière-plan 
          et applique automatiquement les codes sans aucune action de votre part.
        </p>
        
        <div className="space-y-6">
          <Step 
            number={1}
            title="Installez l'extension"
            description="Disponible sur Chrome, Firefox, Edge et Safari. Installation en 30 secondes."
            icon={<Download size={20} />}
          />
          <Step 
            number={2}
            title="Faites vos achats normalement"
            description="L'extension détecte automatiquement quand vous êtes sur un site e-commerce."
            icon={<Eye size={20} />}
          />
          <Step 
            number={3}
            title="Détection au checkout"
            description="Quand vous arrivez à la page de paiement, l'extension détecte le champ 'code promo'."
            icon={<Zap size={20} />}
          />
          <Step 
            number={4}
            title="Application automatique"
            description="Un overlay apparaît avec les codes disponibles. Un clic et le code est appliqué !"
            icon={<CheckCircle size={20} />}
          />
        </div>

        {/* Demo visuelle */}
        <div className="mt-8 p-6 bg-dark-bg rounded-xl border border-dark-border">
          <h4 className="font-semibold mb-4 text-gray-300">Aperçu de l'extension</h4>
          <div className="bg-gradient-to-r from-brand-purple to-brand-pink p-4 rounded-xl mb-4">
            <div className="flex items-center gap-3 text-white">
              <span className="text-2xl">🏷️</span>
              <div>
                <div className="font-bold">ThriftShop</div>
                <div className="text-sm opacity-90">3 codes disponibles pour ce site</div>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {[
              { code: 'SAVE20', discount: '20% de réduction', rate: 96 },
              { code: 'FREESHIP', discount: 'Livraison gratuite', rate: 99 },
              { code: 'EXTRA10', discount: '10€ de réduction', rate: 88 },
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center p-3 bg-dark-surface rounded-lg border border-dark-border">
                <div>
                  <code className="text-brand-purple font-bold">{item.code}</code>
                  <span className="text-gray-400 text-sm ml-2">{item.discount}</span>
                </div>
                <span className="text-emerald-400 text-sm">{item.rate}% succès</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Link 
            href="/#extension" 
            className="bg-brand-purple text-white px-8 py-4 rounded-xl font-bold hover:bg-brand-purple/90 transition flex items-center gap-2"
          >
            Installer l'extension <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    </div>
  );
}

function AndroidExplanation() {
  return (
    <div className="space-y-8">
      <div className="bg-dark-surface rounded-2xl border border-dark-border p-8">
        <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
          <Smartphone className="text-green-400" />
          Application Android
        </h3>

        <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl mb-8">
          <p className="text-emerald-300">
            <strong>🎉 Avantage Android :</strong> Notre app fonctionne dans TOUTES vos applications shopping, 
            pas seulement dans le navigateur !
          </p>
        </div>

        <h4 className="font-bold text-lg mb-4">Comment ça fonctionne ?</h4>
        <p className="text-gray-300 mb-6">
          ThriftShop utilise le service d'accessibilité Android (comme les gestionnaires de mots de passe) 
          pour détecter les champs "code promo" dans n'importe quelle application.
        </p>
        
        <div className="space-y-6">
          <Step 
            number={1}
            title="Téléchargez l'app"
            description="Disponible sur Google Play Store."
            icon={<Download size={20} />}
          />
          <Step 
            number={2}
            title="Activez le service"
            description="Paramètres > Accessibilité > ThriftShop > Activer"
            icon={<Settings size={20} />}
          />
          <Step 
            number={3}
            title="Faites vos achats"
            description="Ouvrez Amazon, Zalando, SHEIN ou n'importe quelle app shopping."
            icon={<Smartphone size={20} />}
          />
          <Step 
            number={4}
            title="Codes suggérés automatiquement"
            description="Quand vous arrivez au checkout, une notification vous propose les codes disponibles !"
            icon={<Zap size={20} />}
          />
        </div>

        {/* Apps supportées */}
        <div className="mt-8 p-6 bg-dark-bg rounded-xl border border-dark-border">
          <h4 className="font-semibold mb-4 text-gray-300">Applications supportées</h4>
          <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
            {[
              { name: 'Amazon', emoji: '📦' },
              { name: 'Zalando', emoji: '👗' },
              { name: 'SHEIN', emoji: '👚' },
              { name: 'ASOS', emoji: '🛍️' },
              { name: 'Nike', emoji: '👟' },
              { name: 'H&M', emoji: '👔' },
              { name: 'Booking', emoji: '🏨' },
              { name: 'Uber Eats', emoji: '🍔' },
            ].map(app => (
              <div key={app.name} className="text-center p-3 bg-dark-surface rounded-lg">
                <span className="text-2xl">{app.emoji}</span>
                <div className="text-sm text-gray-400 mt-1">{app.name}</div>
              </div>
            ))}
          </div>
          <p className="text-gray-500 text-sm mt-4 text-center">+ des centaines d'autres...</p>
        </div>

        {/* Sécurité */}
        <div className="mt-8 p-6 bg-blue-500/10 border border-blue-500/30 rounded-xl">
          <h4 className="font-bold text-blue-400 mb-4 flex items-center gap-2">
            <Shield size={20} /> Sécurité & Vie privée
          </h4>
          <ul className="space-y-2 text-gray-300 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-red-400">❌</span>
              Ne lit PAS vos mots de passe
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400">❌</span>
              Ne lit PAS vos données bancaires
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400">❌</span>
              Ne lit PAS vos messages ou emails
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400">✅</span>
              Détecte UNIQUEMENT les champs "code promo"
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function IOSExplanation() {
  return (
    <div className="space-y-8">
      <div className="bg-dark-surface rounded-2xl border border-dark-border p-8">
        <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
          <Smartphone className="text-gray-400" />
          Application iOS
        </h3>

        <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl mb-8">
          <p className="text-amber-300">
            <strong>⚠️ Limitation Apple :</strong> iOS ne permet pas aux apps d'interagir avec d'autres apps 
            comme sur Android. Nous avons développé des solutions alternatives !
          </p>
        </div>

        {/* Solution 1: Safari Extension */}
        <div className="mb-8">
          <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Globe className="text-blue-400" size={20} />
            Solution 1 : Safari Web Extension
          </h4>
          <p className="text-gray-300 mb-4">
            Pour vos achats dans Safari, notre extension fonctionne exactement comme sur ordinateur.
          </p>
          <div className="space-y-4">
            <MiniStep title="Paramètres > Safari > Extensions" />
            <MiniStep title="Activer 'ThriftShop'" />
            <MiniStep title="Autoriser sur tous les sites" />
          </div>
        </div>

        {/* Solution 2: Clavier personnalisé */}
        <div className="mb-8 p-6 bg-brand-purple/10 border border-brand-purple/30 rounded-xl">
          <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Keyboard className="text-brand-purple" size={20} />
            Solution 2 : Clavier ThriftShop ⭐
          </h4>
          <p className="text-gray-300 mb-4">
            <strong>Notre solution innovante !</strong> Un clavier personnalisé qui suggère des codes promo 
            quand vous êtes dans un champ de texte. Fonctionne dans TOUTES les apps !
          </p>
          
          <div className="space-y-4 mb-6">
            <Step 
              number={1}
              title="Ajoutez le clavier"
              description="Paramètres > Général > Clavier > Claviers > Ajouter > ThriftShop"
              small
            />
            <Step 
              number={2}
              title="Ouvrez une app shopping"
              description="Amazon, SHEIN, Zalando, n'importe quelle app"
              small
            />
            <Step 
              number={3}
              title="Touchez un champ 'code promo'"
              description="Le clavier apparaît"
              small
            />
            <Step 
              number={4}
              title="Changez de clavier (🌐)"
              description="Sélectionnez 'ThriftShop Codes'"
              small
            />
            <Step 
              number={5}
              title="Choisissez un code"
              description="Touchez un code pour l'insérer automatiquement !"
              small
            />
          </div>

          {/* Aperçu clavier */}
          <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
            <div className="text-center text-sm text-gray-400 mb-3">Aperçu du clavier</div>
            <div className="bg-gray-700 rounded-lg p-2 mb-2">
              <div className="text-xs text-gray-400 mb-1">🏷️ Codes pour Amazon</div>
              <div className="flex gap-2">
                <span className="bg-brand-purple/30 text-brand-purple px-2 py-1 rounded text-sm font-mono">SAVE20 • 20%</span>
                <span className="bg-brand-purple/30 text-brand-purple px-2 py-1 rounded text-sm font-mono">FREESHIP</span>
              </div>
            </div>
            <div className="flex justify-between">
              <span className="bg-gray-600 px-4 py-2 rounded text-sm">🏷️ ThriftShop</span>
              <span className="bg-gray-600 px-4 py-2 rounded text-sm">🌐</span>
            </div>
          </div>
        </div>

        {/* Solution 3: Presse-papier */}
        <div>
          <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
            <span className="text-xl">📋</span>
            Solution 3 : Copier/Coller
          </h4>
          <p className="text-gray-300">
            Si vous préférez ne pas utiliser le clavier personnalisé, vous pouvez simplement 
            copier les codes depuis l'app ThriftShop et les coller dans vos apps shopping.
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================
// COMPONENTS
// ============================================

function Step({ number, title, description, icon, small }: { 
  number: number; 
  title: string; 
  description: string;
  icon?: React.ReactNode;
  small?: boolean;
}) {
  return (
    <div className={`flex gap-4 ${small ? 'text-sm' : ''}`}>
      <div className={`flex-shrink-0 ${small ? 'w-8 h-8' : 'w-10 h-10'} rounded-full bg-brand-purple/20 flex items-center justify-center`}>
        {icon || <span className="text-brand-purple font-bold">{number}</span>}
      </div>
      <div>
        <h4 className={`font-semibold ${small ? 'text-sm' : ''}`}>{title}</h4>
        <p className={`text-gray-400 ${small ? 'text-xs' : 'text-sm'}`}>{description}</p>
      </div>
    </div>
  );
}

function MiniStep({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3 text-gray-300 text-sm">
      <span className="text-brand-purple">→</span>
      {title}
    </div>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  
  return (
    <div className="bg-dark-surface rounded-xl border border-dark-border overflow-hidden">
      <button 
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between items-center p-6 text-left"
      >
        <span className="font-semibold">{question}</span>
        <span className={`transform transition-transform ${open ? 'rotate-180' : ''}`}>▼</span>
      </button>
      {open && (
        <div className="px-6 pb-6 text-gray-400">
          {answer}
        </div>
      )}
    </div>
  );
}























