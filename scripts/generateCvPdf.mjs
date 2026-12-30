import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const LEGACY_PDF = path.join(PUBLIC_DIR, 'cv-qolby-fahrul-rizky.pdf');
const OUT_ATS_PDF = path.join(PUBLIC_DIR, 'cv-qolby-fahrul-rizky-ats.pdf');
const OUT_CREATIVE_PDF = path.join(PUBLIC_DIR, 'cv-qolby-fahrul-rizky-creative.pdf');
const USER_DIR = path.join(os.tmpdir(), 'portfolio_cv_pdf_proc');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const ATS_HTML = /* html */ `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Qolby Fahrul Rizky — Software Developer CV (ATS)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Inter:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html, body {
      width: 210mm;
      height: 297mm;
      overflow: hidden;
      background: #efede4;
      color: #141311;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .sheet {
      position: relative;
      width: 210mm;
      height: 297mm;
      padding: 8mm 10.5mm;
      background: radial-gradient(circle at 50% 42%, #f4f2eb 0%, #efede4 60%, #e8e5da 100%);
      display: flex;
      flex-direction: column;
    }

    .cotton-grain {
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: 0.16;
      background-image: radial-gradient(rgba(20, 19, 17, 0.22) 0.45px, transparent 0.45px);
      background-size: 8px 8px;
    }

    .frame-outer {
      position: relative;
      z-index: 1;
      flex: 1;
      min-height: 0;
      border: 1.05px solid rgba(20, 19, 17, 0.52);
      border-radius: 3px;
      padding: 3px;
      display: flex;
      flex-direction: column;
    }

    .frame-inner {
      position: relative;
      flex: 1;
      min-height: 0;
      border: 0.65px solid rgba(20, 19, 17, 0.25);
      border-radius: 2px;
      padding: 4.4mm 7.8mm 3.8mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .corner-mark {
      position: absolute;
      width: 5px;
      height: 5px;
      background: #f4f2eb;
      border: 0.9px solid #141311;
      transform: rotate(45deg);
    }
    .corner-mark.tl { top: -3px; left: -3px; }
    .corner-mark.tr { top: -3px; right: -3px; }
    .corner-mark.bl { bottom: -3px; left: -3px; }
    .corner-mark.br { bottom: -3px; right: -3px; }

    /* Header Identity */
    .cv-header {
      text-align: center;
      padding-bottom: 2.1mm;
      border-bottom: 1px solid rgba(20, 19, 17, 0.26);
    }

    .crest-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin-bottom: 1.1mm;
    }
    .crest-line {
      flex: 1;
      max-width: 145px;
      height: 0.75px;
      background: rgba(20, 19, 17, 0.28);
    }

    .name-heading {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 21.5pt;
      font-weight: 700;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      color: #141311;
      line-height: 1.04;
    }

    .role-title {
      margin-top: 0.8mm;
      font-size: 9.4pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #36342f;
    }

    .contact-line {
      margin-top: 1.3mm;
      font-size: 8.1pt;
      font-weight: 400;
      line-height: 1.38;
      color: #36342f;
    }
    .contact-line a {
      color: #141311;
      font-weight: 500;
      text-decoration: none;
      border-bottom: 0.5px solid rgba(20, 19, 17, 0.35);
    }
    .sep {
      margin: 0 5px;
      color: rgba(20, 19, 17, 0.42);
    }

    /* Section Structure (Linear Single-Column ATS Order) */
    .cv-section {
      margin-top: 2.1mm;
    }

    .section-heading {
      font-size: 8.7pt;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #141311;
      padding-bottom: 0.65mm;
      margin-bottom: 1.3mm;
      border-bottom: 0.85px solid rgba(20, 19, 17, 0.34);
    }

    .body-text {
      font-size: 8.2pt;
      font-weight: 400;
      line-height: 1.34;
      color: #24221f;
    }

    /* Experience Items */
    .entry {
      margin-bottom: 1.75mm;
    }
    .entry:last-child {
      margin-bottom: 0;
    }

    .entry-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
    }
    .entry-title {
      font-size: 8.85pt;
      font-weight: 700;
      color: #141311;
      line-height: 1.24;
    }
    .entry-org {
      font-weight: 500;
      color: #4a4842;
    }
    .entry-date {
      font-size: 7.9pt;
      font-weight: 600;
      color: #3a3833;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    .ats-list {
      margin-top: 0.55mm;
      padding-left: 14px;
      list-style-type: disc;
      display: flex;
      flex-direction: column;
      gap: 0.5mm;
    }
    .ats-list li {
      font-size: 8pt;
      font-weight: 400;
      line-height: 1.31;
      color: #282622;
    }

    /* Skills Plain ATS Rows */
    .skills-list {
      display: flex;
      flex-direction: column;
      gap: 0.85mm;
    }
    .skill-row {
      font-size: 8.1pt;
      font-weight: 400;
      line-height: 1.32;
      color: #24221f;
    }
    .skill-row strong {
      font-weight: 700;
      color: #141311;
    }

    /* Selected Portfolio Works */
    .project-list {
      display: flex;
      flex-direction: column;
      gap: 1.45mm;
    }
    .project-item {
      font-size: 8pt;
      font-weight: 400;
      line-height: 1.31;
      color: #24221f;
    }
    .project-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 0.35mm;
    }
    .project-name {
      font-weight: 700;
      color: #141311;
    }
    .project-tech {
      font-size: 7.7pt;
      font-weight: 600;
      color: #4a4842;
      white-space: nowrap;
    }
    .project-link {
      color: #141311;
      font-weight: 500;
      text-decoration: none;
      border-bottom: 0.5px solid rgba(20, 19, 17, 0.35);
      font-size: 7.8pt;
    }

    /* Decorative Bottom Calligraphic Rune Ornament */
    .cv-ornament-footer {
      padding-top: 1.4mm;
      display: flex;
      justify-content: center;
      flex-shrink: 0;
    }
  </style>
</head>
<body>
  <main class="sheet">
    <div class="cotton-grain" aria-hidden="true"></div>
    <div class="frame-outer">
      <div class="frame-inner">
        <span class="corner-mark tl" aria-hidden="true"></span>
        <span class="corner-mark tr" aria-hidden="true"></span>
        <span class="corner-mark bl" aria-hidden="true"></span>
        <span class="corner-mark br" aria-hidden="true"></span>

        <div>
          <!-- Header Identity -->
          <header class="cv-header">
            <div class="crest-row" aria-hidden="true">
              <div class="crest-line"></div>
              <svg width="20" height="20" viewBox="0 0 64 64" fill="none">
                <polygon points="32,5 55,18.5 55,45.5 32,59 9,45.5 9,18.5" stroke="#141311" stroke-width="1.7" />
                <ellipse cx="32" cy="32" rx="25" ry="9.5" transform="rotate(-22 32 32)" stroke="#141311" stroke-width="1.5" />
                <circle cx="32" cy="32" r="10.5" fill="#f4f2eb" stroke="#141311" stroke-width="1.7" />
                <circle cx="32" cy="32" r="4" fill="#141311" />
                <circle cx="33.8" cy="30.2" r="1.2" fill="#f4f2eb" />
              </svg>
              <div class="crest-line"></div>
            </div>

            <h1 class="name-heading">Qolby Fahrul Rizky</h1>
            <p class="role-title">Software Developer</p>

            <p class="contact-line">
              <span>+62-85559400834</span>
              <span class="sep">|</span>
              <a href="mailto:qolbyrizky87008@gmail.com">qolbyrizky87008@gmail.com</a>
              <span class="sep">|</span>
              <span>Bandung, Indonesia</span>
              <br />
              <span>Portfolio: <a href="https://kafka.cloudvea.site">kafka.cloudvea.site</a></span>
              <span class="sep">|</span>
              <a href="https://www.linkedin.com/in/qolby-fahrul-rizky/">linkedin.com/in/qolby-fahrul-rizky</a>
              <span class="sep">|</span>
              <a href="https://github.com/Qcumber19">github.com/Qcumber19</a>
            </p>
          </header>

          <!-- Professional Summary -->
          <section class="cv-section">
            <h2 class="section-heading">Professional Summary</h2>
            <p class="body-text">
              Detail-oriented <strong>Software Developer</strong> and Information System graduate (STMIK Bandung, <strong>GPA 3.91</strong>) experienced in building, scaling, and maintaining full-stack web applications using <strong>C#</strong>, <strong>ASP.NET</strong>, <strong>PHP (Laravel / CodeIgniter)</strong>, <strong>JavaScript</strong>, and <strong>React</strong>. Currently developing mission-critical internal banking software at <strong>PT. Bank Central Asia (Outsource)</strong>, with prior hands-on experience engineering multi-tenant portals at Ascentis Private Limited, developing RESTful APIs at Wistkey, and leading Agile/Scrum product delivery at Aghatis Solution. Skilled at translating user requirements into clean, sustainable architecture, relational database queries (SQL Server, PostgreSQL, MySQL), cloud integrations (Google Cloud Platform, Firebase), and practical AI/ML workflows.
            </p>
          </section>

          <!-- Work Experience -->
          <section class="cv-section">
            <h2 class="section-heading">Work Experience</h2>

            <article class="entry">
              <div class="entry-row">
                <h3 class="entry-title">
                  Programmer <span class="entry-org">— PT. Bank Central Asia (Outsource)</span>
                </h3>
                <span class="entry-date">Oct 2023 – Present</span>
              </div>
              <ul class="ats-list">
                <li>Designed, developed, and maintained internal enterprise web applications using <strong>C#</strong>, <strong>ASP.NET</strong>, and <strong>SQL Server</strong>, improving daily operational workflows, data reliability, and staff user experience.</li>
                <li>Provided end-to-end daily production support, root-cause incident troubleshooting, defect resolution, and targeted feature enhancements tailored to internal stakeholder requests.</li>
                <li>Collaborated closely with cross-functional engineering, QA, and business teams to debug legacy bottlenecks, refine queries, and optimize application speed and maintainability.</li>
              </ul>
            </article>

            <article class="entry">
              <div class="entry-row">
                <h3 class="entry-title">
                  Web Developer <span class="entry-org">— Wistkey</span>
                </h3>
                <span class="entry-date">Mar 2023 – May 2023</span>
              </div>
              <ul class="ats-list">
                <li>Architected and built modular backend <strong>RESTful APIs</strong> in <strong>Laravel</strong> and <strong>PHP</strong>, handling request validation, routing, and relational data persistence for web modules.</li>
                <li>Developed and implemented responsive, cross-browser web user interfaces using <strong>HTML</strong>, <strong>CSS</strong>, <strong>JavaScript</strong>, and <strong>jQuery</strong> connected seamlessly to backend services.</li>
              </ul>
            </article>

            <article class="entry">
              <div class="entry-row">
                <h3 class="entry-title">
                  Founder &amp; Developer <span class="entry-org">— Aghatis Solution</span>
                </h3>
                <span class="entry-date">Feb 2022 – Sept 2022</span>
              </div>
              <ul class="ats-list">
                <li>Directed product planning, sprint cadence, task breakdown, and team velocity tracking using <strong>Scrum</strong> methodology and <strong>Jira</strong> for the Barterin marketplace project.</li>
                <li>Conducted competitive analysis on the secondhand marketplace sector alongside structured user interviews to validate item barter and donation product requirements.</li>
                <li>Co-designed application interfaces and converted UI prototypes directly into production frontend pages built with <strong>CodeIgniter</strong>, <strong>PHP</strong>, <strong>MySQL</strong>, HTML, CSS, and JavaScript.</li>
              </ul>
            </article>

            <article class="entry">
              <div class="entry-row">
                <h3 class="entry-title">
                  Fullstack Developer <span class="entry-org">— Ascentis Private Limited (Internship)</span>
                </h3>
                <span class="entry-date">Sept 2021 – Feb 2022</span>
              </div>
              <ul class="ats-list">
                <li>Engineered new product features and modified backend API integrations across both the <strong>Ascentis Member Portal (AMP)</strong> and <strong>Admin Portal</strong> utilizing <strong>ASP.NET</strong>, <strong>C#</strong>, and <strong>PostgreSQL</strong>.</li>
                <li>Enhanced multi-tenant content management modules and updated customizable storefront website displays used by client tenants to administer features and member records.</li>
              </ul>
            </article>
          </section>

          <!-- Academic History -->
          <section class="cv-section">
            <h2 class="section-heading">Academic History</h2>
            <article class="entry">
              <div class="entry-row">
                <h3 class="entry-title">
                  STMIK Bandung <span class="entry-org">— Bachelor of Information System (<strong>GPA: 3.91</strong>)</span>
                </h3>
                <span class="entry-date">2018 – 2022</span>
              </div>
              <ul class="ats-list">
                <li>Vice Leader of Hima Sistem Informasi; Core Team of Google Developer System Club (organizing developer study sessions and collaborative technical initiatives).</li>
              </ul>
            </article>
          </section>

          <!-- Technical Skills -->
          <section class="cv-section">
            <h2 class="section-heading">Technical Skills</h2>
            <div class="skills-list">
              <p class="skill-row">
                <strong>Languages &amp; Frameworks:</strong> C#, ASP.NET, PHP, Laravel, CodeIgniter, HTML, CSS, JavaScript, jQuery, React
              </p>
              <p class="skill-row">
                <strong>Databases:</strong> MySQL, PostgreSQL, NoSQL, SQL Server
              </p>
              <p class="skill-row">
                <strong>Cloud, APIs &amp; Workflow:</strong> Firebase, Google Cloud Computing (GCP), RESTful APIs, Git, Scrum, Jira
              </p>
            </div>
          </section>

          <!-- Selected Portfolio Works -->
          <section class="cv-section">
            <h2 class="section-heading">Selected Portfolio Works</h2>
            <div class="project-list">
              <div class="project-item">
                <div class="project-head">
                  <span class="project-name">Barterin — Marketplace Platform</span>
                  <span class="project-tech">PHP • CodeIgniter • MySQL • HTML • CSS • JS</span>
                </div>
                <p>
                  Secondhand marketplace supporting peer-to-peer item bartering and charitable item donation. Managed sprints with Scrum &amp; Jira, led user research interviews, and built the frontend web experience in CodeIgniter, PHP, and MySQL.
                </p>
              </div>

              <div class="project-item">
                <div class="project-head">
                  <span class="project-name">TrashEd — Waste Classification Application</span>
                  <span class="project-tech">Java • Google Cloud (GCP) • Firebase • ML</span>
                </div>
                <p>
                  6-person multidisciplinary Android capstone classifying 5 waste types (Plastic, Cardboard, Paper, Metal, Glass) alongside recycling education guides. Engineered cloud backend services on Google Cloud Platform &amp; Firebase and assisted Java Android integration —
                  <a class="project-link" href="https://github.com/Qcumber19/Trash-education">github.com/Qcumber19/Trash-education</a>.
                </p>
              </div>
            </div>
          </section>
        </div>

        <!-- Decorative Archival Rune Footer Ornament -->
        <div class="cv-ornament-footer" aria-hidden="true">
          <svg width="240" height="15" viewBox="0 0 260 22" fill="none">
            <line x1="0" y1="11" x2="72" y2="11" stroke="#141311" stroke-opacity="0.22" stroke-width="0.8" />
            <line x1="188" y1="11" x2="260" y2="11" stroke="#141311" stroke-opacity="0.22" stroke-width="0.8" />
            <path d="M58 11 C76 4, 96 4, 114 10 C120 12, 125 11, 130 11" stroke="#141311" stroke-opacity="0.65" stroke-width="1" stroke-linecap="round" />
            <path d="M202 11 C184 4, 164 4, 146 10 C140 12, 135 11, 130 11" stroke="#141311" stroke-opacity="0.65" stroke-width="1" stroke-linecap="round" />
            <rect x="89" y="8.5" width="4.5" height="4.5" transform="rotate(45 91.25 10.75)" fill="#efede4" stroke="#141311" stroke-width="0.9" />
            <rect x="166.5" y="8.5" width="4.5" height="4.5" transform="rotate(45 168.75 10.75)" fill="#efede4" stroke="#141311" stroke-width="0.9" />
            <path d="M130 4.5 L131.8 9.2 L136.5 11 L131.8 12.8 L130 17.5 L128.2 12.8 L123.5 11 L128.2 9.2 Z" fill="#141311" />
          </svg>
        </div>
      </div>
    </div>
  </main>
</body>
</html>`;

