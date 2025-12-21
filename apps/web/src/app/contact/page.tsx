'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Footer } from '@/components/Footer';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'general',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setStatus('success');
        setFormData({ name: '', email: '', subject: 'general', message: '' });
      } else {
        setStatus('error');
        setErrorMessage(data.error || 'Une erreur est survenue');
      }
    } catch {
      setStatus('error');
      setErrorMessage('Impossible d\'envoyer le message. Veuillez réessayer.');
    }
  };

  return (
    <main className="min-h-screen bg-dark-bg">
      {/* Header */}
      <div className="bg-dark-surface border-b border-dark-border">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition">
            ← Retour à l'accueil
          </Link>
          <h1 className="text-4xl font-bold mb-2">📧 Contactez-nous</h1>
          <p className="text-gray-400">
            Une question, une suggestion, un bug à signaler? Nous sommes là pour vous aider!
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="bg-dark-surface border border-dark-border rounded-2xl p-8">
            <h2 className="text-2xl font-bold mb-6">Envoyez-nous un message</h2>
            
            {status === 'success' ? (
              <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-6 text-center">
                <div className="text-4xl mb-4">✅</div>
                <h3 className="text-xl font-bold text-emerald-400 mb-2">Message envoyé!</h3>
                <p className="text-gray-400">
                  Merci pour votre message. Nous vous répondrons dans les plus brefs délais.
                </p>
                <button
                  onClick={() => setStatus('idle')}
                  className="mt-6 text-brand-purple hover:underline"
                >
                  Envoyer un autre message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Votre nom</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-brand-purple"
                    placeholder="Jean Dupont"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-brand-purple"
                    placeholder="jean@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Sujet</label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-purple"
                  >
                    <option value="general">Question générale</option>
                    <option value="bug">Signaler un bug</option>
                    <option value="code">Code promo ne fonctionne pas</option>
                    <option value="partnership">Partenariat / Affiliation</option>
                    <option value="press">Presse / Médias</option>
                    <option value="other">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-brand-purple resize-none"
                    placeholder="Décrivez votre question ou problème..."
                  />
                </div>

                {status === 'error' && (
                  <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-4 text-red-400">
                    {errorMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="w-full bg-gradient-to-r from-brand-purple to-brand-pink text-white font-bold py-4 rounded-xl hover:shadow-lg transition disabled:opacity-50"
                >
                  {status === 'sending' ? 'Envoi en cours...' : 'Envoyer le message'}
                </button>
              </form>
            )}
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            <div className="bg-dark-surface border border-dark-border rounded-2xl p-8">
              <h2 className="text-2xl font-bold mb-6">Autres moyens de contact</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-brand-purple/20 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                    📧
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Email</h3>
                    <a href="mailto:contact@qalamsoftware.fr" className="text-brand-purple hover:underline">
                      contact@qalamsoftware.fr
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-brand-purple/20 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                    🐦
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Twitter / X</h3>
                    <a href="https://twitter.com/thriftshop" className="text-brand-purple hover:underline">
                      @thriftshop
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-brand-purple/20 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                    🏢
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Entreprise</h3>
                    <p className="text-gray-400">Qalam Software</p>
                    <p className="text-gray-500 text-sm">France</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-6">
              <h3 className="font-bold text-amber-400 mb-2">💡 Avant de nous contacter</h3>
              <p className="text-gray-400 text-sm">
                Consultez notre <Link href="/faq" className="text-brand-purple hover:underline">FAQ</Link> pour 
                trouver rapidement une réponse à votre question. Nous répondons généralement sous 24-48h.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
