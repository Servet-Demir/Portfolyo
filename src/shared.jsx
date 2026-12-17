import { Icon } from './icons'
import { ui } from './kit'

// Temporary picker so the versions can be compared; delete once one is chosen.
export function Switcher({ current, lang }) {
  const href = (n) => `${window.location.pathname}?v=${n}`
  return (
    <nav className="switcher" aria-label={ui[lang].version}>
      {[5, 6].map((n) => (
        <a key={n} href={href(n)} aria-current={n === current ? 'page' : undefined}>
          {ui[lang].version} {n}
        </a>
      ))}
    </nav>
  )
}

export function IconLink({ href, label, icon, download, className = 'icon-btn' }) {
  const ext = href.startsWith('http')
  return (
    <a
      className={className}
      href={href}
      aria-label={label}
      title={label}
      download={download || undefined}
      target={ext ? '_blank' : undefined}
      rel={ext ? 'noreferrer' : undefined}
    >
      <Icon name={icon} />
    </a>
  )
}
