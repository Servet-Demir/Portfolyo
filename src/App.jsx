import { lazy, Suspense } from 'react'
import { Switcher } from './shared'

// Candidate designs; ?v=5 or 6 picks one (kept for the tab, since scroll-spy rewrites the URL).
// Each loads on its own so only its CSS and fonts reach the page.
const versions = {
  5: lazy(() => import('./v5/Voxel')),
  6: lazy(() => import('./v6/Kagit')),
}

function pickVersion() {
  const q = Number(new URLSearchParams(window.location.search).get('v'))
  try {
    if (versions[q]) sessionStorage.setItem('v', q)
    const saved = Number(sessionStorage.getItem('v'))
    return versions[saved] ? saved : 5 // an old pick (1-4) no longer exists
  } catch {
    return versions[q] ? q : 5
  }
}

const v = pickVersion()

// For whoever opens the console.
console.log('%cMerhaba! Kodu merak ettiysen: https://github.com/Servet-Demir', 'font: 600 14px/1.6 Georgia, serif')
const Page = versions[v]

export default function App() {
  return (
    <Suspense fallback={null}>
      <Page />
      <Switcher current={v} lang={document.documentElement.lang === 'en' ? 'en' : 'tr'} />
    </Suspense>
  )
}