const CREATIVE_HTML = /* html */ `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Qolby Fahrul Rizky — Creative Editorial Software Developer CV</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap"
    rel="stylesheet"
  />
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html, body {
      width: 210mm;
      height: 297mm;
      overflow: hidden;
      background: #efede4;
      color: #141311;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .sheet {
      position: relative;
      width: 210mm;
      height: 297mm;
      padding: 8.5mm 10.5mm;
      background: radial-gradient(circle at 50% 42%, #f4f2eb 0%, #efede4 58%, #e8e5da 100%);
      display: flex;
      flex-direction: column;
    }

    .cotton-grain {
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: 0.2;
      background-image: radial-gradient(rgba(20, 19, 17, 0.24) 0.45px, transparent 0.45px);
      background-size: 7px 7px;
    }

    .watermark-sigil {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -48%);
      width: 138mm;
      height: 138mm;
      opacity: 0.045;
      pointer-events: none;
    }

    .frame-outer {
      position: relative;
      z-index: 1;
      flex: 1;
      min-height: 0;
      border: 1.1px solid rgba(20, 19, 17, 0.56);
      border-radius: 3px;
      padding: 3.5px;
      display: flex;
      flex-direction: column;
    }

    .frame-inner {
      position: relative;
      flex: 1;
      min-height: 0;
      border: 0.65px solid rgba(20, 19, 17, 0.28);
      border-radius: 2px;
      padding: 4.8mm 7.8mm 4mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .corner-mark {
      position: absolute;
      width: 5.5px;
      height: 5.5px;
      background: #f4f2eb;
      border: 0.95px solid #141311;
      transform: rotate(45deg);
    }
    .corner-mark.tl { top: -3.2px; left: -3.2px; }
    .corner-mark.tr { top: -3.2px; right: -3.2px; }
    .corner-mark.bl { bottom: -3.2px; left: -3.2px; }
    .corner-mark.br { bottom: -3.2px; right: -3.2px; }

    .mono { font-family: 'IBM Plex Mono', Consolas, monospace; }
    .serif { font-family: 'Cormorant Garamond', Georgia, serif; }
    .sans { font-family: 'Inter', system-ui, -apple-system, sans-serif; }

    /* Top Archival Plate Metadata Bar */
    .plate-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 7.2px;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #6e6b62;
      padding-bottom: 1.6mm;
    }

    .header-block {
      text-align: center;
      padding-bottom: 2.4mm;
      border-bottom: 0.85px solid rgba(20, 19, 17, 0.24);
    }

    .crest-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin-bottom: 1.3mm;
    }
    .crest-line {
      flex: 1;
      max-width: 140px;
      height: 0.75px;
      background: rgba(20, 19, 17, 0.28);
    }

    .name-heading {
      font-size: 24pt;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #141311;
      line-height: 1.04;
    }

    .role-subtitle {
      margin-top: 1mm;
      font-size: 8px;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #4e4c45;
    }

    .contact-strip {
      margin-top: 1.6mm;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 3px 8px;
      font-size: 7.4px;
      letter-spacing: 0.08em;
      color: #4e4c45;
    }
    .contact-strip a {
      color: #141311;
      text-decoration: none;
      border-bottom: 0.5px solid rgba(20, 19, 17, 0.35);
    }
    .contact-sep {
      color: rgba(20, 19, 17, 0.35);
    }

    /* Section Headings */
    .section-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 7.6px;
      font-weight: 500;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #141311;
      margin-bottom: 1.5mm;
    }
    .section-label::after {
      content: '';
      flex: 1;
      height: 0.6px;
      background: rgba(20, 19, 17, 0.24);
    }

    .summary-section {
      padding: 2.2mm 0 2.1mm;
      border-bottom: 0.75px solid rgba(20, 19, 17, 0.18);
    }
    .summary-text {
      font-size: 9.4pt;
      line-height: 1.35;
      color: #24221f;
    }

    /* Timeline Work Experience */
    .experience-section {
      padding: 2.2mm 0 1.8mm;
    }
    .timeline-track {
      position: relative;
      padding-left: 4mm;
      border-left: 0.7px solid rgba(20, 19, 17, 0.26);
    }
    .exp-item {
      position: relative;
      padding-bottom: 1.8mm;
      margin-bottom: 1.8mm;
      border-bottom: 0.5px dashed rgba(20, 19, 17, 0.16);
    }
    .exp-item:last-child {
      padding-bottom: 0;
      margin-bottom: 0;
      border-bottom: none;
    }
    .exp-node {
      position: absolute;
      left: -6.05mm;
      top: 4px;
      width: 4.2px;
      height: 4.2px;
      background: #f4f2eb;
      border: 0.9px solid #141311;
      transform: rotate(45deg);
    }
    .exp-header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 0.65mm;
    }
    .exp-title {
      font-size: 10.8pt;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: #141311;
    }
    .exp-company {
      font-weight: 400;
      font-style: italic;
      color: #4e4c45;
    }
    .exp-period {
      font-size: 7.3px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #6e6b62;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .bullet-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.6mm;
    }
    .bullet-list li {
      position: relative;
      padding-left: 10px;
      font-size: 7.75pt;
      line-height: 1.3;
      color: #32302b;
    }
    .bullet-list li::before {
      content: '◆';
      position: absolute;
      left: 0;
      top: 1px;
      font-size: 5.2px;
      color: #141311;
    }

    /* Two-column Lower Atelier Spread */
    .lower-grid {
      position: relative;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6.5mm;
      padding-top: 2.2mm;
      border-top: 0.8px solid rgba(20, 19, 17, 0.24);
    }
    .lower-grid::before {
      content: '';
      position: absolute;
      left: 50%;
      top: 2.2mm;
      bottom: 1mm;
      width: 0.65px;
      background: rgba(20, 19, 17, 0.2);
    }

    .edu-card {
      background: rgba(245, 243, 236, 0.88);
      border: 0.65px solid rgba(20, 19, 17, 0.22);
      border-radius: 3px;
      padding: 2mm 2.8mm;
      margin-bottom: 2mm;
    }
    .edu-school-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
    }
    .edu-school {
      font-size: 10.6pt;
      font-weight: 600;
      color: #141311;
    }
    .edu-major {
      font-size: 7.2px;
      letter-spacing: 0.13em;
      text-transform: uppercase;
      color: #4e4c45;
      margin: 0.5mm 0 1mm;
    }

    .work-mini-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 1.5mm;
    }
    .work-mini-list li {
      font-size: 7.75pt;
      line-height: 1.32;
      color: #32302b;
    }
    .work-mini-title {
      font-weight: 600;
      color: #141311;
    }
    .work-mini-stack {
      font-size: 6.9px;
      letter-spacing: 0.08em;
      color: #6e6b62;
      display: block;
      margin-top: 0.3mm;
    }
    .work-mini-link {
      font-size: 6.9px;
      color: #4e4c45;
      text-decoration: none;
      border-bottom: 0.4px solid rgba(20, 19, 17, 0.3);
    }

    .skill-group {
      margin-bottom: 2.1mm;
    }
    .skill-group:last-child {
      margin-bottom: 0;
    }
    .skill-cat {
      font-size: 6.8px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #6e6b62;
      margin-bottom: 0.95mm;
    }
    .pill-wrap {
      display: flex;
      flex-wrap: wrap;
      gap: 3px;
    }
    .skill-pill {
      font-size: 7px;
      letter-spacing: 0.05em;
      color: #141311;
      background: rgba(20, 19, 17, 0.06);
      border: 0.55px solid rgba(20, 19, 17, 0.16);
      border-radius: 2px;
      padding: 1.4px 5px;
    }

    /* Bottom Calligraphic Rune Ornament */
    .cv-footer {
      padding-top: 1.2mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.9mm;
      flex-shrink: 0;
    }
    .colophon {
      font-size: 6.6px;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #6e6b62;
    }
  </style>
</head>
<body>
  <main class="sheet">
    <div class="cotton-grain" aria-hidden="true"></div>
    <svg class="watermark-sigil" viewBox="0 0 600 600" fill="none" aria-hidden="true">
      <polygon points="300,52 514.77,176 514.77,424 300,548 85.23,424 85.23,176" stroke="#141311" stroke-width="2" />
      <polygon points="300,32 532.09,166 532.09,434 300,568 67.91,434 67.91,166" stroke="#141311" stroke-width="1.2" stroke-dasharray="5 7" />
      <circle cx="300" cy="300" r="145" stroke="#141311" stroke-width="1.2" />
      <rect x="252" y="252" width="96" height="96" transform="rotate(45 300 300)" stroke="#141311" stroke-width="1.2" />
    </svg>

    <div class="frame-outer">
      <div class="frame-inner">
        <span class="corner-mark tl"></span>
        <span class="corner-mark tr"></span>
        <span class="corner-mark bl"></span>
        <span class="corner-mark br"></span>

        <div>
          <div class="plate-bar mono">
            <span>EDITION 2026 • CREATIVE ARCHIVE</span>
            <span>QOLBY FAHRUL RIZKY • SOFTWARE DEVELOPER</span>
          </div>

          <header class="header-block">
            <div class="crest-row" aria-hidden="true">
              <div class="crest-line"></div>
              <svg width="22" height="22" viewBox="0 0 64 64" fill="none">
                <polygon points="32,5 55,18.5 55,45.5 32,59 9,45.5 9,18.5" stroke="#141311" stroke-width="1.6" />
                <ellipse cx="32" cy="32" rx="25" ry="9.5" transform="rotate(-22 32 32)" stroke="#141311" stroke-width="1.4" />
                <circle cx="32" cy="32" r="10.5" fill="#f4f2eb" stroke="#141311" stroke-width="1.6" />
                <circle cx="32" cy="32" r="4" fill="#141311" />
                <circle cx="33.8" cy="30.2" r="1.2" fill="#f4f2eb" />
              </svg>
              <div class="crest-line"></div>
            </div>

            <h1 class="name-heading serif">QOLBY FAHRUL RIZKY</h1>
            <p class="role-subtitle mono">SOFTWARE DEVELOPER  •  FULLSTACK &amp; BACKEND SYSTEMS</p>

            <div class="contact-strip mono">
              <span>+62-85559400834</span>
              <span class="contact-sep">•</span>
              <a href="mailto:qolbyrizky87008@gmail.com">qolbyrizky87008@gmail.com</a>
              <span class="contact-sep">•</span>
              <span>Bandung, Indonesia</span>
              <span class="contact-sep" style="flex-basis: 100%; height: 0; overflow: hidden;"></span>
              <span>Portfolio: <a href="https://kafka.cloudvea.site">kafka.cloudvea.site</a></span>
              <span class="contact-sep">•</span>
              <a href="https://www.linkedin.com/in/qolby-fahrul-rizky/">linkedin.com/in/qolby-fahrul-rizky</a>
              <span class="contact-sep">•</span>
              <a href="https://github.com/Qcumber19">github.com/Qcumber19</a>
            </div>
          </header>

          <section class="summary-section">
            <h2 class="section-label mono">01 / PROFILE &amp; ENGINEERING PRACTICE</h2>
            <p class="summary-text serif">
              Detail-oriented <strong>Software Developer</strong> and Information System graduate (STMIK Bandung, <strong>GPA 3.91</strong>) with proven experience designing, building, and supporting web systems using C#, ASP.NET, PHP (Laravel / CodeIgniter), JavaScript, and React. Currently maintaining internal enterprise applications at PT. Bank Central Asia (Outsource), following hands-on delivery across multi-tenant client portals, RESTful APIs, cloud services, and Agile product sprints.
            </p>
          </section>

          <section class="experience-section">
            <h2 class="section-label mono">02 / CHRONOLOGY OF WORK</h2>
            <div class="timeline-track">
              <article class="exp-item">
                <span class="exp-node" aria-hidden="true"></span>
                <div class="exp-header">
                  <h3 class="exp-title serif">
                    Programmer <span class="exp-company">— PT. Bank Central Asia (Outsource)</span>
                  </h3>
                  <span class="exp-period mono">Oct 2023 – Present</span>
                </div>
                <ul class="bullet-list sans">
                  <li>Developed, maintained, and enhanced internal enterprise web applications using C#, ASP.NET, and SQL Server to streamline operational workflows.</li>
                  <li>Delivered daily production support, root-cause troubleshooting, bug fixes, and new feature releases aligned with business requirements.</li>
                  <li>Collaborated with engineering and operations teams to diagnose issues, refine queries, and optimize overall system performance.</li>
                </ul>
              </article>

              <article class="exp-item">
                <span class="exp-node" aria-hidden="true"></span>
                <div class="exp-header">
                  <h3 class="exp-title serif">
                    Web Developer <span class="entry-org exp-company">— Wistkey</span>
                  </h3>
                  <span class="exp-period mono">Mar 2023 – May 2023</span>
                </div>
                <ul class="bullet-list sans">
                  <li>Architected backend RESTful APIs using Laravel and PHP, structuring validation, routing, and relational data access.</li>
                  <li>Implemented responsive, interactive web user interfaces using HTML, CSS, JavaScript, and jQuery integrated cleanly with backend endpoints.</li>
                </ul>
              </article>

              <article class="exp-item">
                <span class="exp-node" aria-hidden="true"></span>
                <div class="exp-header">
                  <h3 class="exp-title serif">
                    Founder &amp; Developer <span class="exp-company">— Aghatis Solution</span>
                  </h3>
                  <span class="exp-period mono">Feb 2022 – Sept 2022</span>
                </div>
                <ul class="bullet-list sans">
                  <li>Led project planning, Scrum sprint management, and Jira progress tracking while conducting marketplace research and user interviews.</li>
                  <li>Co-designed product flows and converted UI prototypes into full-stack Barterin web pages using CodeIgniter, PHP, MySQL, HTML, CSS, and JS.</li>
                </ul>
              </article>

              <article class="exp-item">
                <span class="exp-node" aria-hidden="true"></span>
                <div class="exp-header">
                  <h3 class="exp-title serif">
                    Fullstack Developer <span class="exp-company">— Ascentis Private Limited (Internship)</span>
                  </h3>
                  <span class="exp-period mono">Sept 2021 – Feb 2022</span>
                </div>
                <ul class="bullet-list sans">
                  <li>Built new features and modified backend APIs across both Ascentis Member and Admin Portals using ASP.NET, C#, and PostgreSQL.</li>
                  <li>Enhanced multi-tenant storefront display controls, membership directory tooling, and existing portal capabilities for client tenants.</li>
                </ul>
              </article>
            </div>
          </section>

          <div class="lower-grid">
            <div>
              <h2 class="section-label mono">03 / ACADEMIC HISTORY</h2>
              <div class="edu-card">
                <div class="edu-school-row">
                  <span class="edu-school serif">STMIK Bandung</span>
                  <span class="exp-period mono">2018 – 2022</span>
                </div>
                <div class="edu-major mono">Information System  •  GPA: 3.91</div>
                <ul class="bullet-list sans">
                  <li>Vice Leader of Hima Sistem Informasi</li>
                  <li>Core Team of Google Developer System Club</li>
                </ul>
              </div>

              <h2 class="section-label mono" style="margin-top: 1.8mm;">04 / SELECTED WORKS</h2>
              <ul class="work-mini-list sans">
                <li>
                  <span class="work-mini-title">Barterin — Marketplace Platform</span><br />
                  Secondhand marketplace for item bartering &amp; donation. Managed Scrum/Jira sprints, ran user research interviews, and converted UI flows into PHP &amp; CodeIgniter views.
                  <span class="work-mini-stack mono">PHP • CODEIGNITER • MYSQL • SCRUM / JIRA</span>
                </li>
                <li>
                  <span class="work-mini-title">TrashEd — Waste Classification App</span><br />
                  Team of 6 capstone classifying 5 waste types via ML. Engineered GCP &amp; Firebase cloud services and contributed Java Android frontend/backend logic<br />
                  <a class="work-mini-link mono" style="white-space: nowrap;" href="https://github.com/Qcumber19/Trash-education">github.com/Qcumber19/Trash-education</a>
                  <span class="work-mini-stack mono">JAVA • GOOGLE CLOUD • FIREBASE • ML</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 class="section-label mono">05 / TECHNICAL STACK &amp; CAPABILITIES</h2>

              <div class="skill-group">
                <div class="skill-cat mono">LANGUAGES &amp; FRAMEWORKS</div>
                <div class="pill-wrap mono">
                  <span class="skill-pill">C#</span>
                  <span class="skill-pill">ASP.NET</span>
                  <span class="skill-pill">PHP</span>
                  <span class="skill-pill">Laravel</span>
                  <span class="skill-pill">CodeIgniter</span>
                  <span class="skill-pill">HTML / CSS</span>
                  <span class="skill-pill">JavaScript</span>
                  <span class="skill-pill">jQuery</span>
                  <span class="skill-pill">React</span>
                </div>
              </div>

              <div class="skill-group">
                <div class="skill-cat mono">DATABASES</div>
                <div class="pill-wrap mono">
                  <span class="skill-pill">MySQL</span>
                  <span class="skill-pill">PostgreSQL</span>
                  <span class="skill-pill">NoSQL</span>
                  <span class="skill-pill">SQL Server</span>
                </div>
              </div>

              <div class="skill-group">
                <div class="skill-cat mono">CLOUD, APIS &amp; ARCHITECTURE</div>
                <div class="pill-wrap mono">
                  <span class="skill-pill">Firebase</span>
                  <span class="skill-pill">Google Cloud (GCP)</span>
                  <span class="skill-pill">RESTful APIs</span>
                  <span class="skill-pill">System Design</span>
                </div>
              </div>

              <div class="skill-group">
                <div class="skill-cat mono">ENGINEERING WORKFLOW</div>
                <div class="pill-wrap mono">
                  <span class="skill-pill">Git</span>
                  <span class="skill-pill">Scrum</span>
                  <span class="skill-pill">Jira</span>
                  <span class="skill-pill">Clean Code</span>
                  <span class="skill-pill">UI/UX Implementation</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer class="cv-footer">
          <svg width="240" height="15" viewBox="0 0 260 22" fill="none" aria-hidden="true">
            <line x1="0" y1="11" x2="72" y2="11" stroke="#141311" stroke-opacity="0.22" stroke-width="0.8" />
            <line x1="188" y1="11" x2="260" y2="11" stroke="#141311" stroke-opacity="0.22" stroke-width="0.8" />
            <path d="M58 11 C76 4, 96 4, 114 10 C120 12, 125 11, 130 11" stroke="#141311" stroke-opacity="0.65" stroke-width="1" stroke-linecap="round" />
            <path d="M202 11 C184 4, 164 4, 146 10 C140 12, 135 11, 130 11" stroke="#141311" stroke-opacity="0.65" stroke-width="1" stroke-linecap="round" />
            <rect x="89" y="8.5" width="4.5" height="4.5" transform="rotate(45 91.25 10.75)" fill="#efede4" stroke="#141311" stroke-width="0.9" />
            <rect x="166.5" y="8.5" width="4.5" height="4.5" transform="rotate(45 168.75 10.75)" fill="#efede4" stroke="#141311" stroke-width="0.9" />
            <path d="M130 4.5 L131.8 9.2 L136.5 11 L131.8 12.8 L130 17.5 L128.2 12.8 L123.5 11 L128.2 9.2 Z" fill="#141311" />
          </svg>
          <span class="colophon mono">QOLBY FAHRUL RIZKY  •  SOFTWARE DEVELOPER  •  ARCHIVAL DOSSIER</span>
        </footer>
      </div>
    </div>
  </main>
</body>
</html>`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWsUrl(port) {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const pages = await res.json();
      const target = pages.find((p) => p.type === 'page');
      if (target?.webSocketDebuggerUrl) return target.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('Chrome CDP timeout');
}

