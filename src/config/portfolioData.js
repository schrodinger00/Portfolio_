/**
 * Default .glb/.gltf model paths placed inside `public/models/`.
 * Set either slot to `null` to fall back to the procedural sculpture.
 */
export const DEFAULT_MODEL_URLS = {
  handsUrl: `${import.meta.env.BASE_URL}models/hands-final.glb`,
  eyeUrl: `${import.meta.env.BASE_URL}models/eye-final.glb`,
  aboutHandsUrl: `${import.meta.env.BASE_URL}models/hands-adam.glb`,
};

export const TAROT_CARDS_META = {
  left: {
    side: 'left',
    plate: 'PLATE I',
    technique: 'ARCHIVAL ETCH',
    title: '01 / ENGINEERING',
    subtitle: 'TYPESCRIPT • REACT • WEBGL',
    modalTitle: 'Plate I — The Architect',
    modalSubtitle: 'Procedural Copperplate Etch',
  },
  right: {
    side: 'right',
    plate: 'PLATE II',
    technique: 'DRYPOINT INK',
    title: '02 / ILLUSTRATION',
    subtitle: 'INK • SKETCHBOOK • 3D',
    modalTitle: 'Plate II — The Horizon',
    modalSubtitle: 'Drypoint Ridge & Ink Study',
  },
};

export const NAV_ITEMS = [
  { id: 'projects', label: 'PROJECTS' },
  { id: 'artwork', label: 'ARTWORK' },
  { id: 'about', label: 'ABOUT' },
  { id: 'contact', label: 'CONTACT' },
];

export const MODAL_HEADERS = {
  projects: {
    eyebrow: '01 / SELECTED SYSTEMS',
    title: 'Engineering & Shader Studies',
  },
  artwork: {
    eyebrow: '02 / COPPERPLATE & SKETCHBOOK',
    title: 'Archival Ink Plates',
  },
  about: {
    eyebrow: '03 / MONOGRAPH & PRACTICE',
    title: 'Between Nib & Shader',
  },
  resume: {
    eyebrow: '03A / CURRICULUM VITAE',
    title: 'Atelier Dossier & Résumé',
  },
  contact: {
    eyebrow: '04 / CORRESPONDENCE',
    title: 'Studio Inquiries',
  },
};

export const STUDIO_FEATURES = {
  showShaderDrawer: true,
  showAboutHandsStudio: true,
  showCardSwapButtons: true,
  enableHeroCardPortals: true,
};

export const ARTWORK_SPREADS = [
  {
    id: 'spread-1',
    left: {
      roman: 'I',
      title: 'SERAPH OF ASH',
      caption: 'FOLIO I • SUMI INK & G-PEN',
      variant: 0,
      imageUrl: null,
      year: '2026',
      medium: 'Sumi Ink & Tachikawa G-Pen on 300gsm Cold-Press Rag',
      dimensions: '29.7 × 42.0 cm',
      notes:
        'Multi-pass directional crosshatching study balancing deep feathered plumes against untouched cream paper highlights.',
    },
    right: {
      roman: 'II',
      title: 'BREAKWATER HORIZON',
      caption: 'FOLIO II • DRYPOINT & STIPPLE',
      variant: 1,
      imageUrl: null,
      year: '2026',
      medium: 'Drypoint Needle & Archival India Ink',
      dimensions: '29.7 × 42.0 cm',
      notes:
        'Coastal monolith study constructed purely from horizontal wave contour lines and fine stippled spray.',
    },
  },
  {
    id: 'spread-2',
    left: {
      roman: 'III',
      title: 'SOLAR ASTROLABE',
      caption: 'FOLIO III • COPPERPLATE ETCH',
      variant: 2,
      imageUrl: null,
      year: '2025',
      medium: 'Copperplate Etch & Ruler Ink Drafting',
      dimensions: '24.0 × 32.0 cm',
      notes:
        'Geometric armillary instrument diagram exploring concentric brass orbits, solstice ticks, and central sightline.',
    },
    right: {
      roman: 'IV',
      title: 'RELIQUARY HAND',
      caption: 'FOLIO IV • NIB CROSSHATCH',
      variant: 3,
      imageUrl: null,
      year: '2025',
      medium: 'Crowquill Nib & Iron Gall Ink',
      dimensions: '24.0 × 32.0 cm',
      notes:
        'Anatomical gesture drawing bridging classical chiaroscuro wrist shadow with suspended geometric facets.',
    },
  },
  {
    id: 'spread-3',
    left: {
      roman: 'V',
      title: 'BASALT MONOLITH',
      caption: 'FOLIO V • ARCHITECTURAL INK',
      variant: 4,
      imageUrl: null,
      year: '2025',
      medium: 'Technical Fineliner & Wash on Cotton Vellum',
      dimensions: '29.7 × 42.0 cm',
      notes:
        'Brutalist vertical elevation carved from stark columnar shadow hatching and hairline atmospheric perspective.',
    },
    right: {
      roman: 'VI',
      title: 'ECLIPSE PENDULUM',
      caption: 'FOLIO VI • NOCTURNE PLATE',
      variant: 5,
      imageUrl: null,
      year: '2024',
      medium: 'White Chalk & Dense Sumi Ground',
      dimensions: '24.0 × 32.0 cm',
      notes:
        'Nocturne occult instrument balancing suspended plumb weight against lunar phase increments.',
    },
  },
];

