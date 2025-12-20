'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Check, X, Send } from 'lucide-react';

export default function SubmitPage() {
  const [formData, setFormData] = useState({
    code: '',
    merchant: '',
    description: '',
    email: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('/api/codes/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setSubmitted(true);
        setFormData({ code: '', merchant: '', description: '', email: '' });
      } else {
        setError(data.message || 'Erreur lors de la soumission');
      }
    } catch (err) {
      setError('Erreur lors de la soumission. Veuillez réessayer.');
    }
  };

  return (
    <main className="min-h-screen">
      <Header />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-black mb-4 bg-gradient-to-r from-brand-purple to-brand-teal bg-clip-text text-transparent">
            Soumettre un Code
          </h1>
          <p className="text-gray-400 text-lg">
            Partagez vos codes promo avec la communauté
          </p>
        </div>

        {submitted ? (
          <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-8 text-center">
            <Check className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Merci !</h2>
            <p className="text-gray-300">
              Votre code a été soumis avec succès. Nous le vérifierons et le publierons bientôt.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-dark-surface border border-dark-border rounded-xl p-8 space-y-6">
            {error && (
              <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4 text-red-400 flex items-center gap-2">
                <X size={20} />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Code Promo *</label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-purple transition"
                placeholder="SAVE20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Marchand *</label>
              <input
                type="text"
                required
                value={formData.merchant}
                onChange={(e) => setFormData({ ...formData, merchant: e.target.value })}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-purple transition"
                placeholder="zalando.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-purple transition"
                rows={4}
                placeholder="20% de réduction sur votre première commande"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email (optionnel)</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-purple transition"
                placeholder="votre@email.com"
              />
              <p className="text-xs text-gray-500 mt-1">Pour vous notifier si votre code est publié</p>
            </div>

            <button
              type="submit"
              className="w-full bg-brand-purple hover:bg-brand-purple-dark text-white font-bold py-4 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <Send size={20} />
              Soumettre le Code
            </button>
          </form>
        )}
      </div>
      <Footer />
    </main>
  );
}

















