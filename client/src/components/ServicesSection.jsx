import React from 'react';
import SpotlightCard from './SpotlightCard';

export default function ServicesSection({ services, onConsult }) {
  return (
    <section id="services" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
        <div>
          <span className="text-xs uppercase tracking-[0.28em] text-cyanAurora font-semibold">Bespoke Engineering</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold silver-foil-text mt-2">Services &amp; Solutions</h2>
        </div>
        <p className="text-sm sm:text-base text-silverDim max-w-md">
          Crafted for academic excellence, commercial web launches, and confident technical defenses.
        </p>
      </div>

      {!services.length ? (
        <div className="text-center text-silverDim py-10 holo-card-static rounded-2xl">No services published yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((srv, idx) => (
            <SpotlightCard
              as="article"
              key={srv._id || srv.title}
              floatVariant={idx % 2 === 0 ? 'a' : 'b'}
              className="holo-card rounded-3xl p-7 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyanAurora">
                    {srv.tag}
                  </span>
                  <span className="text-2xl font-bold text-slate-600/70 select-none">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-[26px] font-bold text-white leading-snug mb-3">
                  {srv.title}
                </h3>

                <p className="text-sm sm:text-base text-silverDim leading-relaxed mb-6">
                  {srv.description}
                </p>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-4 border-t border-white/[0.07]">
                  {(srv.highlights || []).map((h) => (
                    <div key={h} className="text-xs sm:text-sm text-silverMid flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyanAurora/80 shrink-0" />
                      <span className="truncate">{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-white/[0.07] flex items-center justify-between gap-4">
                <span className="text-xs text-silverDim">Free Consultation Included</span>
                <button
                  onClick={() => onConsult(srv.title)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora shrink-0"
                >
                  Consult Now &rarr;
                </button>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}
    </section>
  );
}
