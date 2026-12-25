import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { HeroSlider } from '../../types';

interface HeroSliderSectionProps {
  sliders: HeroSlider[];
}

export const HeroSliderSection: React.FC<HeroSliderSectionProps> = ({ sliders }) => {
  const [current, setCurrent] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const count = sliders.length;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (count <= 1 || userPaused || hovered || reducedMotion) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % count);
    }, 6500);
    return () => clearInterval(timer);
  }, [count, userPaused, hovered, reducedMotion]);

  if (count === 0) {
    return (
      <section className="bg-navy-900 py-24 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold sm:text-5xl">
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
      ? 'inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-gold-400 px-6 py-3 text-sm font-bold text-navy-950 transition hover:bg-gold-300 active:bg-gold-500'
      : 'inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/60 bg-navy-900/75 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-800 active:bg-navy-950';

    if (link.startsWith('http')) {
      return (
        <a href={link} target="_blank" rel="noreferrer" className={className}>
          {label}
          {primary && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </a>
      );
    }
    return (
      <Link to={link || '/'} className={className}>
        {label}
        {primary && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
      </Link>
    );
  };

  const slideNum = String(current + 1).padStart(2, '0');
  const totalNum = String(count).padStart(2, '0');

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Sorotan Utama Sekolah"
      className="relative min-h-[500px] sm:min-h-[560px] lg:min-h-[620px] w-full overflow-hidden bg-navy-950"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Background slides with strong scrim ensuring >7:1 text contrast everywhere (R-25, R-40) */}
      {sliders.map((slide, idx) => (
        <div
          key={slide.id}
          aria-hidden={idx !== current}
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
            idx === current ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
          }`}
        >
          <img
            src={slide.image_url}
            alt={slide.title}
            width={1600}
            height={900}
            {...(idx === 0 ? ({ fetchpriority: 'high' } as Record<string, string>) : {})}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-900/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-transparent to-navy-950/25" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-20 mx-auto flex min-h-[500px] sm:min-h-[560px] lg:min-h-[620px] max-w-7xl items-center px-4 py-14 sm:px-6 md:px-20 lg:px-24">
        <div className="max-w-2xl text-white">
          {active.badge && (
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              <span className="h-px w-8 bg-gold-400" aria-hidden="true" />
              <span>{active.badge}</span>
            </div>
          )}
          <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-[52px] lg:leading-[1.12]">
            {active.title}
          </h1>
          {active.subtitle && (
            <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-100 sm:text-lg">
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
            className="absolute left-4 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-white/30 bg-navy-950/80 text-white transition hover:border-gold-400 hover:bg-gold-400 hover:text-navy-950 md:flex"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Slide berikutnya"
            className="absolute right-4 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-white/30 bg-navy-950/80 text-white transition hover:border-gold-400 hover:bg-gold-400 hover:text-navy-950 md:flex"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Bottom Control Bar: Dots + Pause/Play + Slide Counter (R-39) */}
          <div className="absolute bottom-5 left-0 right-0 z-30">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 md:px-16 lg:px-20">
              <div className="flex items-center gap-2" role="tablist" aria-label="Pilih slide">
                {sliders.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === current}
                    aria-label={`Pilih slide ${idx + 1}: ${s.title}`}
                    onClick={() => setCurrent(idx)}
                    className="flex min-h-[44px] items-center px-1"
                  >
                    <span
                      className={`block h-1.5 rounded-sm transition-all ${
                        idx === current ? 'w-9 bg-gold-400' : 'w-4 bg-white/45 hover:bg-white/80'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold tabular-nums text-navy-100" aria-live="polite">
                  {slideNum} / {totalNum}
                </span>
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-pressed={userPaused}
                  aria-label={userPaused ? 'Putar slide otomatis' : 'Jeda slide otomatis'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/30 bg-navy-950/80 px-3 text-xs font-semibold text-white transition hover:border-gold-400 hover:text-gold-300"
                >
                  {userPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Putar</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Jeda</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
};
