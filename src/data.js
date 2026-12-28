// Portfolio content in Turkish and English. Facts come from the CV and, for SameDesk,
// from the repo's commit history (3D rooms, avatar workshop and part of the site UI by Servet Demir).
// Language-neutral values (links, handles, dates, file names) are shared.

const shared = {
  name: 'Servet Demir',
  email: 'demirservet586@gmail.com',
  github: 'https://github.com/Servet-Demir',
  linkedin: 'https://linkedin.com/in/servetdemir',
  cv: '/Servet_Demir_CV.pdf',
}

const certUrls = {
  frontend: 'https://www.coursera.org/account/accomplishments/verify/C1ML1XS6OQWJ',
  sql: 'https://www.coursera.org/account/accomplishments/verify/LKZWT7C5D0KH',
  git: 'https://www.coursera.org/account/accomplishments/verify/IRM8GNP5IR3P',
  genai: 'https://www.coursera.org/account/accomplishments/verify/KJCAG4N072C6',
}

// Projects, in the order a recruiter should see them. Shared links; text per language below.
const projectLinks = {
  samedesk: { code: 'https://github.com/berkaycinar-dev/SameDesk', live: 'https://samedesk.vercel.app' },
  ptsApi: { code: 'https://github.com/Servet-Demir/PTS-api' },
  ptsUi: { code: 'https://github.com/Servet-Demir/PTS-ui' },
}


const tr = {
  meta: {
    title: 'Servet Demir, yazılım mühendisliği öğrencisi',
    description: 'Servet Demir, Java, Spring Boot ve React ile çalışan, staj arayan yazılım mühendisliği öğrencisi.',
  },
  profile: shared,
  nav: { projects: 'Projeler', experience: 'Deneyim', skills: 'Araçlar', github: 'GitHub', contact: 'İletişim', lang: 'English', langLabel: 'Switch to English' },
  hero: {
    line: 'OSTİM Teknik’te 3. sınıf yazılım mühendisliği öğrencisiyim; staj arıyorum.',
    mark: 'staj arıyorum',
    primary: 'Projeleri gör',
    secondary: 'CV indir',
    facts: [
      { label: 'Şehir', value: 'Ankara' },
      { label: 'Bölüm', value: 'Yazılım müh., 3. sınıf' },
      { label: 'Not ortalaması', value: '3,60 / 4,00' },
      { label: 'Aradığım', value: 'Staj' },
    ],
  },
  projects: {
    title: 'Projeler',
    code: 'Kod',
    live: 'Canlı site',
    items: [
      {
        id: 'samedesk',
        name: 'SameDesk',
        year: '2026',
        kind: 'Takım projesi, 4 kişi',
        line: 'Kamerasız birlikte çalışma odaları. 3D odaları ve avatar atölyesini geliştirdim; oda oluşturma, kişisel oda, profil, hesap ve ayarlar sayfalarının arayüzünü de ben yazdım.',
        stack: 'React, Three.js, React Three Fiber, Vite',
        links: projectLinks.samedesk,
      },
      {
        id: 'pts-api',
        name: 'PTS-api',
        year: '2026',
        kind: 'ISSD stajı',
        line: 'Personel Takip Sistemi’nin REST API’si: personel, mesai, kesinti ve aylık maaş hesabı.',
        stack: 'Java, Spring Boot, JPA, PostgreSQL',
        links: projectLinks.ptsApi,
      },
      {
        id: 'pts-ui',
        name: 'PTS-ui',
        year: '2026',
        kind: 'ISSD stajı',
        line: 'Aynı sistemin React arayüzü; API’ye Axios ile bağlanır.',
        stack: 'React, Vite, React Router, Axios',
        links: projectLinks.ptsUi,
      },
    ],
  },
  experience: {
    title: 'Nerelerde çalıştım?',
    rows: [
      {
        start: '2026-06',
        end: '2026-07',
        org: 'ISSD Bilişim',
        role: 'Yazılım mühendisliği stajyeri',
        line: 'Personel Takip Sistemi üzerinde çalıştım: personel, mesai, kesinti ve aylık maaş hesabı yapan REST API’yi Java, Spring Boot, JPA ve PostgreSQL ile, arayüzünü React ve Axios ile geliştirdim. Endpointleri Postman ile test ettim.',
      },
      {
        start: '2026-01',
        org: 'IPB Danışmanlık',
        role: 'İş yeri uygulaması',
        line: 'Eğitim platformunda test verisi, doğrulama ve raporlama.',
      },
      {
        start: '2024-09',
        org: 'OSTİM Teknik Üniversitesi',
        role: 'Yazılım mühendisliği, 3. sınıf',
        line: 'Genel not ortalaması 3,60 / 4,00.',
      },
    ],
  },
  skills: {
    title: 'Hangi araçları kullanıyorum?',
    groups: [
      { group: 'Backend', items: 'Java, Spring Boot, JPA, PostgreSQL, REST' },
      { group: 'Frontend', items: 'React, Vite, Three.js, CSS' },
      { group: 'Araçlar', items: 'Git, GitHub, Postman' },
      { group: 'Dil', items: 'İngilizce, B2' },
    ],
    gpa: { value: '3,60', label: 'Not ortalaması, 4,00 üzerinden' },
    certsTitle: 'Sertifikalar',
    certsLabel: 'Sertifika',
    orgLabel: 'Veren kurum',
    verify: 'Doğrula',
  },
  github: {
    title: 'GitHub’da neler yapıyorum?',
    total: (n) => `Son bir yılda ${n} katkı`,
    recent: 'Son hareketler',
    kinds: { push: 'Kod gönderdim', opened: 'PR açtım', merged: 'PR birleştirdim', closed: 'PR kapattım' },
    profile: 'GitHub profilime bak',
    failed: 'GitHub verisi şu an yüklenemedi.',
  },
  certificates: [
    { name: 'Introduction to Front-End Development', org: 'Meta', url: certUrls.frontend },
    { name: 'Database Design and Basic SQL in PostgreSQL', org: 'University of Michigan', url: certUrls.sql },
    { name: 'Version Control', org: 'Meta', url: certUrls.git },
    { name: 'Generative AI for Everyone', org: 'DeepLearning.AI', url: certUrls.genai },
    { name: 'Anthropic Claude', org: 'BTK Akademi' },
    { name: 'KA171 International Staff Week, Frontend', org: 'OSTİM Teknik Üniversitesi' },
    { name: 'Introduction to Cybersecurity', org: 'Cisco' },
  ],
  contact: {
    title: 'İletişim',
    line: 'Görüşmek isterseniz yazın.',
    signoff: 'Servet Demir',
    place: 'Ankara',
    cv: 'CV indir',
  },
  months: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
  monthsLong: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  skip: 'İçeriğe geç',
}

