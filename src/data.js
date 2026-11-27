// Portfolio content in Turkish and English. Facts come from the CV;
// language-neutral values (links, handles, stacks, dates) are shared.

const shared = {
  name: 'Servet Demir',
  email: 'demirservet586@gmail.com',
  github: 'https://github.com/Servet-Demir',
  githubHandle: 'Servet-Demir',
  linkedin: 'https://linkedin.com/in/servetdemir',
  linkedinHandle: 'servetdemir',
  website: 'https://servetdemir.com',
  websiteLabel: 'servetdemir.com',
  cv: '/Servet_Demir_CV.pdf',
}

const certUrls = {
  frontend: 'https://www.coursera.org/account/accomplishments/verify/C1ML1XS6OQWJ',
  sql: 'https://www.coursera.org/account/accomplishments/verify/LKZWT7C5D0KH',
  git: 'https://www.coursera.org/account/accomplishments/verify/IRM8GNP5IR3P',
  genai: 'https://www.coursera.org/account/accomplishments/verify/KJCAG4N072C6',
}

// ISO months behind every date label; the labels are formatted per language at render time.
const dates = {
  issd: { start: '2026-06', end: '2026-07' },
  ipb: { start: '2026-01' },
}

const repos = {
  api: {
    repo: 'PTS-api',
    url: 'https://github.com/Servet-Demir/PTS-api',
    lang: 'Java',
    stack: ['Spring Boot', 'PostgreSQL', 'JPA/Hibernate', 'Lombok', 'Postman'],
    // Real mapping from MaasHesabiController (@RequestMapping("/rest/api/maas") + @PostMapping("/hesapla/{personelId}")).
    endpoint: { method: 'POST', path: '/rest/api/maas/hesapla/{personelId}?donem=YYYY-MM-DD' },
  },
  ui: {
    repo: 'PTS-ui',
    url: 'https://github.com/Servet-Demir/PTS-ui',
    lang: 'JavaScript',
    stack: ['React', 'Vite', 'React Router', 'Axios', 'CSS'],
  },
}

