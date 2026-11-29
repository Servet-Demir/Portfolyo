import './Portfolio.css'
import { goTo, useSectionRoutes } from './router'
import { month, useLang } from './lang'

// Brutal, blended from versions 1 and 3: light sheet, yellow fill, Oswald heads, name beside a facts box.

function Bar({ t, lang, setLang, active }) {
  const link = (slug, label) => (
    <a
      className="bar__cell"
      href={`/${slug}`}
      onClick={(e) => goTo(e, slug)}
      aria-current={active === slug ? 'true' : undefined}
    >
      {label}
    </a>
  )
  return (
    <header className="bar">
      <a className="bar__mark" href="/" onClick={(e) => goTo(e, '')}>
        {t.profile.name}
      </a>
      <nav className="bar__links" aria-label={lang === 'tr' ? 'Bölümler' : 'Sections'}>
        {link('projects', t.nav.projects)}
        {link('experience', t.nav.experience)}
        {link('skills', t.nav.skills)}
      </nav>
      <div className="bar__end">
        <button
          type="button"
          className="bar__cell bar__lang"
          lang={lang === 'tr' ? 'en' : 'tr'}
          aria-label={t.nav.langLabel}
          onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')}
        >
          {lang === 'tr' ? 'EN' : 'TR'}
        </button>
        <a className="bar__cell bar__cell--ink" href="/contact" onClick={(e) => goTo(e, 'contact')}>
          {t.nav.contact}
        </a>
      </div>
    </header>
  )
}

function Hero({ t }) {
  const [before, after] = t.hero.line.split(t.hero.mark)
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__text">
          <h1 id="hero-title">{t.profile.name}</h1>
          <p className="lead">
            {before}
            <mark>{t.hero.mark}</mark>
            {after}
          </p>
          <div className="actions">
            <a className="btn btn--ink" href="/projects" onClick={(e) => goTo(e, 'projects')}>
              {t.hero.primary}
            </a>
            <a className="btn" href={t.profile.cv} download>
              {t.hero.secondary}
            </a>
          </div>
        </div>
        <dl className="hero__facts">
            {t.hero.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
        </dl>
      </div>
    </section>
  )
}

function ProjectLinks({ t, p }) {
  return (
    <p className="links">
      <a href={p.links.code} target="_blank" rel="noreferrer" aria-label={`${t.projects.code}: ${p.name}`}>
        {t.projects.code}
      </a>
      {p.links.live && (
        <a href={p.links.live} target="_blank" rel="noreferrer" aria-label={`${t.projects.live}: ${p.name}`}>
          {t.projects.live}
        </a>
      )}
    </p>
  )
}

function Projects({ t }) {
  const num = (i) => String(i + 1).padStart(2, '0')
  return (
    <section id="s-projects" className="section" aria-labelledby="projects-title">
      <div className="container">
        <h2 id="projects-title">{t.projects.title}</h2>
          <ol className="board">
            {t.projects.items.map((p, i) => (
              <li key={p.id} className="board__row">
                <p className="board__num num" aria-hidden="true">
                  {num(i)}
                </p>
                <div className="board__name">
                  <h3>{p.name}</h3>
                  <p className="muted">
                    {p.kind}, {p.year}
                  </p>
                </div>
                <div className="board__body">
                  <p>{p.line}</p>
                  <p className="muted">{p.stack}</p>
                </div>
                <ProjectLinks t={t} p={p} />
              </li>
            ))}
          </ol>
      </div>
    </section>
  )
}

function Skills({ t }) {
  const [backend, frontend, tools, language] = t.skills.groups
  return (
    <section id="s-skills" className="section" aria-labelledby="skills-title">
      <div className="container">
        <h2 id="skills-title">{t.nav.skills}</h2>
          <dl className="cells">
            <div className="cell cell--lead">
              <dt>{backend.group}</dt>
              <dd lang="en">{backend.items}</dd>
            </div>
            <div className="cell cell--wide">
              <dt>{frontend.group}</dt>
              <dd lang="en">{frontend.items}</dd>
            </div>
            <div className="cell cell--tools">
              <dt>{tools.group}</dt>
              <dd lang="en">{tools.items}</dd>
            </div>
            <div className="cell cell--ink">
              <dt>{language.group}</dt>
              <dd>{language.items}</dd>
            </div>
            <div className="cell cell--gpa">
              <dt>{t.skills.gpa.label}</dt>
              <dd className="num">{t.skills.gpa.value}</dd>
            </div>
          </dl>
      </div>
    </section>
  )
}

function Experience({ t }) {
  return (
    <section id="s-experience" className="section" aria-labelledby="exp-title">
      <div className="container">
        <h2 id="exp-title">{t.nav.experience}</h2>
        <ol className="board">
          {t.experience.rows.map((r) => (
            <li key={r.org} className="board__row board__row--exp">
              <p className="board__date num">
                <time dateTime={r.start}>{month(r.start, t)}</time>
                {r.end && (
                  <>
                    {' – '}
                    <time dateTime={r.end}>{month(r.end, t)}</time>
                  </>
                )}
              </p>
              <div className="board__name">
                <h3>{r.org}</h3>
                <p className="muted">{r.role}</p>
              </div>
              <p className="board__body">{r.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Certificates({ t }) {
  return (
    <section className="section section--tight" aria-labelledby="certs-title">
      <div className="container">
        <h2 id="certs-title">{t.skills.certsTitle}</h2>
        <table className="certs">
          <thead>
            <tr>
              <th scope="col">{t.skills.certsLabel}</th>
              <th scope="col">{t.skills.orgLabel}</th>
              <th scope="col">
                <span className="visually-hidden">{t.skills.verify}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {t.certificates.map((c) => (
              <tr key={c.name}>
                <th scope="row">{c.name}</th>
                <td>{c.org}</td>
                <td className="certs__verify">
                  {c.url && (
                    <a href={c.url} target="_blank" rel="noreferrer" aria-label={`${t.skills.verify}: ${c.name}`}>
                      {t.skills.verify}
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Contact({ t }) {
  return (
    <footer id="s-contact" className="contact" aria-labelledby="contact-title">
      <div className="container contact__grid">
        <div>
          <h2 id="contact-title">{t.contact.title}</h2>
          <p className="lead">{t.contact.line}</p>
        </div>
        <div className="contact__body">
          <a className="contact__mail" href={`mailto:${t.profile.email}`}>
            {t.profile.email}
          </a>
          <ul className="contact__links">
            <li>
              <a href={t.profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={t.profile.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={t.profile.cv} download>
                {t.contact.cv}
              </a>
            </li>
          </ul>
          <p className="muted">
            {t.profile.name}, {t.contact.place}
          </p>
        </div>
      </div>
    </footer>
  )
}

export default function Portfolio() {
  const [lang, setLang, t] = useLang()
  const active = useSectionRoutes()
  return (
    <div className="site">
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <Bar t={t} lang={lang} setLang={setLang} active={active} />
      <main id="main">
        <Hero t={t} />
        <Projects t={t} />
        <Skills t={t} />
        <Experience t={t} />
        <Certificates t={t} />
      </main>
      <Contact t={t} />
    </div>
  )
}
