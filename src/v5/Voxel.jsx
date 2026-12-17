import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import './Voxel.css'
import { goTo, useSectionRoutes } from '../router'
import { month, useLang } from '../lang'
import { Icon, TechIcon } from '../icons'
import { IconLink } from '../shared'
import { roomSrc, ui, useCopy, useKonami } from '../kit'

// Version 5, Voxel: the page is built around Servet's SameDesk avatar. The mascot stands big in the
// middle of the first screen, then jumps from block to block as the page scrolls (the blocks dip under
// his weight), points at the block under the pointer and says one line per section.
// Cards and buttons are blocks with extruded sides.
// Easter eggs: click it for hats (it comments after a while); the Konami code crowns it and rains blocks.

const Mascot = lazy(() => import('../avatar/Mascot'))

function Bar({ t, lang, setLang, active }) {
  const link = (slug, label) => (
    <a href={`/${slug}`} onClick={(e) => goTo(e, slug)} aria-current={active === slug ? 'true' : undefined}>
      {label}
    </a>
  )
  return (
    <header className="bar">
      <div className="container bar__in">
        <a className="bar__mark" href="/" onClick={(e) => goTo(e, '')}>
          <span className="cube" aria-hidden="true" />
          {t.profile.name}
        </a>
        <nav className="bar__nav" aria-label={lang === 'tr' ? 'Bölümler' : 'Sections'}>
          {link('projects', t.nav.projects)}
          {link('experience', t.nav.experience)}
          {link('skills', t.nav.skills)}
          {link('contact', t.nav.contact)}
        </nav>
        <button
          type="button"
          className="vbtn vbtn--icon"
          lang={lang === 'tr' ? 'en' : 'tr'}
          aria-label={t.nav.langLabel}
          title={t.nav.langLabel}
          onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')}
        >
          {lang === 'tr' ? 'EN' : 'TR'}
        </button>
      </div>
    </header>
  )
}

