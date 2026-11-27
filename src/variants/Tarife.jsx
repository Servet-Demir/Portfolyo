import { useEffect, useState } from 'react'
import { profile, skills, education, experience, projects, certificates, languages } from '../data'
import Icon from '../components/Icon'
import { goTo, sections, useSectionRoutes } from '../router'
import './Tarife.css'

// Career as a route, oldest stop first. Facts only from data.js.
const stops = [
  { when: 'Eyl 2024', what: education.school, note: education.degree },
  { when: 'Oca 2026', what: experience[1].company, note: experience[1].role },
  { when: 'Haz 2026', what: experience[0].company, note: experience[0].role },
  { when: 'Bugün', what: '3. sınıf, GNO ' + education.gpa, note: 'Staj fırsatı arıyor', now: true },
]

function AnkaraClock() {
  const fmt = () =>
    new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }).format(
      new Date(),
    )
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 15000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="t-clock" title="Ankara saati">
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

export default function Tarife() {
  const [theme, toggleTheme] = useTheme()
  useSectionRoutes()
  const dark = theme === 'dark'
  return (
    <div className={`t-root${dark ? ' t-dark' : ''}`}>
      <header className="t-bar">
        <a href="/" onClick={(e) => goTo(e, '')} className="t-bar-name">Servet Demir</a>
        <nav>
          <a href="/projects" onClick={(e) => goTo(e, 'projects')}>Projeler</a>
          <a href="/experience" onClick={(e) => goTo(e, 'experience')}>Deneyim</a>
          <a href="/skills" onClick={(e) => goTo(e, 'skills')}>Yetenekler</a>
          <a href="/contact" onClick={(e) => goTo(e, 'contact')}>İletişim</a>
        </nav>
        <AnkaraClock />
        <button
          type="button"
          className="t-theme"
          onClick={toggleTheme}
          aria-label={dark ? 'Açık temaya geç' : 'Koyu temaya geç'}
          title={dark ? 'Açık tema' : 'Koyu tema'}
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
                Projelere git <Icon name="arrow" size={16} />
              </a>
              <a href={profile.cv} download className="t-btn t-btn-quiet">
                <Icon name="download" size={16} /> CV indir
              </a>
            </div>
          </div>

          <div className="t-route" aria-label="Kariyer güzergahı">
            <div className="t-route-head">
              <strong>Güzergah</strong>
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
            <h2>Projeler</h2>
            <a href={profile.github} target="_blank" rel="noreferrer">
              <Icon name="github" size={15} /> Tüm repolar
            </a>
          </div>
          <div className="t-board">
            <div className="t-board-row t-board-th" aria-hidden="true">
              <span>Repo</span>
              <span>Proje</span>
              <span>Teknoloji</span>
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
            <h2>Deneyim</h2>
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
              <h2>Yetenekler</h2>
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
              <h2>Sertifikalar</h2>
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
            <h2>Bir sonraki durak sizin ekibiniz olabilir.</h2>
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