const tr = {
  meta: {
    title: 'Servet Demir — Yazılım Mühendisliği Öğrencisi',
    description:
      'Servet Demir — Spring Boot, PostgreSQL ve React ile full-stack web geliştiren Yazılım Mühendisliği öğrencisi.',
  },
  profile: {
    ...shared,
    title: 'Yazılım Mühendisliği Öğrencisi',
    role: 'Yazılım Mühendisliği öğrencisi · Full-stack staj arıyor',
    location: 'Ankara, Türkiye',
    about:
      'Full-stack web geliştirmeye odaklanan, 3,60/4,00 not ortalamasına sahip 3. sınıf Yazılım Mühendisliği öğrencisiyim. Java/Spring Boot ve PostgreSQL ile REST API, React/Vite ile arayüz geliştirme konularında staj ve proje deneyimim var.',
  },
  skills: [
    { group: 'Diller', items: ['Java', 'JavaScript', 'SQL', 'HTML/CSS'] },
    { group: 'Backend', items: ['Spring Boot', 'JPA/Hibernate', 'PostgreSQL', 'REST API', 'JSON', 'Lombok'] },
    { group: 'Frontend', items: ['React', 'Vite', 'React Router', 'Axios'] },
    {
      group: 'Araçlar & Kavramlar',
      items: ['Git/GitHub', 'Postman', 'Katmanlı mimari', 'Dependency injection', 'Loglama'],
    },
  ],
  education: {
    school: 'OSTİM Teknik Üniversitesi',
    degree: 'Yazılım Mühendisliği (Lisans)',
    gpa: '3,60 / 4,00',
  },
  experience: [
    {
      company: 'ISSD Bilişim A.Ş.',
      role: 'Yazılım Mühendisliği Stajyeri',
      ...dates.issd,
      points: [
        "Staj projesi olarak Personel Takip Sistemi'ni Spring Boot REST API ve React/Vite ile uçtan uca geliştirdim.",
        'Katmanlı mimari, dependency injection ve loglama prensipleriyle REST endpointler yazdım; Git/GitHub ile sürüm kontrolü yaptım, endpointleri Postman ile test ettim.',
      ],
    },
    {
      company: 'IPB Danışmanlık',
      role: 'İş Yeri Uygulaması',
      ...dates.ipb,
      points: [
        'Çevrimiçi bir eğitim platformunun kontrol sürecinde test verisi girişi, doğrulama ve raporlama yaptım.',
        'İstemci-sunucu, HTTP ve DNS konularını anlatan “Web Nasıl Çalışır?” sunumunu hazırlayıp sundum.',
      ],
    },
  ],
  projects: [
    {
      ...repos.api,
      name: 'Personel Takip Sistemi — API',
      summary:
        'Birim, personel, mesai ve maaş yönetimi için Spring Boot REST API. 5 tablolu ilişkisel PostgreSQL modeli, Controller–Service–Repository–DTO katmanları.',
      highlights: [
        'Aylık maaş hesabı: geçerli/geçersiz mesai kontrolü ve kesinti',
        'Yönetici ve personel için ayrı hesaplama kuralları',
      ],
    },
    {
      ...repos.ui,
      name: 'Personel Takip Sistemi — UI',
      summary: 'Birim, personel, mesai ve maaş sayfaları olan React arayüzü. Axios ile backend API’ye bağlı.',
      highlights: ['Dönem bazlı maaş özeti kartları', 'Toast bildirimleri ve silme onayı popup’ları'],
    },
  ],
  certificates: [
    { name: 'Introduction to Front-End Development', org: 'Meta', url: certUrls.frontend },
    { name: 'Database Design and Basic SQL in PostgreSQL', org: 'University of Michigan', url: certUrls.sql },
    { name: 'Version Control', org: 'Meta', url: certUrls.git },
    { name: 'Generative AI for Everyone', org: 'DeepLearning.AI', url: certUrls.genai },
    { name: 'Anthropic Claude', org: 'BTK Akademi' },
    { name: 'OSTİMTECH KA171 International Staff Week – Frontend Eğitimi', org: 'OSTİM Teknik Üniversitesi' },
    { name: 'Introduction to Cybersecurity', org: 'Cisco Networking Academy' },
  ],
  languages: [{ name: 'İngilizce', level: 'B2' }],
  route: [
    { date: '2024-09', ref: 'education' },
    { date: dates.ipb.start, ref: 1 },
    { date: dates.issd.start, ref: 0 },
    { when: 'Bugün', what: '3. sınıf, GNO 3,60 / 4,00', note: 'Staj fırsatı arıyor', now: true },
  ],
  ui: {
    nav: { projects: 'Projeler', experience: 'Deneyim', skills: 'Yetenekler', contact: 'İletişim' },
    viewProjects: 'Projelere git',
    downloadCv: 'CV indir',
    route: 'Güzergah',
    routeLabel: 'Kariyer güzergahı',
    allRepos: 'Tüm repolar',
    colRepo: 'Repo',
    colProject: 'Proje',
    colTech: 'Teknoloji',
    experience: 'Deneyim',
    skills: 'Yetenekler',
    certificates: 'Sertifikalar',
    contactTitle: 'Bir sonraki durak sizin ekibiniz olabilir.',
    toLight: 'Açık temaya geç',
    toDark: 'Koyu temaya geç',
    otherLang: 'Switch to English',
    colLink: 'Bağlantı',
    copyEmail: 'Kopyala',
    copied: 'Kopyalandı',
    copiedStatus: 'E-posta adresi panoya kopyalandı',
    copyFailed: 'Kopyalanamadı',
    copyFailedStatus: 'E-posta adresi kopyalanamadı; adresi seçip elle kopyalayın',
  },
}

