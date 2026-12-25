import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  breadcrumb: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ eyebrow, title, subtitle, breadcrumb }) => {
  return (
    <section className="relative overflow-hidden bg-navy-900 py-16 md:py-20 text-white">
      {/* Subtle academic architectural pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'radial-gradient(circle at 2px 2px, rgba(242, 212, 155, 0.7) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-navy-400/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="mb-5 flex items-center gap-2 text-xs font-medium text-navy-200">
          <Link to="/" className="transition hover:text-gold-300">
            Beranda
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-navy-400" />
          <span className="text-gold-300">{breadcrumb}</span>
        </nav>

        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold-300">
            {eyebrow}
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-base leading-relaxed text-navy-100/90 sm:text-lg">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
