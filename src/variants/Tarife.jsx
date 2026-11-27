import { useEffect, useState } from 'react'
import { content } from '../data'
import Icon from '../components/Icon'
import { goTo, sections, useSectionRoutes } from '../router'
import './Tarife.css'

// Career as a route, oldest stop first. Stops point at education or an experience entry.
function routeStops(c) {
  return c.route.map((r) => {
    if (r.ref === 'education') return { ...r, what: c.education.school, note: c.education.degree }
    if (typeof r.ref === 'number') return { ...r, what: c.experience[r.ref].company, note: c.experience[r.ref].role }
    return r
  })
}

const ankaraTime = (locale) =>
  new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }).format(
    new Date(),
  )

function AnkaraClock({ locale, title }) {
  const [time, setTime] = useState(() => ankaraTime(locale))
  useEffect(() => {
    const tick = () => setTime(ankaraTime(locale))
    tick()
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [locale])
  return (
    <span className="t-clock" title={title}>
      <i aria-hidden="true" />
      Ankara {time}
    </span>
  )
}

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121315' : '#ffffff')
  }, [theme])
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Storage blocked: theme still switches for this visit.
    }
    setTheme(next)
  }
  return [theme, toggle]
}

function useLang() {
  const [lang, setLang] = useState(() => (document.documentElement.lang === 'en' ? 'en' : 'tr'))
  useEffect(() => {
    const { meta } = content[lang]
    document.documentElement.lang = lang
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  }, [lang])
  const toggle = () => {
    const next = lang === 'tr' ? 'en' : 'tr'
    try {
      localStorage.setItem('lang', next)
    } catch {
      // Storage blocked: language still switches for this visit.
    }
    setLang(next)
  }
  return [lang, toggle]
}

