import { PRACTICE_DISCIPLINES } from '../../config/portfolioData.js';

export function AboutModalContent() {
  return (
    <div className="space-y-5 text-sm text-ink-soft leading-relaxed">
      <p className="font-serif text-xl sm:text-2xl text-ink leading-snug">
        Qolby Fahrul Rizky is a Software Developer and designer from Bandung, Indonesia (STMIK Bandung, Information System — GPA 3.91) bridging reliable backend systems with expressive visual craft.
      </p>
      <p>
        From enterprise C# and ASP.NET banking tools at PT. Bank Central Asia to Laravel APIs, Google Cloud services, Scrum product leadership, and 2 years of freelance logo &amp; vector design, every project pairs structured engineering with deliberate user experience.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        {PRACTICE_DISCIPLINES.map((item) => (
          <div key={item.label} className="p-4 rounded-xl border border-ink/15 bg-paper-card/70">
            <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-ink-muted mb-1">
              {item.label}
            </div>
            <div className="font-serif text-lg text-ink mb-1">{item.title}</div>
            <p className="text-xs text-ink-soft">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