const en = {
  meta: {
    title: 'Servet Demir — Software Engineering Student',
    description:
      'Servet Demir — Software Engineering student building full-stack web apps with Spring Boot, PostgreSQL and React.',
  },
  profile: {
    ...shared,
    title: 'Software Engineering Student',
    role: 'Software Engineering student · Seeking a full-stack internship',
    location: 'Ankara, Türkiye',
    about:
      "I'm a third-year Software Engineering student with a 3.60/4.00 GPA, focused on full-stack web development. I have internship and project experience building REST APIs with Java/Spring Boot and PostgreSQL, and user interfaces with React/Vite.",
  },
  skills: [
    { group: 'Languages', items: ['Java', 'JavaScript', 'SQL', 'HTML/CSS'] },
    { group: 'Backend', items: ['Spring Boot', 'JPA/Hibernate', 'PostgreSQL', 'REST API', 'JSON', 'Lombok'] },
    { group: 'Frontend', items: ['React', 'Vite', 'React Router', 'Axios'] },
    {
      group: 'Tools & Concepts',
      items: ['Git/GitHub', 'Postman', 'Layered architecture', 'Dependency injection', 'Logging'],
    },
  ],
  education: {
    school: 'OSTİM Technical University',
    degree: 'B.Sc. in Software Engineering',
    gpa: '3.60 / 4.00',
  },
  experience: [
    {
      company: 'ISSD Bilişim A.Ş.',
      role: 'Software Engineering Intern',
      ...dates.issd,
      points: [
        'Built the Personnel Tracking System end to end as my internship project, with a Spring Boot REST API and a React/Vite front end.',
        'Wrote REST endpoints following layered architecture, dependency injection and logging principles; used Git/GitHub for version control and tested the endpoints with Postman.',
      ],
    },
    {
      company: 'IPB Danışmanlık',
      role: 'Workplace Practice',
      ...dates.ipb,
      points: [
        'Entered, validated and reported test data during the review process of an online learning platform.',
        'Prepared and presented “How Does the Web Work?”, covering client–server, HTTP and DNS.',
      ],
    },
  ],
  projects: [
    {
      ...repos.api,
      name: 'Personnel Tracking System — API',
      summary:
        'Spring Boot REST API for managing departments, staff, working hours and payroll. Five-table relational PostgreSQL model with Controller–Service–Repository–DTO layers.',
      highlights: [
        'Monthly payroll: valid/invalid shift checks and deductions',
        'Separate calculation rules for managers and staff',
      ],
    },
    {
      ...repos.ui,
      name: 'Personnel Tracking System — UI',
      summary:
        'React interface with department, staff, working-hours and payroll pages, connected to the backend API via Axios.',
      highlights: ['Period-based payroll summary cards', 'Toast notifications and delete-confirmation dialogs'],
    },
  ],
  certificates: [
    { name: 'Introduction to Front-End Development', org: 'Meta', url: certUrls.frontend },
    { name: 'Database Design and Basic SQL in PostgreSQL', org: 'University of Michigan', url: certUrls.sql },
    { name: 'Version Control', org: 'Meta', url: certUrls.git },
    { name: 'Generative AI for Everyone', org: 'DeepLearning.AI', url: certUrls.genai },
    { name: 'Anthropic Claude', org: 'BTK Akademi' },
    { name: 'OSTİMTECH KA171 International Staff Week – Frontend Training', org: 'OSTİM Technical University' },
    { name: 'Introduction to Cybersecurity', org: 'Cisco Networking Academy' },
  ],
  languages: [{ name: 'English', level: 'B2' }],
  route: [
    { date: '2024-09', ref: 'education' },
    { date: dates.ipb.start, ref: 1 },
    { date: dates.issd.start, ref: 0 },
    { when: 'Today', what: '3rd year, GPA 3.60 / 4.00', note: 'Looking for an internship', now: true },
  ],
  ui: {
    nav: { projects: 'Projects', experience: 'Experience', skills: 'Skills', contact: 'Contact' },
    viewProjects: 'View projects',
    downloadCv: 'Download CV',
    route: 'Route',
    routeLabel: 'Career route',
    allRepos: 'All repos',
    colRepo: 'Repo',
    colProject: 'Project',
    colTech: 'Tech',
    experience: 'Experience',
    skills: 'Skills',
    certificates: 'Certificates',
    contactTitle: 'Your team could be the next stop.',
    toLight: 'Switch to light theme',
    toDark: 'Switch to dark theme',
    otherLang: 'Türkçeye geç',
    colLink: 'Link',
    copyEmail: 'Copy',
    copied: 'Copied',
    copiedStatus: 'Email address copied to clipboard',
    copyFailed: 'Copy failed',
    copyFailedStatus: 'Could not copy the email address; select it and copy it manually',
  },
}

export const content = { tr, en }