export default function Tarife() {
  const [theme, toggleTheme] = useTheme()
  const [lang, toggleLang] = useLang()
  useSectionRoutes()
  const dark = theme === 'dark'
  const c = content[lang]
  const { profile, skills, experience, projects, certificates, languages, ui } = c
  const stops = routeStops(c)
  return (
    <div className={`t-root${dark ? ' t-dark' : ''}`}>
      <header className="t-bar">
        <a href="/" onClick={(e) => goTo(e, '')} className="t-bar-name">Servet Demir</a>
        <nav>
          {Object.entries(ui.nav).map(([slug, label]) => (
            <a key={slug} href={`/${slug}`} onClick={(e) => goTo(e, slug)}>
              {label}
            </a>
          ))}
        </nav>
        <AnkaraClock locale={ui.locale} title={ui.clockTitle} />
        <button
          type="button"
          className="t-lang"
          onClick={toggleLang}
          aria-label={ui.otherLang}
          title={ui.otherLang}
        >
          <span className={lang === 'tr' ? 'is-on' : ''}>TR</span>
          <span className={lang === 'en' ? 'is-on' : ''}>EN</span>
        </button>
        <button
          type="button"
          className="t-theme"
          onClick={toggleTheme}
          aria-label={dark ? ui.toLight : ui.toDark}
          title={dark ? ui.toLight : ui.toDark}
        >
          <Icon name={dark ? 'sun' : 'moon'} size={17} />
        </button>
      </header>

      <main className="t-wrap">
        <section className="t-hero">
          <div className="t-hero-text">
            <h1>
              Servet Demir
              <span>{profile.role}</span>
            </h1>
            <p>{profile.about}</p>
            <div className="t-actions">
              <a href="/projects" onClick={(e) => goTo(e, 'projects')} className="t-btn">
                {ui.viewProjects} <Icon name="arrow" size={16} />
              </a>
              <a href={profile.cv} download className="t-btn t-btn-quiet">
                <Icon name="download" size={16} /> {ui.downloadCv}
              </a>
            </div>
          </div>

          <div className="t-route" aria-label={ui.routeLabel}>
            <div className="t-route-head">
              <strong>{ui.route}</strong>
              <span>{profile.location}</span>
            </div>
            <ol>
              {stops.map((s) => (
                <li key={s.when} className={s.now ? 'is-now' : ''}>
                  <time>{s.when}</time>
                  <span className="t-stop" aria-hidden="true" />
                  <div>
                    <strong>{s.what}</strong>
                    <span>{s.note}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="t-sec" id={sections.projects}>
          <div className="t-sec-head">
            <h2>{ui.nav.projects}</h2>
            <a href={profile.github} target="_blank" rel="noreferrer">
              <Icon name="github" size={15} /> {ui.allRepos}
            </a>
          </div>
          <div className="t-board">
            <div className="t-board-row t-board-th" aria-hidden="true">
              <span>{ui.colRepo}</span>
              <span>{ui.colProject}</span>
              <span>{ui.colTech}</span>
              <span />
            </div>
            {projects.map((p) => (
              <a key={p.repo} href={p.url} target="_blank" rel="noreferrer" className="t-board-row">
                <span className="t-repo">
                  {p.repo}
                  <em>{p.lang}</em>
                </span>
                <span className="t-proj">
                  <strong>{p.name}</strong>
                  {p.summary}
                  <ul>
                    {p.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </span>
                <span className="t-tech">
                  {p.stack.map((s) => (
                    <em key={s}>{s}</em>
                  ))}
                </span>
                <span className="t-go">
                  <Icon name="external" size={18} />
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="t-sec" id={sections.experience}>
          <div className="t-sec-head">
            <h2>{ui.experience}</h2>
          </div>
          <div className="t-exp">
            {experience.map((e) => (
              <article key={e.company}>
                <time>{e.dates}</time>
                <div>
                  <h3>{e.company}</h3>
                  <p className="t-exp-role">{e.role}</p>
                  <ul>
                    {e.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="t-sec t-split" id={sections.skills}>
          <div>
            <div className="t-sec-head">
              <h2>{ui.skills}</h2>
            </div>
            <table className="t-table">
              <tbody>
                {skills.map((s) => (
                  <tr key={s.group}>
                    <th scope="row">{s.group}</th>
                    <td>{s.items.join(' · ')}</td>
                  </tr>
                ))}
                {languages.map((l) => (
                  <tr key={l.name}>
                    <th scope="row">{l.name}</th>
                    <td>{l.level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <div className="t-sec-head">
              <h2>{ui.certificates}</h2>
              <span className="t-count">{certificates.length}</span>
            </div>
            <table className="t-table">
              <tbody>
                {certificates.map((c) => (
                  <tr key={c.name}>
                    <th scope="row">{c.org}</th>
                    <td>
                      {c.url ? (
                        <a href={c.url} target="_blank" rel="noreferrer" className="t-cert-link">
                          {c.name} <Icon name="external" size={13} />
                        </a>
                      ) : (
                        c.name
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="t-foot" id={sections.contact}>
        <div className="t-wrap t-foot-inner">
          <div>
            <h2>{ui.contactTitle}</h2>
            <a href={`mailto:${profile.email}`} className="t-mail">
              <Icon name="mail" size={18} /> {profile.email}
            </a>
          </div>
          <ul className="t-foot-links">
            <li>
              <a href={profile.github} target="_blank" rel="noreferrer">
                <Icon name="github" size={15} /> GitHub <span>/{profile.githubHandle}</span>
              </a>
            </li>
            <li>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                <Icon name="linkedin" size={15} /> LinkedIn <span>/in/{profile.linkedinHandle}</span>
              </a>
            </li>
            <li>
              <a href={profile.cv} download>
                <Icon name="download" size={15} /> CV <span>PDF</span>
              </a>
            </li>
          </ul>
        </div>
        <p className="t-wrap t-copy">© {new Date().getFullYear()} {profile.websiteLabel}</p>
      </footer>
    </div>
  )
}
