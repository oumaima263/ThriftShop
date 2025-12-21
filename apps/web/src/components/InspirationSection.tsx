'use client';

import { useState } from 'react';

/**
 * Inspiration Section featuring Macklemore's "Thrift Shop" video
 * The song that inspired our brand name!
 */
export function InspirationSection() {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <section className="py-24 bg-gradient-to-b from-dark-surface/50 to-dark-bg relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 10px,
            rgba(124, 58, 237, 0.1) 10px,
            rgba(124, 58, 237, 0.1) 20px
          )`
        }} />
      </div>

      <div className="max-w-6xl mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <span className="inline-block bg-amber-500/20 text-amber-400 text-sm font-semibold px-4 py-2 rounded-full mb-4">
            🎵 Notre Inspiration
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            "I'm gonna pop some tags"
            <br />
            <span className="text-brand-purple">– Macklemore</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Notre nom vient de la chanson iconique de Macklemore & Ryan Lewis. 
            Comme dans la chanson, notre mission est de vous aider à trouver 
            les meilleures affaires – mais en ligne! 🛒
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {!showVideo ? (
            <button
              onClick={() => setShowVideo(true)}
              className="group relative w-full aspect-video bg-dark-surface border-2 border-dark-border rounded-2xl overflow-hidden hover:border-brand-purple transition-all"
            >
              {/* Thumbnail with play button */}
              <div 
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url(https://img.youtube.com/vi/QK8mJJJvaes/maxresdefault.jpg)`,
                }}
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all" />
              
              {/* Play button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 bg-brand-purple rounded-full flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                  <svg className="w-12 h-12 text-white ml-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>

              {/* Title overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                <h3 className="text-xl font-bold text-white mb-1">
                  Macklemore & Ryan Lewis - Thrift Shop
                </h3>
                <p className="text-gray-300 text-sm">feat. Wanz | Official Video</p>
              </div>
            </button>
          ) : (
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl">
              <iframe
                width="100%"
                height="100%"
                src="https://www.youtube.com/embed/QK8mJJJvaes?autoplay=1"
                title="Macklemore & Ryan Lewis - Thrift Shop"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0"
              />
            </div>
          )}
        </div>

        {/* Fun fact */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-3 bg-dark-surface border border-dark-border rounded-full px-6 py-3">
            <span className="text-2xl">🏆</span>
            <span className="text-gray-400">
              <strong className="text-white">1.7 milliards</strong> de vues sur YouTube
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
