// Vercel fonksiyonu: GET /api/github, portfolyo sahibinin bir yıllık katkılarını ve son açık hareketlerini döner.
// Veri kendi token'ımızla alınır (GITHUB_TOKEN ortam değişkeni, yalnız public okuma izinli fine-grained token).
// Kullanıcı adı sabit, böylece açık bir GitHub proxy'si olarak kullanılamaz. CDN her cevabı bir saat tutar.
import process from 'node:process'
import { content } from '../src/data.js'

const login = content.tr.profile.github.split('/').pop()
const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 }

async function gh(path, init = {}) {
  const r = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'portfolio-github-activity', ...init.headers },
  })
  if (!r.ok) throw new Error(`GitHub ${path}: ${r.status}`)
  return r.json()
}

async function calendar() {
  const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
    totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } } }`
  const res = await gh('/graphql', { method: 'POST', body: JSON.stringify({ query, variables: { login } }) })
  if (res.errors) throw new Error(res.errors[0].message)
  const cal = res.data.user.contributionsCollection.contributionCalendar
  return {
    total: cal.totalContributions,
    days: cal.weeks.flatMap((w) => w.contributionDays.map((d) => [d.date, d.contributionCount, LEVELS[d.contributionLevel]])),
  }
}

async function events() {
  const list = await gh(`/users/${login}/events/public?per_page=100`)
  return list
    .filter((e) => e.type === 'PushEvent' || (e.type === 'PullRequestEvent' && ['opened', 'merged', 'closed'].includes(e.payload.action)))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5)
    .map((e) => ({ kind: e.type === 'PushEvent' ? 'push' : e.payload.action, repo: e.repo.name, at: e.created_at }))
}

export async function GET() {
  if (!process.env.GITHUB_TOKEN) return Response.json({ error: 'GITHUB_TOKEN is not set' }, { status: 500 })
  const [cal, ev] = await Promise.allSettled([calendar(), events()])
  for (const r of [cal, ev]) if (r.status === 'rejected') console.error(r.reason)
  if (cal.status === 'rejected' && ev.status === 'rejected') {
    return Response.json({ error: 'GitHub unavailable' }, { status: 502, headers: { 'cache-control': 'no-store' } })
  }
  const whole = cal.status === 'fulfilled' && ev.status === 'fulfilled'
  return Response.json(
    { ...(cal.value || {}), events: ev.value || [] },
    // kısmi cevap kısa tutulur ki GitHub'daki anlık bir sorun bir saat boyunca takılı kalmasın
    { headers: { 'cache-control': whole ? 'public, s-maxage=3600, stale-while-revalidate=86400' : 'public, s-maxage=60' } },
  )
}