export const PROJECT_FILTERS = [
  { id: 'all', label: 'ALL' },
  { id: 'fullstack', label: 'FULLSTACK & API' },
  { id: 'product', label: 'CLOUD, PRODUCT & UI' },
];

export const PROJECT_ARCHIVE = [
  {
    id: 'bca-internal-apps',
    plate: 'PLATE I',
    templateLabel: 'SYSTEM // 01',
    plateFooter: 'ENTERPRISE WEB',
    year: '2023–NOW',
    title: '01 / BCA SYSTEMS',
    subtitle: 'C# • ASP.NET • INTERNAL APPS',
    rowSummary: 'C# • ASP.NET • PT. BANK CENTRAL ASIA',
    category: 'fullstack',
    templateVariant: 2,
    imageUrl: null,
    role: 'Programmer (Outsource)',
    deliverables: 'PT. Bank Central Asia — Internal Web Systems',
    metrics: [
      { label: 'TENURE', value: 'OCT 2023 – NOW' },
      { label: 'CORE STACK', value: 'C# / ASP.NET' },
    ],
    highlights: [
      'Developed and maintained internal web applications using C# and ASP.NET to improve operational efficiency and user experience.',
      'Provided daily operational support, production troubleshooting, and feature implementations tailored to business users.',
      'Collaborated across engineering teams to resolve complex issues and optimize application performance.',
    ],
    liveUrl: null,
    repoUrl: null,
    description:
      'Enterprise internal web applications built and maintained for PT. Bank Central Asia (Outsource) using C# and the ASP.NET framework to streamline day-to-day banking operations.',
    tags: ['C#', 'ASP.NET', 'SQL Server', 'Enterprise Web'],
  },
  {
    id: 'ascentis-member-portal',
    plate: 'PLATE II',
    templateLabel: 'PORTAL // 02',
    plateFooter: 'FULLSTACK CMS',
    year: '2021–22',
    title: '02 / ASCENTIS CMS',
    subtitle: 'ASP.NET • C# • POSTGRESQL',
    rowSummary: 'ASP.NET • C# • JS • POSTGRESQL',
    category: 'fullstack',
    templateVariant: 0,
    imageUrl: null,
    role: 'Fullstack Developer',
    deliverables: 'Ascentis Private Limited — Member & Admin Portals',
    metrics: [
      { label: 'EXPERIENCE', value: 'INTERN / FULLSTACK' },
      { label: 'DATABASE', value: 'POSTGRESQL' },
    ],
    highlights: [
      'Built new features and integrated backend APIs across both the Ascentis Member Portal (AMP) and Admin Portal.',
      'Enhanced existing multi-tenant modules allowing client organizations to configure website features and member management.',
      'Designed and updated frontend portal displays with HTML, CSS, and JavaScript backed by ASP.NET and PostgreSQL.',
    ],
    liveUrl: null,
    repoUrl: null,
    description:
      'Multi-tenant content management and membership portal (AMP) for Ascentis Private Limited clients, enabling tenants to customize storefront displays, site features, and member directories.',
    tags: ['ASP.NET', 'C#', 'HTML / CSS / JS', 'PostgreSQL'],
  },
  {
    id: 'trashed-ml',
    plate: 'PLATE III',
    templateLabel: 'CLOUD // 03',
    plateFooter: 'CLOUD & ML APP',
    year: '2022',
    title: '03 / TRASHED',
    subtitle: 'JAVA • GCP • FIREBASE • ML',
    rowSummary: 'JAVA • GOOGLE CLOUD • FIREBASE',
    category: 'product',
    templateVariant: 1,
    imageUrl: null,
    role: 'Cloud Computing & Android Contributor',
    deliverables: '6-Person Capstone — Cloud API, Firebase & Android UI',
    metrics: [
      { label: 'CLASSES', value: '5 WASTE TYPES' },
      { label: 'TEAM', value: '6 ENGINEERS' },
    ],
    highlights: [
      'Architected cloud backend infrastructure using Google Cloud Platform (GCP) and Firebase for a 6-person team across ML, Cloud, and Android.',
      'Classified 5 waste categories (Plastic, Cardboard, Paper, Metal, Glass) paired with sustainability articles and educational videos.',
      'Assisted Android engineering in Java to deliver simple, kids-friendly recycling onboarding and classification screens.',
    ],
    liveUrl: 'https://drive.google.com/file/d/19Ro69Te7iLteCKirYd7arfHWCCXjFMvX/view?usp=sharing',
    liveLabel: 'PROTOTYPE ↗',
    repoUrl: 'https://github.com/Qcumber19/Trash-education',
    repoLabel: 'GITHUB REPO ↗',
    description:
      'Educational waste-sorting Android application combining Machine Learning classification (Plastic, Cardboard, Paper, Metal, Glass) with Google Cloud, Firebase, articles, and friendly UI.',
    tags: ['Java', 'Google Cloud', 'Firebase', 'Machine Learning', 'Android'],
  },
  {
    id: 'wistkey-platform',
    plate: 'PLATE IV',
    templateLabel: 'WEB // 04',
    plateFooter: 'LARAVEL API',
    year: '2023',
    title: '04 / WISTKEY',
    subtitle: 'LARAVEL • PHP • JS • JQUERY',
    rowSummary: 'LARAVEL • PHP • HTML / CSS / JQUERY',
    category: 'fullstack',
    templateVariant: 2,
    imageUrl: null,
    role: 'Web Developer',
    deliverables: 'Wistkey — REST APIs & Frontend Web Interfaces',
    metrics: [
      { label: 'PERIOD', value: 'MAR – MAY 2023' },
      { label: 'BACKEND', value: 'LARAVEL PHP' },
    ],
    highlights: [
      'Developed RESTful APIs in Laravel to power dynamic web features and reliable data exchange.',
      'Implemented responsive web user interfaces using HTML, CSS, JavaScript, and jQuery.',
    ],
    liveUrl: null,
    repoUrl: null,
    description:
      'Web engineering engagement at Wistkey focused on building Laravel backend APIs paired with responsive HTML, CSS, JavaScript, and jQuery user interfaces.',
    tags: ['PHP', 'Laravel', 'JavaScript', 'jQuery', 'HTML / CSS'],
  },
  {
    id: 'barterin-aghatis',
    plate: 'PLATE V',
    templateLabel: 'PRODUCT // 05',
    plateFooter: 'MARKETPLACE',
    year: '2022',
    title: '05 / BARTERIN',
    subtitle: 'CODEIGNITER • PHP • MYSQL',
    rowSummary: 'AGHATIS SOLUTION • BARTER & DONATION',
    category: 'product',
    categories: ['fullstack', 'product'],
    templateVariant: 1,
    imageUrl: null,
    role: 'Founder, Scrum PM & Frontend Developer',
    deliverables: 'Aghatis Solution — Marketplace Platform & UI Conversion',
    metrics: [
      { label: 'WORKFLOW', value: 'SCRUM + JIRA' },
      { label: 'FEATURES', value: 'BARTER & DONATE' },
    ],
    highlights: [
      'Led planning and sprint tracking via Scrum methodology and Jira across the team at Aghatis Solution (Feb – Sep 2022).',
      'Conducted secondhand marketplace research and planned/executed user interviews to validate barter and donation flows.',
      'Co-designed the Barterin web interface and converted UI prototypes into CodeIgniter, PHP, HTML/CSS/JS, and MySQL pages.',
    ],
    liveUrl: null,
    repoUrl: null,
    description:
      'Secondhand marketplace platform built under Aghatis Solution centered on two core community mechanics: peer-to-peer item bartering and charitable item donation.',
    tags: ['PHP', 'CodeIgniter', 'MySQL', 'Scrum / Jira', 'UI/UX'],
  },
  {
    id: 'simak-academic',
    plate: 'PLATE VI',
    templateLabel: 'ACADEMIC // 06',
    plateFooter: 'WEB SYSTEM',
    year: '2020–21',
    title: '06 / SIMAK',
    subtitle: 'PHP • CODEIGNITER • ATLANTIS',
    rowSummary: 'SISTEM INFORMASI AKADEMIK',
    category: 'fullstack',
    templateVariant: 0,
    imageUrl: null,
    role: 'Fullstack Web Developer',
    deliverables: 'STMIK Bandung Semester 4 — Academic Dashboard',
    metrics: [
      { label: 'FRAMEWORK', value: 'CODEIGNITER' },
      { label: 'SCOPE', value: 'GRADES & COURSES' },
    ],
    highlights: [
      'Built a complete university academic portal (Sistem Informasi Akademik) for viewing semester courses, credits, and student grades.',
      'Implemented server-side routing, authentication, and structured student records using PHP and CodeIgniter.',
      'Styled clean multi-table academic dashboards using HTML and the Atlantis admin frontend template.',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/Qcumber19/MiniPro2',
    repoLabel: 'GITHUB REPO ↗',
    description:
      'Academic Information System website developed at STMIK Bandung enabling students to sign in, inspect enrolled courses per semester, and review transcripts and grades.',
    tags: ['PHP', 'CodeIgniter', 'HTML / CSS', 'Atlantis UI'],
  },
  {
    id: 'creative-box-ui',
    plate: 'PLATE VII',
    templateLabel: 'UI/UX // 07',
    plateFooter: 'DESIGN CONCEPT',
    year: '2022',
    title: '07 / CREATIVE BOX',
    subtitle: 'UI/UX • PROTOTYPE • LOGO',
    rowSummary: 'ART COMMUNITY • ARTWORK PROTECTION UI',
    category: 'product',
    templateVariant: 1,
    imageUrl: null,
    role: 'UI/UX & Brand Designer',
    deliverables: 'Mobile Art Community App Concept, Isometric Logo & Prototype',
    metrics: [
      { label: 'DISCIPLINE', value: 'MOBILE UI/UX' },
      { label: 'BRANDING', value: 'CUSTOM LOGO' },
    ],
    highlights: [
      'Conceived an anti-misuse art publishing mobile network combining community inspiration from Instagram, Pixiv, and Reddit.',
      'Designed bespoke isometric geometric cube branding and abstract visual identity aligned with artist portfolios.',
      'Delivered dark-themed mobile onboarding, authentication, artwork rankings, feed, and tag discovery interactive prototypes.',
    ],
    liveUrl: 'https://drive.google.com/file/d/1JNl_0rtdlX5BH93WyzGeaQsZ3Q4xeIuo/view?usp=sharing',
    liveLabel: 'PROTOTYPE ↗',
    repoUrl: null,
    description:
      'University UI/UX design project for an illustration community app enabling artists to showcase artwork safely while discovering, ranking, and supporting fellow creators.',
    tags: ['UI/UX Design', 'Mobile Prototype', 'Brand Identity', 'Vector Art'],
  },
];

export const PROJECT_STUDIES = [
  {
    meta: 'PT. BANK CENTRAL ASIA • C# / ASP.NET',
    year: '2023–NOW',
    title: 'Internal Banking Web Systems (Outsource)',
    description:
      'Creating and maintaining internal enterprise web applications in C# and ASP.NET—delivering feature enhancements, daily technical support, and cross-team performance optimization.',
    tags: ['C#', 'ASP.NET', 'SQL Server'],
  },
  {
    meta: 'ASCENTIS PTE. LTD. • FULLSTACK',
    year: '2021–2022',
    title: 'Ascentis Member & Admin Portal',
    description:
      'Content and member management platform for enterprise tenants featuring custom website storefront controls, API modifications, and PostgreSQL persistence.',
    tags: ['ASP.NET', 'C#', 'PostgreSQL', 'JavaScript'],
  },
  {
    meta: 'CAPSTONE • GCP / FIREBASE / JAVA',
    year: '2022',
    title: 'TrashEd Waste Classification App',
    description:
      '6-person multidisciplinary Android, ML, and Cloud project classifying 5 waste materials with kids-friendly educational content backed by Google Cloud and Firebase.',
    tags: ['Google Cloud', 'Firebase', 'Java', 'ML'],
  },
  {
    meta: 'AGHATIS SOLUTION • PRODUCT & UI/UX',
    year: '2022',
    title: 'Barterin & Creative Box Design Works',
    description:
      'End-to-end market research, Scrum/Jira execution, user interviews, custom vector/logo illustration, and mobile/web prototypes built with CodeIgniter and Figma-style tooling.',
    tags: ['CodeIgniter', 'MySQL', 'Scrum', 'UI/UX'],
  },
];

export const PRACTICE_DISCIPLINES = [
  {
    label: 'DISCIPLINE I',
    title: 'Fullstack & Enterprise Web',
    description: 'C#, ASP.NET, PHP, Laravel, CodeIgniter, React, HTML/CSS/JS, and relational databases (PostgreSQL, MySQL, SQL Server).',
  },
  {
    label: 'DISCIPLINE II',
    title: 'Cloud, APIs & AI Curiosity',
    description: 'Google Cloud Platform (GCP), Firebase, RESTful API architecture, clean code practices, and Machine Learning integration.',
  },
  {
    label: 'DISCIPLINE III',
    title: 'UI/UX & Visual Art',
    description: '2+ years freelance design experience crafting brand logos, digital vector illustrations, mobile UI/UX prototypes, and traditional media art.',
  },
];

export const STUDIO_CONTACT = {
  name: 'Qolby Fahrul Rizky',
  role: 'Software Developer',
  heading: 'DISPATCH A MISSIVE',
  email: 'qolbyrizky87008@gmail.com',
  phone: '+62-85559400834',
  location: 'Bandung, Indonesia',
  availability: 'Software Developer • Bandung, Indonesia',
  githubUrl: 'https://github.com/schrodinger00',
  portfolioGithubUrl: 'https://github.com/Qcumber19',
  portfolioUrl: 'https://kafka.cloudvea.site',
  linkedinUrl: 'https://www.linkedin.com/in/qolby-fahrul-rizky/',
  formEndpoint: null,
};

export const ABOUT_PROFILE = {
  eyebrow: 'QOLBY FAHRUL RIZKY',
  roleSubtitle: 'SOFTWARE DEVELOPER • BANDUNG, INDONESIA',
  lead: 'Information System graduate (STMIK Bandung, GPA 3.91) and Software Engineer working with C#, ASP.NET, PHP, Laravel, and React — blending clean system design, AI curiosity, and 2+ years of freelance UI/UX & visual art craft.',
  educationBadge: 'STMIK BANDUNG (2018–22) • INFO. SYSTEM • GPA 3.91',
  stack: ['C# / ASP.NET', 'PHP / LARAVEL', 'REACT / JS', 'POSTGRESQL / GCP'],
  portraitUrl: null,
  resumeUrl: `${import.meta.env.BASE_URL}cv-qolby-fahrul-rizky-ats.pdf`,
  resumeDownloadName: 'Qolby-Fahrul-Rizky-CV-ATS.pdf',
  creativeResumeUrl: `${import.meta.env.BASE_URL}cv-qolby-fahrul-rizky-creative.pdf`,
  creativeResumeDownloadName: 'Qolby-Fahrul-Rizky-CV-Creative.pdf',
  inkLens: {
    eyebrow: 'PLATE I • HAND OF DESIGN',
    title: 'UI/UX, Vector Art & Brand Craft',
    summary:
      'Alongside engineering, I bring 2 years of freelance design experience across logos (Foxelene, Qcumber, Creative Box), vector illustrations, and user-tested mobile UI prototypes.',
    ctaLabel: 'EXPLORE GRIMOIRE FOLIOS →',
  },
  codeLens: {
    eyebrow: 'PLATE II • HAND OF ENGINEERING',
    title: 'Enterprise Web, APIs & Cloud',
    summary:
      'Experienced building internal banking web applications with C# and ASP.NET at BCA, Laravel REST APIs, multi-tenant PostgreSQL portals, and Google Cloud / Firebase services.',
    ctaLabel: 'INSPECT SELECTED PROJECTS →',
  },
  convergence: {
    eyebrow: 'THE CONVERGENCE • 360° INSPECT',
    title: 'Engineering Meets Illustration',
    summary:
      'Drag anywhere in the upper stage to orbit the reunited hands, or toggle wireframe topology — bridging structured software architecture with expressive visual storytelling.',
  },
};

export const ABOUT_TIMELINE = [
  {
    id: 'bca-programmer',
    period: 'OCT 2023 – PRESENT',
    role: 'PROGRAMMER',
    company: 'PT. BANK CENTRAL ASIA (OUTSOURCE)',
    summary: 'C#, ASP.NET internal web apps, support & optimization',
    bullets: [
      'Designed, developed, and maintained internal enterprise web applications using C#, ASP.NET, and SQL Server to improve operational efficiency and user experience.',
      'Delivered daily production support, root-cause troubleshooting, defect fixes, and targeted feature implementations aligned with business user requests.',
      'Collaborated across engineering, QA, and operations teams to diagnose legacy bottlenecks, refine queries, and optimize overall application performance.',
    ],
  },
  {
    id: 'wistkey-web-dev',
    period: 'MAR – MAY 2023',
    role: 'WEB DEVELOPER',
    company: 'WISTKEY',
    summary: 'Laravel REST APIs & HTML/CSS/JS/jQuery interfaces',
    bullets: [
      'Architected and developed modular backend RESTful APIs with Laravel and PHP, structuring validation, routing, and relational data persistence.',
      'Developed and implemented responsive, cross-browser web user interfaces using HTML, CSS, JavaScript, and jQuery integrated seamlessly with backend endpoints.',
    ],
  },
  {
    id: 'aghatis-founder',
    period: 'FEB – SEP 2022',
    role: 'FOUNDER & DEVELOPER',
    company: 'AGHATIS SOLUTION',
    summary: 'Scrum PM, marketplace research & frontend',
    bullets: [
      'Directed product planning, Scrum sprint ceremonies, and Jira progress tracking for the Barterin secondhand marketplace project.',
      'Conducted competitive research on item barter and donation mechanics alongside structured user interviews to refine product workflows.',
      'Co-designed UI layouts and translated design prototypes into full-stack frontend pages in CodeIgniter, PHP, MySQL, HTML, CSS, and JS.',
    ],
  },
  {
    id: 'ascentis-fullstack',
    period: 'SEP 2021 – FEB 2022',
    role: 'FULLSTACK DEVELOPER',
    company: 'ASCENTIS PRIVATE LIMITED (INTERNSHIP)',
    summary: 'Ascentis Member & Admin Portal features & APIs',
    bullets: [
      'Added new end-to-end features and modified backend APIs across both Ascentis Member and Admin Portals using ASP.NET, C#, and PostgreSQL.',
      'Enhanced multi-tenant storefront displays, feature modules, and administrative controls for enterprise client tenants.',
    ],
  },
];

export const ABOUT_EDUCATION = {
  school: 'STMIK BANDUNG',
  period: '2018 – 2022',
  major: 'Information System',
  gpa: '3.91',
  highlights: [
    'GPA: 3.91',
    'Vice Leader of Hima Sistem Informasi',
    'Core Team of Google Developer System Club',
  ],
};

export const CV_SKILL_GROUPS = [
  {
    label: 'LANGUAGES & FRAMEWORKS',
    items: ['C#', 'ASP.NET', 'PHP', 'Laravel', 'CodeIgniter', 'HTML', 'CSS', 'JavaScript', 'jQuery', 'React'],
  },
  {
    label: 'DATABASES',
    items: ['MySQL', 'PostgreSQL', 'NoSQL', 'SQL Server'],
  },
  {
    label: 'CLOUD & PLATFORMS',
    items: ['Firebase', 'Google Cloud Computing', 'Jira / Scrum', 'UI/UX Prototyping'],
  },
];

export const EYE_APHORISMS = [
  'SYSTEM DESIGN MEETS ARCHIVAL LINEWORK.',
  'CLEAN CODE IN ENGINEERING; EXPRESSIVE CRAFT IN ART.',
  'BANDUNG, INDONESIA • C# • ASP.NET • REACT • UI/UX.',
];
