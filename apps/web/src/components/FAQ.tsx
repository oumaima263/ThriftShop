'use client';

import { useState } from 'react';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    question: 'ThriftShop est-il vraiment gratuit?',
    answer: 'Oui, 100% gratuit! Nous gagnons de l\'argent uniquement via des commissions d\'affiliation quand vous achetez via certains liens. Cela ne vous coûte rien de plus - c\'est le marchand qui nous paye, pas vous.',
  },
  {
    question: 'Comment ThriftShop trouve-t-il les codes promo?',
    answer: 'Nous collectons les codes depuis plusieurs sources: partenariats avec des marques, codes d\'influenceurs YouTube/TikTok, scraping de sites publics, newsletters, et soumissions de notre communauté. Chaque code est vérifié avant publication.',
  },
  {
    question: 'L\'extension lit-elle mes données personnelles?',
    answer: 'Non! L\'extension ne lit QUE les champs identifiés comme "code promo". Nous n\'accédons jamais à vos mots de passe, informations bancaires, emails, ou autres données personnelles. Notre code est open source et vérifiable.',
  },
  {
    question: 'L\'app mobile a-t-elle besoin de permissions spéciales?',
    answer: 'Sur Android, nous utilisons un "Accessibility Service" qui nous permet de détecter les champs de code promo dans d\'autres apps. Ce service est strictement limité à cette fonction - nous ne lisons rien d\'autre. Sur iOS, nous utilisons une Safari Web Extension.',
  },
  {
    question: 'Pourquoi certains codes ne fonctionnent-ils pas?',
    answer: 'Les codes promo peuvent expirer, être limités à certains utilisateurs (nouveaux clients), ou avoir des conditions minimales d\'achat. Nous affichons toujours le taux de succès de chaque code basé sur les retours de notre communauté.',
  },
  {
    question: 'ThriftShop fonctionne-t-il dans mon pays?',
    answer: 'Nous ciblons principalement l\'Europe: France, Allemagne, Espagne, Italie, Pays-Bas, Belgique, Portugal, et bien d\'autres. L\'extension et l\'app fonctionnent partout, mais nous avons plus de codes pour les marchands européens.',
  },
  {
    question: 'Comment puis-je soumettre un code promo?',
    answer: 'Vous pouvez soumettre un code via notre site web ou l\'application mobile. Les codes soumis par la communauté sont vérifiés avant d\'être publiés. Si votre code est validé et utilisé, vous pouvez gagner des points de récompense!',
  },
  {
    question: 'Quelle est la différence avec Honey ou Capital One Shopping?',
    answer: 'ThriftShop est conçu pour l\'Europe avec une interface multilingue, des codes de marchands européens, et une transparence totale sur notre modèle économique. Nous ne montrons pas de publicités et ne vendons jamais vos données.',
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 bg-dark-surface">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-16">
          <span className="inline-block bg-amber-500/20 text-amber-400 text-sm font-semibold px-4 py-2 rounded-full mb-4">
            ❓ FAQ
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Questions
            <br />
            <span className="text-amber-400">Fréquentes</span>
          </h2>
        </div>

        <div className="space-y-4">
          {FAQ_DATA.map((item, index) => (
            <div
              key={index}
              className="bg-dark-bg border border-dark-border rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between p-6 text-left hover:bg-dark-surface/50 transition"
              >
                <span className="font-semibold text-lg pr-4">{item.question}</span>
                <span className={`
                  text-2xl transition-transform duration-300
                  ${openIndex === index ? 'rotate-45' : ''}
                `}>
                  +
                </span>
              </button>
              
              <div className={`
                overflow-hidden transition-all duration-300 ease-in-out
                ${openIndex === index ? 'max-h-96' : 'max-h-0'}
              `}>
                <div className="px-6 pb-6 text-gray-400 leading-relaxed">
                  {item.answer}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Still have questions? */}
        <div className="mt-12 text-center">
          <p className="text-gray-400 mb-4">Vous avez d'autres questions?</p>
          <a
            href="mailto:hello@thriftshop.me"
            className="inline-flex items-center gap-2 bg-brand-purple hover:bg-brand-purple/90 text-white font-semibold px-6 py-3 rounded-xl transition"
          >
            <span>Contactez-nous</span>
            <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
























