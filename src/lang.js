import { useEffect, useState } from 'react'
import { content } from './data'

const readLang = () => (document.documentElement.lang === 'en' ? 'en' : 'tr')

// Current language, synced to <html lang>, the title, the description and localStorage.
export function useLang() {
  const [lang, setLang] = useState(readLang)
  useEffect(() => {
    const t = content[lang]
    document.documentElement.lang = lang
    document.title = t.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description)
    try {
      localStorage.setItem('lang', lang)
    } catch {
      /* storage blocked */
    }
  }, [lang])
  return [lang, setLang, content[lang]]
}

// '2026-06' -> 'Haz 2026'
export const month = (iso, t) => {
  const [y, m] = iso.split('-')
  return `${t.months[Number(m) - 1]} ${y}`
}
