import { Icon } from './icons'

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