// The Konami code: grass, wood and stone blocks rain down the screen and tumble away.
const RAIN = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 37) % 100,
  d: 1.1 + ((i * 7) % 9) / 10,
  w: ((i * 13) % 6) / 10,
  s: 22 + ((i * 11) % 4) * 8,
  kind: ['grass', 'wood', 'stone', 'dirt'][i % 4],
}))
function BlockRain() {
  return (
    <div className="rain" aria-hidden="true">
      {RAIN.map((b, i) => (
        <span
          key={i}
          className={`rain__block rain__block--${b.kind}`}
          style={{
            '--x': `${b.x}%`,
            '--d': `${b.d}s`,
            '--w': `${b.w}s`,
            '--s': `${b.s}px`,
          }}
        />
      ))}
    </div>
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
            <a className="vbtn vbtn--grass" href="/projects" onClick={(e) => goTo(e, 'projects')}>
              {t.hero.primary}
              <Icon name="arrowDown" size={18} />
            </a>
            <IconLink className="vbtn vbtn--icon" href={t.profile.cv} label={t.hero.secondary} icon="download" download />
            <IconLink className="vbtn vbtn--icon" href={t.profile.github} label="GitHub" icon="github" />
            <IconLink className="vbtn vbtn--icon" href={t.profile.linkedin} label="LinkedIn" icon="linkedin" />
          </div>
        </div>
        {/* the mascot stands here on the first screen */}
        <div className="hero__stand" data-mascot="hero" aria-hidden="true" />
        <dl className="facts">
          {t.hero.facts.map((f) => (
            <div key={f.label} className="block block--small">
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

function Projects({ t }) {
  return (
    <section id="s-projects" className="section" aria-labelledby="projects-title">
      <h2 id="projects-title">{t.projects.title}</h2>
      <ul className="projects">
        {t.projects.items.map((p, i) => (
          <li key={p.id} className="block project" data-tone={i} data-stand={i % 2 ? 'r' : 'l'} data-say={p.id}>
            <div className="project__pic">
              {p.id === 'samedesk' ? (
                <img src={roomSrc('treehouse', false)} alt="" loading="lazy" width="1185" height="900" />
              ) : (
                <span className="project__glyph" aria-hidden="true">
                  {p.id === 'pts-api' ? '{ }' : '</>'}
                </span>
              )}
            </div>
            <div className="project__body">
              <h3>{p.name}</h3>
              <p className="dim">
                {p.kind}, {p.year}
              </p>
              <p>{p.line}</p>
              <p className="dim small">{p.stack}</p>
              <div className="actions">
                <a className="vbtn" href={p.links.code} target="_blank" rel="noreferrer" aria-label={`${t.projects.code}: ${p.name}`}>
                  <Icon name="github" size={18} />
                  {t.projects.code}
                </a>
                {p.links.live && <IconLink className="vbtn vbtn--icon" href={p.links.live} label={`${t.projects.live}: ${p.name}`} icon="external" />}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Experience({ t }) {
  return (
    <section id="s-experience" className="section" aria-labelledby="exp-title">
      <h2 id="exp-title">{t.nav.experience}</h2>
      <ol className="tower">
        {t.experience.rows.map((r, i) => (
          <li key={r.org} className="block floor" data-stand={i % 2 ? 'r' : 'l'} data-say={`exp${i}`}>
            <p className="floor__date num">
              <time dateTime={r.start}>{month(r.start, t)}</time>
              {r.end && (
                <>
                  {' – '}
                  <time dateTime={r.end}>{month(r.end, t)}</time>
                </>
              )}
            </p>
            <h3>{r.org}</h3>
            <p className="dim">{r.role}</p>
            <p>{r.line}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Skills({ t }) {
  const gpa = Number(t.skills.gpa.value.replace(',', '.'))
  const cubes = 20
  const lit = Math.round((gpa / 4) * cubes)
  return (
    <section id="s-skills" className="section" aria-labelledby="skills-title">
      <h2 id="skills-title">{t.nav.skills}</h2>
      <div className="skills">
        {t.skills.groups.map((g, gi) => (
          <div key={g.group} className="skills__group" data-stand="l" data-bubble="r" data-say={`tag${gi}`}>
            <p className="dim">{g.group}</p>
            <ul className="chips">
              {(gi === 3 ? [g.items] : g.items.split(', ')).map((s) => (
                <li key={s} className="chip" data-group={gi}>
                  <TechIcon name={s} />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="gpa block" data-stand="r" data-say="gpa">
          <p>
            <span className="dim">{t.skills.gpa.label}</span> <strong className="num">{t.skills.gpa.value}</strong>
          </p>
          <div className="gpa__cubes" role="img" aria-label={`${t.skills.gpa.label}: ${t.skills.gpa.value}`}>
            {Array.from({ length: cubes }, (_, n) => (
              <span key={n} className="cube" data-on={n < lit || undefined} />
            ))}
          </div>
        </div>
      </div>
      <h3 className="certs__title">{t.skills.certsTitle}</h3>
      <ul className="certs" data-stand="l" data-bubble="r" data-say="certs">
        {t.certificates.map((c) => (
          <li key={c.name}>
            <span>
              {c.name}
              <span className="dim small">{c.org}</span>
            </span>
            {c.url && <IconLink className="vbtn vbtn--icon vbtn--small" href={c.url} label={`${t.skills.verify}: ${c.name}`} icon="external" />}
          </li>
        ))}
      </ul>
    </section>
  )
}

function Contact({ t, u }) {
  const [done, copy] = useCopy()
  return (
    <section id="s-contact" className="section contact" aria-labelledby="contact-title">
      {/* desktop: he comes down to the floor here and shows the contact block with his hand; phones: he stands on it */}
      <div className="contact__grid">
        <div className="contact__stand" data-mascot="contact" data-point=".contact__block" data-say="contact" aria-hidden="true" />
        <div className="block contact__block" data-stand="phone" data-say="contact">
          <h2 id="contact-title">{t.contact.title}</h2>
          <p className="lead">{t.contact.line}</p>
          <div className="contact__mail">
            <a href={`mailto:${t.profile.email}`}>{t.profile.email}</a>
            <button type="button" className="vbtn vbtn--icon" onClick={() => copy(t.profile.email)} aria-label={u.copy} title={u.copy}>
              <Icon name={done ? 'check' : 'copy'} />
            </button>
            <span role="status" className="contact__toast">
              {done ? u.copied : ''}
            </span>
          </div>
          <div className="actions">
            <IconLink className="vbtn vbtn--icon" href={t.profile.github} label={u.openGithub} icon="github" />
            <IconLink className="vbtn vbtn--icon" href={t.profile.linkedin} label={u.openLinkedin} icon="linkedin" />
            <IconLink className="vbtn vbtn--icon" href={t.profile.cv} label={t.contact.cv} icon="download" download />
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Voxel() {
  const [lang, setLang, t] = useLang()
  const u = ui[lang]
  const active = useSectionRoutes()
  const mascotRef = useRef(null)
  const [egg, setEgg] = useState(null) // a line that replaces the section's for a few seconds
  const timer = useRef(0)
  const say = useCallback((line) => {
    clearTimeout(timer.current)
    setEgg(line)
    timer.current = setTimeout(() => setEgg(null), 4500)
  }, [])
  const onHat = (n, id) => {
    if (id === 'none' && n > 3) say(u.eggAllHats)
    else if (n === 5) say(u.eggHats)
  }
  const [rain, setRain] = useState(0) // a new key restarts the block rain
  useKonami(
    useCallback(() => {
      mascotRef.current?.party()
      say(u.konami)
      setRain((n) => n + 1)
    }, [say, u.konami]),
  )
  // what he says belongs to the block he stands on (the v6 puppet's lines, but his own for the hero and the end)
  const [spot, setSpot] = useState('hero')
  const lines = { ...u.talk, hero: u.says[''], contact: u.says.contact }
  const line = egg ?? lines[spot] ?? u.says[active] ?? u.says['']
  return (
    <div className="v5">
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <Bar t={t} lang={lang} setLang={setLang} active={active} />
      <main id="main">
        <Hero t={t} />
        {/* desktop: blocks zig-zag left and right, and he hops across the middle from one inner corner to the next */}
        <div className="container zig">
          <Projects t={t} />
          <Experience t={t} />
          <Skills t={t} />
          <Contact t={t} u={u} />
        </div>
      </main>
      <footer className="foot">
        <div className="container foot__in" data-stand="phone" data-say="contact">
          <div className="foot__who">
            <p className="foot__name">
              <span className="cube" aria-hidden="true" />
              {t.profile.name}, {t.contact.place}
            </p>
            <p className="dim small">{u.built}</p>
          </div>
          <div className="actions">
            <IconLink className="vbtn vbtn--icon" href={t.profile.github} label={u.openGithub} icon="github" />
            <IconLink className="vbtn vbtn--icon" href={t.profile.linkedin} label={u.openLinkedin} icon="linkedin" />
            <a className="vbtn" href="/" onClick={(e) => goTo(e, '')}>
              <span className="foot__up" aria-hidden="true">
                <Icon name="arrowDown" size={18} />
              </span>
              {u.toTop}
            </a>
          </div>
        </div>
      </footer>
      {rain > 0 && <BlockRain key={rain} />}
      <Suspense fallback={null}>
        <Mascot label={u.mascotLabel} hatLabel={u.hat} fallback="/samedesk/avatars/glasses-round-male.webp" onHat={onHat} onStand={setSpot} controlRef={mascotRef}>
          <p className="bubble" key={line} aria-live="polite">
            {line}
          </p>
        </Mascot>
      </Suspense>
    </div>
  )
}
