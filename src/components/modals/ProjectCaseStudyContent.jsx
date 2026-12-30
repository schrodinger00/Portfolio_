import { PROJECT_ARCHIVE } from '../../config/portfolioData.js';
import { ProjectTemplatePlate } from '../projects/ProjectTemplatePlate.jsx';

export function ProjectCaseStudyContent({
  project,
  onStepProject,
}) {
  if (!project) return null;

  const projectIdx = PROJECT_ARCHIVE.findIndex((p) => p.id === project.id);
  const displayIndex = projectIdx >= 0 ? projectIdx + 1 : 1;
  const totalCount = PROJECT_ARCHIVE.length;
  const padIndex = (n) => String(n).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-[230px_minmax(0,1fr)] gap-6 items-start">
        {/* Framed Archival Project Plate */}
        <div className="mx-auto w-full max-w-[230px] rounded-xl border border-ink/30 bg-paper-card p-2.5 shadow-sm">
          <div className="relative w-full aspect-[3/4.15] rounded-md overflow-hidden border border-ink/20 bg-paper-card">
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
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[8.5px] tracking-[0.18em] uppercase text-ink-muted">
            <span>{project.plate}</span>
            <span>{project.year}</span>
          </div>
        </div>

        {/* Right Editorial Case-Study Ledger */}
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-muted">
              {project.subtitle}
            </div>
            {(project.role || project.deliverables) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] tracking-[0.16em] uppercase text-ink-soft border-y border-ink/15 py-2">
                {project.role && (
                  <span>
                    ROLE: <strong className="font-medium text-ink">{project.role}</strong>
                  </span>
                )}
                {project.deliverables && (
                  <span>
                    SCOPE: <strong className="font-medium text-ink">{project.deliverables}</strong>
                  </span>
                )}
              </div>
            )}
          </div>

          <p className="font-serif text-lg sm:text-xl text-ink leading-relaxed">
            {project.description}
          </p>

          {/* Quantitative Metrics */}
          {Array.isArray(project.metrics) && project.metrics.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {project.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="px-3.5 py-2.5 rounded-lg border border-ink/20 bg-paper-card/75"
                >
                  <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-ink-muted">
                    {metric.label}
                  </div>
                  <div className="font-serif text-lg sm:text-xl text-ink mt-0.5">
                    {metric.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Key Engineering / Craft Highlights */}
          {Array.isArray(project.highlights) && project.highlights.length > 0 && (
            <div className="space-y-2">
              <div className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-ink-muted">
                KEY SYSTEMS &amp; EXECUTION
              </div>
              <ul className="space-y-1.5 text-xs sm:text-[13px] text-ink-soft leading-relaxed">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="text-[9px] text-ink mt-1">
                      ◆
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Technology Tags */}
          {Array.isArray(project.tags) && project.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 font-mono text-[9.5px] text-ink">
              {project.tags.map((tag) => (
                <span key={tag} className="px-2.5 py-1 rounded bg-ink/8">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Action Links (Live Preview / Source) */}
          {(project.liveUrl || project.repoUrl) && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full bg-ink text-paper-light hover:opacity-85 font-mono text-[10px] tracking-[0.18em] uppercase transition-opacity"
                >
                  {project.liveLabel || 'LIVE PREVIEW ↗'}
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full border border-ink/40 text-ink hover:bg-ink hover:text-paper-light font-mono text-[10px] tracking-[0.18em] uppercase transition-colors"
                >
                  {project.repoLabel || 'SOURCE CODE ↗'}
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Archival Plate Stepper */}
      <div className="flex items-center justify-between pt-4 border-t border-ink/15 font-mono text-[10px] tracking-[0.18em] uppercase">
        <button
          type="button"
          onClick={() => onStepProject?.(-1)}
          className="px-3 py-1.5 rounded-full border border-ink/25 text-ink hover:bg-ink hover:text-paper-light transition-colors cursor-pointer"
        >
          ← PREV PLATE
        </button>
        <span className="text-ink-muted">
          PLATE {padIndex(displayIndex)} OF {padIndex(totalCount)}
        </span>
        <button
          type="button"
          onClick={() => onStepProject?.(1)}
          className="px-3 py-1.5 rounded-full border border-ink/25 text-ink hover:bg-ink hover:text-paper-light transition-colors cursor-pointer"
        >
          NEXT PLATE →
        </button>
      </div>
    </div>
  );
}
