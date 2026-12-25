import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlider } from '../../types';

interface HeroSliderSectionProps {
  sliders: HeroSlider[];
}

export const HeroSliderSection: React.FC<HeroSliderSectionProps> = ({ sliders }) => {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = sliders.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % count);
    }, 6000);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (count === 0) {
    return (
      <section className="relative bg-navy-900 py-28 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-serif text-4xl font-bold sm:text-5xl">
            Selamat Datang di Portal Resmi Sekolah
          </h1>
        </div>
      </section>
    );
  }

  const active = sliders[current] || sliders[0];

  const prevSlide = () => setCurrent((prev) => (prev - 1 + count) % count);
  const nextSlide = () => setCurrent((prev) => (prev + 1) % count);

  const renderCta = (label: string, link: string, primary: boolean) => {
    const className = primary
      ? 'inline-flex items-center gap-2 rounded-lg bg-gold-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-gold-900/20 transition hover:bg-gold-600'
      : 'inline-flex items-center gap-2 rounded-lg border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20';

    if (link.startsWith('http')) {
      return (
        <a href={link} target="_blank" rel="noreferrer" className={className}>
          {label}
          {primary && <ArrowRight className="h-4 w-4" />}
        </a>
      );
    }
    return (
      <Link to={link || '/'} className={className}>
        {label}
        {primary && <ArrowRight className="h-4 w-4" />}
      </Link>
    );
  };

  return (
    <section
      className="relative h-[560px] sm:h-[620px] lg:h-[680px] w-full overflow-hidden bg-navy-950"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background slides */}
      {sliders.map((slide, idx) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === current ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <img
            src={slide.image_url}
            alt={slide.title}
            className={`h-full w-full object-cover transition-transform duration-[6500ms] ease-out ${
              idx === current ? 'scale-105' : 'scale-100'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/92 via-navy-900/75 to-navy-900/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-navy-950/20" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-20 mx-auto flex h-full max-w-7xl items-center px-4 sm:px-6 md:px-16 lg:px-20 pb-10">
        <div className="max-w-2xl text-white">
          {active.badge && (
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/40 bg-gold-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold-200 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
              {active.badge}
            </span>
          )}
          <h1 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.12]">
            {active.title}
          </h1>
          {active.subtitle && (
            <p className="mt-5 text-base leading-relaxed text-slate-200 sm:text-lg max-w-xl">
              {active.subtitle}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            {active.cta_label && renderCta(active.cta_label, active.cta_link, true)}
            {active.secondary_cta_label &&
              renderCta(active.secondary_cta_label, active.secondary_cta_link, false)}
          </div>
        </div>
      </div>

      {/* Controls */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Slide sebelumnya"
            className="absolute left-4 top-1/2 z-30 hidden -translate-y-1/2 rounded-full border border-white/25 bg-navy-900/50 p-3 text-white backdrop-blur-sm transition hover:bg-gold-500 hover:border-gold-400 md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Slide berikutnya"
            className="absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 rounded-full border border-white/25 bg-navy-900/50 p-3 text-white backdrop-blur-sm transition hover:bg-gold-500 hover:border-gold-400 md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-14 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 sm:bottom-16">
            {sliders.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Pilih slide ${idx + 1}`}
                onClick={() => setCurrent(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === current ? 'w-9 bg-gold-400' : 'w-2.5 bg-white/45 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};
