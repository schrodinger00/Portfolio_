import { memo } from 'react';
import { NAV_ITEMS } from '../../config/portfolioData.js';

export const HeaderNav = memo(function HeaderNav({
  activeSection = 'hero',
  onSelectSection,
  onOpenModal,
}) {
  return (
    <header
      className="sticky top-0 z-30 w-full pt-4 sm:pt-6 px-4 sm:px-8"
      style={{
        background:
          'linear-gradient(to bottom, var(--paper-light) 74%, color-mix(in srgb, var(--paper-light) 0%, transparent) 100%)',
      }}
    >
      <nav
        aria-label="Primary Editorial Navigation"
        className="max-w-5xl mx-auto flex items-center justify-center gap-6 sm:gap-12 md:gap-16 pb-3.5 border-b border-ink/15"
      >
        {NAV_ITEMS.map((item) => {
          const isPageSection =
            item.id === 'projects' ||
            item.id === 'artwork' ||
            item.id === 'about' ||
            item.id === 'contact';
          const isActive = isPageSection && activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => (isPageSection ? onSelectSection?.(item.id) : onOpenModal(item.id))}
              aria-current={isActive ? 'page' : undefined}
              className={`nav-link font-serif text-xs sm:text-sm tracking-[0.28em] uppercase text-ink hover:opacity-65 transition-[opacity,border-color] py-1 cursor-pointer border-b ${
                isActive ? 'border-ink' : 'border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
});
