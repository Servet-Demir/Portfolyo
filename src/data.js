export const profile = {
  name: 'Servet Demir',
  title: 'Yazılım Mühendisliği Öğrencisi',
  role: 'Full-Stack Developer',
  location: 'Ankara, Türkiye',
  email: 'demirservet586@gmail.com',
  github: 'https://github.com/Servet-Demir',
  githubHandle: 'Servet-Demir',
  linkedin: 'https://linkedin.com/in/servetdemir',
  linkedinHandle: 'servetdemir',
  website: 'https://servetdemir.com',
  websiteLabel: 'servetdemir.com',
  cv: '/Servet_Demir_CV.pdf',
  about:
    "Full-stack web geliştirmeye odaklanan, 3,60/4,00 not ortalamasına sahip 3. sınıf Yazılım Mühendisliği öğrencisiyim. Java/Spring Boot ve PostgreSQL ile REST API, React/Vite ile arayüz geliştirme konularında staj ve proje deneyimim var.",
  short: 'Spring Boot ile API, React ile arayüz yazıyorum.',
}

export const skills = [
  { group: 'Diller', items: ['Java', 'JavaScript', 'SQL', 'HTML/CSS'] },
  {
    group: 'Backend',
    items: ['Spring Boot', 'JPA/Hibernate', 'PostgreSQL', 'REST API', 'JSON', 'Lombok'],
  },
  { group: 'Frontend', items: ['React', 'Vite', 'React Router', 'Axios'] },
  {
    group: 'Araçlar & Kavramlar',
    items: ['Git/GitHub', 'Postman', 'Katmanlı mimari', 'Dependency injection', 'Loglama'],
  },
]

export const education = {
  school: 'OSTİM Teknik Üniversitesi',
  degree: 'Yazılım Mühendisliği (Lisans)',
  period: 'Eyl 2024 – Devam ediyor',
  start: '16.09.2024',
  gpa: '3,60 / 4,00',
}

export const experience = [
  {
    company: 'ISSD Bilişim A.Ş.',
    role: 'Yazılım Mühendisliği Stajyeri',
    period: 'Haz 2026 – Tem 2026',
    dates: '01.06.2026 – 01.07.2026',
    points: [
      "Staj projesi olarak Personel Takip Sistemi'ni Spring Boot REST API ve React/Vite ile uçtan uca geliştirdim.",
      'Katmanlı mimari, dependency injection ve loglama prensipleriyle REST endpointler yazdım; Git/GitHub ile sürüm kontrolü yaptım, endpointleri Postman ile test ettim.',
    ],
  },
  {
    company: 'IPB Danışmanlık',
    role: 'İş Yeri Uygulaması',
    period: 'Oca 2026',
    dates: '05.01.2026 – 23.01.2026',
    points: [
      'Çevrimiçi bir eğitim platformunun kontrol sürecinde test verisi girişi, doğrulama ve raporlama yaptım.',
      'İstemci-sunucu, HTTP ve DNS konularını anlatan “Web Nasıl Çalışır?” sunumunu hazırlayıp sundum.',
    ],
  },
]

export const projects = [
  {
    name: 'Personel Takip Sistemi — API',
    repo: 'PTS-api',
    url: 'https://github.com/Servet-Demir/PTS-api',
    lang: 'Java',
    summary:
      'Birim, personel, mesai ve maaş yönetimi için Spring Boot REST API. 5 tablolu ilişkisel PostgreSQL modeli, Controller–Service–Repository–DTO katmanları.',
    highlights: [
      'Aylık maaş hesabı: geçerli/geçersiz mesai kontrolü ve kesinti',
      'Yönetici ve personel için ayrı hesaplama kuralları',
    ],
    stack: ['Spring Boot', 'PostgreSQL', 'JPA/Hibernate', 'Lombok', 'Postman'],
  },
  {
    name: 'Personel Takip Sistemi — UI',
    repo: 'PTS-ui',
    url: 'https://github.com/Servet-Demir/PTS-ui',
    lang: 'JavaScript',
    summary:
      'Birim, personel, mesai ve maaş sayfaları olan React arayüzü. Axios ile backend API’ye bağlı.',
    highlights: [
      'Dönem bazlı maaş özeti kartları',
      'Toast bildirimleri ve silme onayı popup’ları',
    ],
    stack: ['React', 'Vite', 'React Router', 'Axios', 'CSS'],
  },
]

export const certificates = [
  {
    name: 'Introduction to Front-End Development',
    org: 'Meta',
    url: 'https://www.coursera.org/account/accomplishments/verify/C1ML1XS6OQWJ',
  },
  {
    name: 'Database Design and Basic SQL in PostgreSQL',
    org: 'University of Michigan',
    url: 'https://www.coursera.org/account/accomplishments/verify/LKZWT7C5D0KH',
  },
  {
    name: 'Version Control',
    org: 'Meta',
    url: 'https://www.coursera.org/account/accomplishments/verify/IRM8GNP5IR3P',
  },
  {
    name: 'Generative AI for Everyone',
    org: 'DeepLearning.AI',
    url: 'https://www.coursera.org/account/accomplishments/verify/KJCAG4N072C6',
  },
  { name: 'Anthropic Claude', org: 'BTK Akademi' },
  { name: 'OSTİMTECH KA171 International Staff Week – Frontend Eğitimi', org: 'OSTİM Teknik Üniversitesi' },
  { name: 'Introduction to Cybersecurity', org: 'Cisco Networking Academy' },
]

export const languages = [{ name: 'İngilizce', level: 'B2' }]
