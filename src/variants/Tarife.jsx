import { Fragment, useEffect, useRef, useState } from 'react'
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

const locales = { tr: 'tr-TR', en: 'en-US' }

// "2026-06" -> "Haz 2026" / "Jun 2026". UTC keeps the month from shifting with the visitor's time zone.
function monthLabel(iso, lang, withYear = true) {
  const [y, m] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat(locales[lang], {
    month: 'short',
    ...(withYear && { year: 'numeric' }),
    timeZone: 'UTC',
  }).format(Date.UTC(y, m - 1, 1))
}

// One month, or a range whose start drops the year when both ends share it ("Haz – Tem 2026").
function MonthRange({ start, end, lang }) {
  if (!end) return <time dateTime={start}>{monthLabel(start, lang)}</time>
  const sameYear = start.slice(0, 4) === end.slice(0, 4)
  return (
    <>
      <time dateTime={start}>{monthLabel(start, lang, !sameYear)}</time> –{' '}
      <time dateTime={end}>{monthLabel(end, lang)}</time>
    </>
  )
}

// Today's date as YYYY-MM-DD in the visitor's own calendar day.
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Last-resort copy for browsers without the async Clipboard API (or outside a secure context).
function legacyCopy(text) {
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.select()
  let ok
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  field.remove()
  return ok
}

// Copy state: 'idle' | 'done' | 'failed'; it resets after a few seconds so the button reads as ready again.
function useCopy(text) {
  const [state, setState] = useState('idle')
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    let ok
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      ok = legacyCopy(text)
    }
    setState(ok ? 'done' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), ok ? 2500 : 5000)
  }
  return [state, copy]
}

// Project screenshot; the slot disappears if the file is missing, so no broken frame or placeholder ships.
function ProjectShot({ shot, alt }) {
  const [missing, setMissing] = useState(false)
  if (missing) return null
  return (
    <span className="t-shot">
      <img
        src={shot.src}
        width={shot.width}
        height={shot.height}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setMissing(true)}
      />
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
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', meta.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', meta.description)
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', lang === 'en' ? 'en_US' : 'tr_TR')
    document.querySelector('meta[property="og:locale:alternate"]')?.setAttribute('content', lang === 'en' ? 'tr_TR' : 'en_US')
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
  const active = useSectionRoutes()
  const dark = theme === 'dark'
  const c = content[lang]
  const { profile, skills, experience, projects, certificates, languages, ui } = c
  const stops = routeStops(c)
  const [copyState, copyEmail] = useCopy(profile.email)
  return (
    <div className={`t-root${dark ? ' t-dark' : ''}`}>
      <header className="t-bar">
        <a href="/" onClick={(e) => goTo(e, '')} className="t-bar-name">Servet Demir</a>
        <nav>
          {Object.entries(ui.nav).map(([slug, label]) => (
            <a
              key={slug}
              href={`/${slug}`}
              onClick={(e) => goTo(e, slug)}
              className={slug === 'projects' || slug === 'contact' ? undefined : 't-nav-extra'}
              aria-current={active === slug ? 'location' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="t-lang"
          onClick={toggleLang}
          title={ui.otherLang}
        >
          {/* Accessible name = visible "TR EN" plus the action, so voice users can say what they see (WCAG 2.5.3). */}
          <span className={lang === 'tr' ? 'is-on' : ''}>TR</span>
          <span className={lang === 'en' ? 'is-on' : ''}>EN</span>
          <span className="t-sr" lang={lang === 'tr' ? 'en' : 'tr'}>
            {' '}
            {ui.otherLang}
          </span>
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
              <span>
                {profile.role.split(' · ').map((part, i) => (
                  <Fragment key={part}>
                    {i > 0 && <span className="t-sr"> · </span>}
                    <span className="t-role-part">{part}</span>
                  </Fragment>
                ))}
              </span>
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

          <section className="t-route" aria-label={ui.routeLabel}>
            <div className="t-route-head">
              <strong>{ui.route}</strong>
              <span>{profile.location}</span>
            </div>
            <ol>
              {stops.map((s) => (
                <li key={s.date || 'now'} className={s.now ? 'is-now' : ''}>
                  <time dateTime={s.date || todayIso()}>{s.date ? monthLabel(s.date, lang) : s.when}</time>
                  <span className="t-stop" aria-hidden="true" />
                  <div>
                    <strong>{s.what}</strong>
                    <span>{s.note}</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </section>

        <section className="t-sec" id={sections.projects}>
          <div className="t-sec-head">
            <h2 id="t-projects-title">{ui.nav.projects}</h2>
            <a href={profile.github} target="_blank" rel="noreferrer" className="t-allrepos">
              <Icon name="github" size={16} /> {ui.allRepos} <Icon name="arrow" size={15} />
            </a>
          </div>
          {/* A table to assistive tech, a grid on screen. Only the title is a link; its ::after stretches over the row. */}
          <div className="t-board" role="table" aria-labelledby="t-projects-title">
            <div className="t-board-row t-board-th" role="row">
              <span role="columnheader">{ui.colRepo}</span>
              <span role="columnheader">{ui.colProject}</span>
              <span role="columnheader" className="t-th-tech">{ui.colTech}</span>
              <span role="columnheader">
                <span className="t-sr">{ui.colLink}</span>
              </span>
            </div>
            {projects.map((p) => (
              <div key={p.repo} className="t-board-row t-board-item" role="row">
                <span className="t-repo" role="cell">
                  {p.repo}
                  <em>{p.lang}</em>
                </span>
                <span className="t-proj" role="cell">
                  <h3>
                    <a href={p.url} target="_blank" rel="noreferrer" className="t-proj-link">
                      {p.name}
                    </a>
                  </h3>
                  {p.summary}
                  <ul>
                    {p.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  {p.endpoint && (
                    <code className="t-endpoint">
                      <b>{p.endpoint.method}</b> {p.endpoint.path}
                    </code>
                  )}
                  {p.shot && <ProjectShot shot={p.shot} alt={p.shotAlt} />}
                </span>
                <span className="t-tech" role="cell">
                  {p.stack.map((s) => (
                    <em key={s}>{s}</em>
                  ))}
                </span>
                <span className="t-go" role="cell">
                  <Icon name="external" size={18} />
                </span>
              </div>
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
                <p className="t-exp-when">
                  <MonthRange start={e.start} end={e.end} lang={lang} />
                </p>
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
            <div className="t-mail-row">
              <a href={`mailto:${profile.email}`} className="t-mail" id="t-mail">
                <Icon name="mail" size={18} /> {profile.email}
              </a>
              <button
                type="button"
                className={`t-copy-btn${copyState === 'idle' ? '' : ` is-${copyState}`}`}
                onClick={copyEmail}
                aria-describedby="t-mail"
              >
                <Icon name={copyState === 'done' ? 'check' : 'copy'} size={16} />
                {copyState === 'done' ? ui.copied : copyState === 'failed' ? ui.copyFailed : ui.copyEmail}
              </button>
              <span className="t-sr" role="status">
                {copyState === 'done' ? ui.copiedStatus : copyState === 'failed' ? ui.copyFailedStatus : ''}
              </span>
            </div>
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
