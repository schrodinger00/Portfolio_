import {
  ABOUT_EDUCATION,
  ABOUT_PROFILE,
  ABOUT_TIMELINE,
  CV_SKILL_GROUPS,
  STUDIO_CONTACT,
} from '../../config/portfolioData.js';

export function ResumeModalContent() {
  return (
    <div className="space-y-6 text-sm text-ink-soft leading-relaxed print:text-black">
      {/* Header Identity & Print */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ink/15 pb-4">
        <div className="space-y-1.5">
          <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-muted">
            {STUDIO_CONTACT.role} • CURRICULUM VITAE
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl tracking-[0.08em] uppercase text-ink">
            {STUDIO_CONTACT.name}
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.14em] uppercase text-ink-muted">
            <span>{STUDIO_CONTACT.phone}</span>
            <span aria-hidden="true">•</span>
            <span>{STUDIO_CONTACT.email}</span>
            <span aria-hidden="true">•</span>
            <span>{STUDIO_CONTACT.location}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 font-mono text-[10px] tracking-[0.16em] uppercase">
            {STUDIO_CONTACT.portfolioUrl && (
              <a
                href={STUDIO_CONTACT.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline underline-offset-4 hover:opacity-70"
              >
                PORTFOLIO (KAFKA.CLOUDVEA.SITE) ↗
              </a>
            )}
            <a
              href={STUDIO_CONTACT.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline underline-offset-4 hover:opacity-70"
            >
              LINKEDIN ↗
            </a>
            <a
              href={STUDIO_CONTACT.portfolioGithubUrl || STUDIO_CONTACT.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline underline-offset-4 hover:opacity-70"
            >
              GITHUB ↗
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto print:hidden">
          {ABOUT_PROFILE.resumeUrl && (
            <a
              id="DownloadCvPdfLink"
              href={ABOUT_PROFILE.resumeUrl}
              download={ABOUT_PROFILE.resumeDownloadName || 'Qolby-Fahrul-Rizky-CV-ATS.pdf'}
              className="px-4 py-2 rounded-full bg-ink text-paper-light hover:opacity-85 font-mono text-[10px] tracking-[0.18em] uppercase transition-opacity whitespace-nowrap"
            >
              ATS PDF ↓
            </a>
          )}
          {ABOUT_PROFILE.creativeResumeUrl && (
            <a
              id="DownloadCreativeCvPdfLink"
              href={ABOUT_PROFILE.creativeResumeUrl}
              download={ABOUT_PROFILE.creativeResumeDownloadName || 'Qolby-Fahrul-Rizky-CV-Creative.pdf'}
              className="px-3.5 py-2 rounded-full border border-ink/40 font-mono text-[10px] tracking-[0.18em] uppercase text-ink hover:bg-ink hover:text-paper-light transition-colors whitespace-nowrap"
            >
              CREATIVE PDF ↓
            </a>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-full border border-ink/25 font-mono text-[10px] tracking-[0.18em] uppercase text-ink-soft hover:text-ink hover:border-ink transition-colors cursor-pointer whitespace-nowrap"
          >
            PRINT ↗
          </button>
        </div>
      </div>

      {/* Professional Summary */}
      <div className="space-y-1.5">
        <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-muted">
          PROFESSIONAL SUMMARY
        </div>
        <p className="font-sans text-sm sm:text-[15px] text-ink leading-relaxed">
          Detail-oriented Software Developer and Information System graduate (STMIK Bandung, GPA 3.91) experienced in building, scaling, and maintaining full-stack web applications using C#, ASP.NET, PHP (Laravel / CodeIgniter), JavaScript, and React. Currently maintaining internal enterprise systems at PT. Bank Central Asia (Outsource), following prior roles engineering multi-tenant client portals at Ascentis Private Limited, building RESTful APIs at Wistkey, and leading Agile/Scrum product delivery at Aghatis Solution.
        </p>
      </div>

      {/* Work Experience */}
      <div>
        <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-muted mb-3">
          WORK EXPERIENCE
        </div>
        <div className="divide-y divide-ink/15 border-y border-ink/15">
          {ABOUT_TIMELINE.map((row) => (
            <article key={row.id} className="py-3.5 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 font-mono uppercase">
                <div className="text-[11.5px] tracking-[0.16em] text-ink font-medium">
                  {row.role} <span className="text-ink-muted font-normal">— {row.company}</span>
                </div>
                <span className="text-[10px] tracking-[0.18em] text-ink-muted shrink-0">
                  {row.period}
                </span>
              </div>
              {Array.isArray(row.bullets) && row.bullets.length > 0 && (
                <ul className="space-y-1 text-xs text-ink-soft leading-relaxed">
                  {row.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[8px] text-ink mt-1.5">
                        ◆
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </div>

      {/* Academic History & Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-4 rounded-xl border border-ink/15 bg-paper-card/70 space-y-2">
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-muted">
            ACADEMIC HISTORY
          </div>
          <div className="font-serif text-lg text-ink">
            {ABOUT_EDUCATION.school} <span className="text-sm text-ink-muted">({ABOUT_EDUCATION.period})</span>
          </div>
          <div className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-ink-soft">
            {ABOUT_EDUCATION.major}
          </div>
          <ul className="space-y-1 pt-1 text-xs text-ink-soft">
            {ABOUT_EDUCATION.highlights.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span aria-hidden="true" className="text-[8px] text-ink">
                  ◆
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 rounded-xl border border-ink/15 bg-paper-card/70 space-y-2.5">
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-muted">
            TECHNICAL SKILLS
          </div>
          {CV_SKILL_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <div className="font-mono text-[9px] tracking-[0.18em] uppercase text-ink-muted">
                {group.label}
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[9.5px] text-ink">
                {group.items.map((skill) => (
                  <span key={skill} className="px-2 py-0.5 rounded bg-ink/8">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-xl border border-ink/15 bg-paper-card/70 space-y-2">
        <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-muted">
          SELECTED SOFTWARE WORKS
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-ink-soft">
          <div>
            <span className="font-medium text-ink">Barterin</span> — Secondhand barter &amp; item-donation marketplace (PHP, CodeIgniter, MySQL, Scrum/Jira).
          </div>
          <div>
            <span className="font-medium text-ink">TrashEd</span> — ML 5-class waste classification Android app (Java, Google Cloud, Firebase).
          </div>
        </div>
      </div>
    </div>
  );
}