async function renderHtmlToPdf(send, pageUrl, outPath) {
  await send('Page.navigate', { url: pageUrl });
  for (let i = 0; i < 40; i++) {
    const res = await send('Runtime.evaluate', {
      expression: `document.readyState === 'complete' && Boolean(document.querySelector('.name-heading'))`,
      returnByValue: true,
    });
    if (res.result?.value) break;
    await sleep(150);
  }
  await send('Runtime.evaluate', {
    expression: 'Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))])',
    awaitPromise: true,
  });
  await sleep(300);

  const { data } = await send('Page.printToPDF', {
    landscape: false,
    displayHeaderFooter: false,
    printBackground: true,
    scale: 1,
    paperWidth: 8.27,
    paperHeight: 11.69,
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 0,
    preferCSSPageSize: true,
  });

  const buf = Buffer.from(data, 'base64');
  fs.writeFileSync(outPath, buf);
  console.log(`Generated ${outPath} (${(buf.length / 1024).toFixed(1)} KB)`);
}

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.mkdirSync(USER_DIR, { recursive: true });
if (fs.existsSync(LEGACY_PDF)) {
  fs.rmSync(LEGACY_PDF, { force: true });
}

const ROUTES = {
  '/ats': ATS_HTML,
  '/creative': CREATIVE_HTML,
};

const server = http.createServer((req, res) => {
  const key = (req.url || '/ats').split('?')[0];
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(ROUTES[key] || ATS_HTML);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port: httpPort } = server.address();
const baseUrl = `http://127.0.0.1:${httpPort}`;
const cdpPort = 9378;

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${cdpPort}`,
  '--no-first-run',
  '--no-default-browser-check',
  `--user-data-dir=${USER_DIR}`,
  `${baseUrl}/ats`,
], { stdio: 'ignore' });

try {
  const ws = new WebSocket(await getWsUrl(cdpPort));
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

  let seq = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = seq++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send('Runtime.enable');
  await send('Page.enable');

  await renderHtmlToPdf(send, `${baseUrl}/ats`, OUT_ATS_PDF);
  await renderHtmlToPdf(send, `${baseUrl}/creative`, OUT_CREATIVE_PDF);

  ws.close();
} finally {
  try { chrome.kill('SIGKILL'); } catch {}
  try { server.closeAllConnections?.(); server.close(); } catch {}
  try { fs.rmSync(USER_DIR, { recursive: true, force: true }); } catch {}
}