const en = {
  meta: {
    title: 'Servet Demir, software engineering student',
    description: 'Servet Demir, a software engineering student working with Java, Spring Boot and React, looking for an internship.',
  },
  profile: shared,
  nav: { projects: 'Projects', experience: 'Experience', skills: 'Tools', github: 'GitHub', contact: 'Contact', lang: 'Türkçe', langLabel: 'Türkçeye geç' },
  hero: {
    line: 'Third-year software engineering student at OSTİM Technical, looking for an internship.',
    mark: 'looking for an internship',
    primary: 'See the projects',
    secondary: 'Download CV',
    facts: [
      { label: 'City', value: 'Ankara' },
      { label: 'Studying', value: 'Software eng., year 3' },
      { label: 'GPA', value: '3.60 / 4.00' },
      { label: 'Looking for', value: 'Internship' },
    ],
  },
  projects: {
    title: 'Projects',
    code: 'Code',
    live: 'Live site',
    items: [
      {
        id: 'samedesk',
        name: 'SameDesk',
        year: '2026',
        kind: 'Team project, four people',
        line: 'Camera-free co-working rooms. I built the 3D rooms and the avatar workshop, and wrote the interface of the room creation, personal room, profile, account and settings pages.',
        stack: 'React, Three.js, React Three Fiber, Vite',
        links: projectLinks.samedesk,
      },
      {
        id: 'pts-api',
        name: 'PTS-api',
        year: '2026',
        kind: 'ISSD internship',
        line: 'The REST API of a staff tracking system: staff, overtime, deductions and monthly payroll.',
        stack: 'Java, Spring Boot, JPA, PostgreSQL',
        links: projectLinks.ptsApi,
      },
      {
        id: 'pts-ui',
        name: 'PTS-ui',
        year: '2026',
        kind: 'ISSD internship',
        line: 'The same system’s React interface; it talks to the API through Axios.',
        stack: 'React, Vite, React Router, Axios',
        links: projectLinks.ptsUi,
      },
    ],
  },
  experience: {
    title: 'Where have I worked?',
    rows: [
      {
        start: '2026-06',
        end: '2026-07',
        org: 'ISSD Bilişim',
        role: 'Software engineering intern',
        line: 'I worked on a staff tracking system: I built its REST API for staff, overtime, deductions and monthly payroll in Java, Spring Boot, JPA and PostgreSQL, and its interface in React with Axios. I tested the endpoints with Postman.',
      },
      {
        start: '2026-01',
        org: 'IPB Danışmanlık',
        role: 'Workplace practice',
        line: 'Test data, validation and reporting on a learning platform.',
      },
      {
        start: '2024-09',
        org: 'OSTİM Technical University',
        role: 'Software engineering, third year',
        line: 'GPA 3.60 / 4.00.',
      },
    ],
  },
  skills: {
    title: 'Which tools do I use?',
    groups: [
      { group: 'Backend', items: 'Java, Spring Boot, JPA, PostgreSQL, REST' },
      { group: 'Frontend', items: 'React, Vite, Three.js, CSS' },
      { group: 'Tools', items: 'Git, GitHub, Postman' },
      { group: 'Language', items: 'English, B2' },
    ],
    gpa: { value: '3.60', label: 'GPA, out of 4.00' },
    certsTitle: 'Certificates',
    certsLabel: 'Certificate',
    orgLabel: 'Issued by',
    verify: 'Verify',
  },
  github: {
    title: 'What am I doing on GitHub?',
    total: (n) => `${n} contributions in the last year`,
    recent: 'Recent activity',
    kinds: { push: 'Pushed code', opened: 'Opened a PR', merged: 'Merged a PR', closed: 'Closed a PR' },
    profile: 'See my GitHub profile',
    failed: 'GitHub data could not be loaded right now.',
  },
  certificates: tr.certificates,
  contact: {
    title: 'Contact',
    line: 'Write if you would like to talk.',
    signoff: 'Servet Demir',
    place: 'Ankara',
    cv: 'Download CV',
  },
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  monthsLong: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  skip: 'Skip to content',
}

export const content = { tr, en }
