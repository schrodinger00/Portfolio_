import { memo, useMemo, useState } from 'react';
import { PROJECT_ARCHIVE, PROJECT_FILTERS } from '../../config/portfolioData.js';
import { useCircularCarousel } from '../../hooks/useCircularCarousel.js';
import { ArchivalCardFrame } from '../stage/ArchivalCardFrame.jsx';
import { ProjectTemplatePlate } from './ProjectTemplatePlate.jsx';

export const ProjectsSection = memo(function ProjectsSection({
  sectionRef,
  isPaused = false,
  onSelectProject,
}) {
  const [activeFilter, setActiveFilter] = useState('all');

  const visibleProjects = useMemo(() => {
    if (activeFilter === 'all') return PROJECT_ARCHIVE;
    return PROJECT_ARCHIVE.filter((item) =>
      Array.isArray(item.categories)
        ? item.categories.includes(activeFilter)
        : item.category === activeFilter
    );
  }, [activeFilter]);

  const {
    stageRef: carouselStageRef,
    setSlotRef,
    activeIndex,
    rotateToIndex,
    stepBy,
    shouldIgnoreClick,
  } = useCircularCarousel({
    itemCount: visibleProjects.length,
    initialIndex: 0,
    resetKey: activeFilter,
    isPaused,
  });

  const activeProject = visibleProjects[activeIndex] || visibleProjects[0] || null;

  const handleCardClick = (project, index) => {
    if (shouldIgnoreClick()) return;
    if (index !== activeIndex) {
      rotateToIndex(index);
      return;
    }
    onSelectProject?.(project);
  };

  return (
    <section
      id="ProjectsSection"
      ref={sectionRef}
      aria-label="Projects Archival Index"
      className="snap-section scroll-mt-[72px] relative z-10 w-full min-h-[calc(100svh-124px)] max-w-[1620px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10 flex flex-col items-center justify-center overflow-x-clip"
    >
      {/* Subtle Hexagonal Astrolabe Watermark Matching Hero & Cursor */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        fill="none"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] sm:w-[520px] lg:w-[600px] h-auto text-ink opacity-[0.09] select-none"
      >
        <polygon
          points="300,52 514.77,176 514.77,424 300,548 85.23,424 85.23,176"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <polygon
          points="300,32 532.09,166 532.09,434 300,568 67.91,434 67.91,166"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="4 6"
        />
        <path
          d="M300 12V44 M300 556V588 M524 170L552 154 M48 446L76 430 M524 430L552 446 M48 154L76 170"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="300" cy="52" r="10" fill="var(--paper-base)" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="514.77" cy="176" r="10" fill="var(--paper-base)" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="514.77" cy="424" r="10" fill="var(--paper-base)" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="300" cy="548" r="10" fill="var(--paper-base)" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="85.23" cy="424" r="10" fill="var(--paper-base)" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="85.23" cy="176" r="10" fill="var(--paper-base)" stroke="currentColor" strokeWidth="1.1" />

        <polygon
          points="484,300 392,459.35 208,459.35 116,300 208,140.65 392,140.65"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeDasharray="3.5 5.5"
        />
        <polygon
          points="300,192 393.53,246 393.53,354 300,408 206.47,354 206.47,246"
          stroke="currentColor"
          strokeWidth="0.95"
        />
        <path
          d="M208 140.65L254 220 M392 459.35L346 380 M392 140.65L346 220 M208 459.35L254 380"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <rect
          x="252"
          y="252"
          width="96"
          height="96"
          transform="rotate(45 300 300)"
          stroke="currentColor"
          strokeWidth="1.05"
        />
      </svg>

      {/* Section Title & Category Filters */}
      <div className="relative z-10 text-center space-y-2">
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-[34px] font-normal tracking-[0.18em] uppercase text-ink">
          PROJECTS / ARCHIVAL INDEX
        </h2>

        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-mono text-[10px] sm:text-[10.5px] tracking-[0.2em] uppercase"
        >
          {PROJECT_FILTERS.map((filter, idx) => {
            const isSelected = activeFilter === filter.id;
            return (
              <span key={filter.id} className="inline-flex items-center gap-2.5">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-ink-muted/60">
                    •
                  </span>
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`py-0.5 transition-colors cursor-pointer ${isSelected
                      ? 'text-ink font-medium underline underline-offset-4 decoration-ink/65'
                      : 'text-ink-muted hover:text-ink'
                    }`}
                >
                  {filter.label}
                </button>
              </span>
            );
          })}
        </div>
      </div>

      {/* 3D Horizontal Circular Carousel Stage (scroll wheel, drag, or arrow keys) */}
      <div
        ref={carouselStageRef}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepBy(-1);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepBy(1);
          } else if (e.key === 'Enter' && activeProject) {
            e.preventDefault();
            onSelectProject?.(activeProject);
          }
        }}
        aria-label="3D Project Carousel — scroll on cards, drag, or use arrow keys to orbit"
        className="relative z-10 w-full max-w-[1380px] h-[415px] sm:h-[465px] mt-4 sm:mt-6 flex items-center justify-center [perspective:1650px] select-none touch-pan-y focus:outline-none"
      >
        {visibleProjects.map((project, idx) => (
          <div
            key={project.id}
            ref={setSlotRef(idx)}
            className="absolute w-[212px] sm:w-[248px] will-change-transform"
          >
            <ArchivalCardFrame
              maxWidthClass="max-w-full"
              className="cursor-pointer"
              headerLeft={project.plate}
              headerRight={project.year}
              title={project.title}
              titleAs="h3"
              subtitle={project.subtitle}
              isPaused={isPaused}
              onClick={() => handleCardClick(project, idx)}
            >
              {project.imageUrl ? (
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  className="w-full h-full object-cover grayscale contrast-110"
                />
              ) : (
                <ProjectTemplatePlate
                  variant={project.templateVariant}
                  plateLabel={project.templateLabel}
                  plateFooter={project.plateFooter}
                />
              )}
            </ArchivalCardFrame>
          </div>
        ))}
      </div>

      {/* Archival Bottom Ring Index & Orbit Controls */}
      <div className="relative z-10 mt-3 sm:mt-5 w-full max-w-2xl text-center space-y-2.5">
        {visibleProjects.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 font-mono text-[10px] tracking-[0.18em] uppercase">
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Previous project plate"
              className="px-2 py-0.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              ←
            </button>

            {visibleProjects.map((project, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => (isCurrent ? onSelectProject?.(project) : rotateToIndex(idx))}
                  className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${isCurrent
                      ? 'text-ink border border-ink/40 bg-ink/[0.06]'
                      : 'text-ink-muted hover:text-ink border border-transparent'
                    }`}
                >
                  {project.title.split('/')[0].trim()}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Next project plate"
              className="px-2 py-0.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              →
            </button>
          </div>
        )}

        {activeProject && (
          <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-ink/70">
            <span>{activeProject.title}</span>
            <span className="mx-2 text-ink-muted">—</span>
            <span className="text-ink-soft">{activeProject.rowSummary}</span>
            <span className="mx-2 text-ink-muted">—</span>
            <span className="text-ink-muted">{activeProject.year}</span>
          </div>
        )}

        <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-ink/45">
          SCROLL OR DRAG ON CARDS TO ORBIT 3D RING
        </p>
      </div>
    </section>
  );
});
