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
    <section className="border-b-2 border-gold-400 bg-navy-900 py-12 text-white md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs font-medium text-navy-200">
          <Link to="/" className="transition hover:text-gold-200">
            Beranda
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-navy-300" aria-hidden="true" />
          <span className="text-gold-200" aria-current="page">
            {breadcrumb}
          </span>
        </nav>

        <div className="max-w-3xl">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
            <span className="h-px w-8 bg-gold-400" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-base leading-relaxed text-navy-100 sm:text-lg">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
