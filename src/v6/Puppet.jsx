import { useEffect, useRef } from 'react'
import { paper } from './sound'

// Paper Servet: a flat paper puppet with brass split pins at the shoulders, hips and neck. He walks
// along the bottom edge of the window, left and right, to whichever piece of the page is in view
// (anything marked data-talk), turns to it, lifts an arm toward it and says one line about it; the
// piece lifts a little while he presents it. His mouth opens on the vowels as the line types out.
// Several pieces in view (the three project cards, the skill tags) he introduces one after another,
// walking between them; hovering a piece calls him over at once, scrolling sends him to the piece
// nearest the middle of the window. He never stands on the pages.
// One rAF loop writes transforms straight to the SVG, so React never re-renders per frame; with
// nothing to do the loop sleeps and only looks around twice a second.
// Reduced motion: he stands still under the piece and the line appears whole.

const VOWELS = /[aeıioöuüâîûAEIİOÖUÜ]/
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const DWELL = 2600 // ms he lingers after a line before moving on
const AGAIN = 30000 // a piece he has introduced waits this long before he introduces it again

export default function Puppet({ lines, label, pokes }) {
  const root = useRef(null)
  const text = useRef(null)
  const live = useRef(null)
  const linesRef = useRef(lines)
  const pokesRef = useRef(pokes)
  const pokeRef = useRef(() => {})
  const resetRef = useRef(() => {})

  useEffect(() => {
    linesRef.current = lines
    pokesRef.current = pokes
    resetRef.current()
  }, [lines, pokes])

  useEffect(() => {
    const el = root.current
    const p = Object.fromEntries([...el.querySelectorAll('[data-part]')].map((n) => [n.dataset.part, n]))
    const bubble = text.current.parentElement
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let h // puppet height in px
    let half // half his width: the art is 100 x 200
    let bw // bubble width, fixed in CSS
    const measure = () => {
      h = innerWidth < 640 ? 112 : 180
      half = h / 4
      bw = bubble.offsetWidth
    }
    measure()

    let x = -80 // he walks in from the left edge
    let v = 0
    let phase = 0
    let face = 1
    let arm = 0
    let target = null
    let due = false // hedefe varınca konuşacak
    let targetAt = 0
    let hovered = null
    let hoverAt = 0
    let leftAt = 0 // fare parçalardan çıktığı an; 0 = hâlâ bir parçanın üstünde
    let mouse = null // son fare konumu; kaydırınca altına hangi parçanın geldiğine bakmak için
    let scrolledAt = -1e9
    let rehit = false
    let hitAt = 0
    const said = new Map() // key -> time last introduced
    let talk = null // { key, line, t0, done }
    let presented = null
    let poke = 0

    // yalnız değişen değer DOM'a yazılır: aynı değeri yazmak bile tarayıcıya iş çıkarır
    const was = {}
    const put = (key, value, write) => {
      if (was[key] === value) return
      was[key] = value
      write(value)
    }
    const type = (s) => put('text', s, () => (text.current.textContent = s))
    const turn = (k, deg) => put(k, deg.toFixed(1), (a) => p[k].setAttribute('transform', `rotate(${a})`))

    const say = (key, line, now) => {
      talk = { key, line, t0: now, done: 0 }
      live.current.textContent = line // screen readers get the whole line once
      if (still) type(line)
    }
    const hush = () => {
      talk = null
      type('')
    }

    // what is in view: pieces whose box crosses the middle band of the window, in reading order,
    // each with its distance to the middle. The current one counts as long as it is on screen.
    const inView = () => {
      const lo = innerHeight * 0.2
      const hi = innerHeight * 0.72
      const mid = (lo + hi) / 2
      return [...document.querySelectorAll('[data-talk]')]
        .map((n) => ({ n, r: n.getBoundingClientRect() }))
        .filter(({ n, r }) => r.width > 0 && ((r.bottom > lo && r.top < hi) || (n === target && r.bottom > 0 && r.top < innerHeight)))
        .sort(({ r: a }, { r: b }) => (Math.abs(a.top - b.top) < 40 ? a.left - b.left : a.top - b.top))
        .map(({ n, r }) => ({ n, gap: Math.max(0, r.top - mid, mid - r.bottom) }))
    }

    // measuring every piece is a layout read: do it a few times a second, not every frame
    let seen = []
    let seenAt = -1e9
    let pickedY = scrollY
    const pick = (now) => {
      // parça sunulurken 5px kalkar; fare kenardaysa boşluğa düşer. Hover'ı hemen bırakma, yoksa gidip gelir.
      if (hovered && (!hovered.isConnected || (leftAt && now - leftAt > 700))) hovered = null
      if (hovered) return now - hoverAt > 80 || !target ? hovered : target // fare geçip giderken peşine takılma
      if (now - seenAt > 100) {
        seen = inView()
        seenAt = now
      }
      if (!seen.length) return target
      const at = seen.findIndex((s) => s.n === target)
      // sayfa kaydı ya da parça ekrandan çıktı: ekranın ortasına en yakın olana git
      if (at < 0 || Math.abs(scrollY - pickedY) > 80) {
        pickedY = scrollY
        const near = Math.min(...seen.map((s) => s.gap)) + 40
        return at >= 0 && seen[at].gap <= near ? target : seen.find((s) => s.gap <= near).n
      }
      // keep the current one while he is still talking about it or lingering
      if (due || (talk && (!talk.done || now - talk.done < DWELL))) return target
      const fresh = (s) => now - (said.get(s.n.dataset.talk) ?? -Infinity) > AGAIN
      return (seen.slice(at + 1).find(fresh) ?? seen.find(fresh))?.n ?? target
    }

    // fare bir parçaya girince ya da kaydırınca altına parça gelince çağrılır
    const hover = (n) => {
      leftAt = 0
      if (n === hovered) return
      hovered = n
      hoverAt = performance.now()
      if (n === target && !talk) due = true
      wake()
    }
    const onMove = (e) => {
      mouse = e.pointerType === 'touch' ? null : [e.clientX, e.clientY]
      if (!mouse || el.contains(e.target)) return // kuklanın kendisi hover'ı bozmasın
      const n = e.target.closest?.('[data-talk]')
      if (n) hover(n)
      else if (hovered && !leftAt) leftAt = performance.now()
    }
    const onLeave = () => {
      mouse = null
      if (hovered && !leftAt) leftAt = performance.now()
    }
    const onScroll = () => {
      scrolledAt = performance.now()
      rehit = true
      wake()
    }
    const onResize = () => {
      measure()
      wake()
    }

    pokeRef.current = () => {
      const list = pokesRef.current
      say(`poke-${poke}`, list[poke % list.length], performance.now())
      poke++
      p.flip.animate?.([{ transform: `scaleX(${face})` }, { transform: `scaleX(${-face})`, offset: 0.5 }, { transform: `scaleX(${face})` }], { duration: 520, easing: 'ease-in-out' })
      paper.flap(0.25, true, 'puppet')
      wake()
    }
    // dil değişti: yarım kalan cümleyi bırak, parçayı yeni dilde anlat
    resetRef.current = () => {
      hush()
      said.clear()
      due = true
      wake()
    }

    let last = performance.now()
    let raf = 0
    let timer = 0
    const frame = (now) => {
      raf = 0
      const dt = clamp((now - last) / 1000, 0, 0.1)
      last = now

      // sayfa farenin altından kaydı: üstünde durduğu parça değişmiş olabilir
      if (rehit && now - hitAt > 80) {
        rehit = false
        hitAt = now
        const n = mouse && document.elementFromPoint(...mouse)?.closest('[data-talk]')
        if (n) hover(n)
        else hovered = null
      }
      const next = pick(now)
      if (next !== target) {
        target = next
        targetAt = now
        due = true
        hush()
      }

      // where to stand: under the piece's middle, kept on screen
      let goal = x
      let mid = x
      if (target) {
        const r = target.getBoundingClientRect()
        mid = r.left + r.width / 2
        // phones: every piece is full width, so stand under its right quarter, clear of the text's start
        goal = clamp(innerWidth < 640 ? r.left + r.width * 0.8 : mid, half + 8, innerWidth - half - 8)
      }
      const dx = goal - x
      if (still) x = goal
      else {
        // walk: ease up to pace, slow down on arrival (a soft spring, never a snap)
        // varışa çok yakınsa dur: yayın küçük taşmaları onu ileri geri titretmesin
        const pace = Math.abs(dx) < 6 ? 0 : Math.min(h * 2.2, Math.abs(dx) * 3.2) * Math.sign(dx)
        // yön değişince eski yöne kaymaya devam etmesin, yerinde dönsün
        if (pace && v && Math.sign(pace) !== Math.sign(v)) v = 0
        v += (pace - v) * Math.min(1, dt * 6)
        if (!pace && Math.abs(v) < 2) v = 0
        x += v * dt
      }
      const moving = Math.abs(v) > 14
      const settled = now - scrolledAt > 120

      // all but there: introduce the piece. Mid-scroll he waits until the piece has held for a moment,
      // and a line he was poked into saying gets finished first.
      const near = still || Math.abs(dx) < 120
      if (due && target && near && (settled || now - targetAt > 300) && (!talk || (talk.done && now - talk.done > 1200))) {
        due = false
        const line = linesRef.current[target.dataset.talk]
        if (line) say(target.dataset.talk, line, now)
      }

      // typing and the mouth
      let mouth = false
      if (talk) {
        const n = still ? talk.line.length : clamp(Math.floor((now - talk.t0) / 32), 0, talk.line.length)
        type(talk.line.slice(0, n))
        if (n < talk.line.length) mouth = VOWELS.test(talk.line[n]) && Math.floor(now / 70) % 3 !== 0
        else if (!talk.done) {
          talk.done = now
          said.set(talk.key, now)
        } else if (now - talk.done > DWELL + 2400) hush()
      }
      put('talking', !!talk, (on) => el.toggleAttribute('data-talking', on))
      put('mouth', mouth, (on) => p.mouth.toggleAttribute('data-open', on))

      // the piece he presents lifts a little
      const show = talk && near && target && talk.key === target.dataset.talk ? target : null
      if (show !== presented) {
        if (presented) delete presented.dataset.presented
        if (show) show.dataset.presented = ''
        presented = show
      }

      // facing: the way he walks, else toward the piece he is talking about
      if (moving) face = Math.sign(v)
      else if (Math.abs(mid - x) > 30) face = Math.sign(mid - x)

      // gait: the legs swing with the distance walked, so the feet never slide
      const amp = clamp(Math.abs(v) / (h * 0.9), 0, 1)
      const before = Math.floor(phase / Math.PI)
      phase += (Math.abs(v) * dt) / (h * 0.32)
      // a foot lands every half stride
      if (amp > 0.3 && Math.floor(phase / Math.PI) !== before) paper.step(Math.floor(phase / Math.PI) % 2, (x / innerWidth) * 2 - 1)
      const s = Math.sin(phase)
      const swing = -s * 16 * amp
      const bob = Math.abs(Math.cos(phase)) * 3 * amp
      const lift = show ? -104 + (still ? 0 : Math.sin(now / 260) * 6) : swing
      arm = still || Math.abs(lift - arm) < 0.5 ? lift : arm + (lift - arm) * Math.min(1, dt * 14) // kol bir anda atlamasın
      const nod = mouth ? 3 : talk && !talk.done && !still ? Math.sin(now / 180) * 1.5 : 0

      put('at', `translate3d(${(x - half).toFixed(1)}px, ${(-bob).toFixed(1)}px, 0)`, (t) => (el.style.transform = t))
      put('face', face, (f) => el.style.setProperty('--face', f))
      turn('legL', s * 26 * amp)
      turn('legR', -s * 26 * amp)
      turn('armF', arm)
      turn('armB', -swing)
      turn('head', nod + (moving ? face * 3 : 0))

      // keep the bubble on screen while he walks under it
      const left = clamp(x - bw / 2, 8, innerWidth - bw - 8) - (x - half)
      put('bubble', `${left.toFixed(1)}px`, (l) => (bubble.style.translate = l))
      put('tail', `${(half - left).toFixed(1)}px`, (t) => bubble.style.setProperty('--tail', t))

      // yapacak iş yoksa her kare yerine saniyede iki kez bakar; fare, kaydırma ya da dokunuş hemen uyandırır
      const busy = due || !settled || rehit || (hovered && hovered !== target) || (!still && (v !== 0 || talk || arm !== lift))
      if (busy) raf = requestAnimationFrame(frame)
      else timer = setTimeout(wake, 500)
    }
    function wake() {
      clearTimeout(timer)
      if (!raf) raf = requestAnimationFrame(frame)
    }
    wake()

    const page = document.documentElement
    addEventListener('pointermove', onMove, { passive: true })
    page.addEventListener('pointerleave', onLeave)
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      removeEventListener('pointermove', onMove)
      page.removeEventListener('pointerleave', onLeave)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onResize)
      pokeRef.current = resetRef.current = () => {}
      if (presented) delete presented.dataset.presented
    }
  }, [])

  return (
    <div className="puppet" ref={root} style={{ transform: 'translate3d(-200px, 0, 0)' }}>
      <div className="puppet__bubble" aria-hidden="true">
        <p ref={text} />
      </div>
      <p className="sr-only" aria-live="polite" ref={live} />
      <button type="button" className="puppet__body" aria-label={label} title={label} onClick={() => pokeRef.current()}>
        <span className="puppet__flip" data-part="flip">
          <svg viewBox="0 0 100 200" aria-hidden="true" focusable="false">
            <defs>
              <radialGradient id="pp-brass" cx="35%" cy="30%" r="75%">
                <stop offset="0" style={{ stopColor: 'var(--core)' }} />
                <stop offset=".35" style={{ stopColor: 'var(--ochre)' }} />
                <stop offset="1" style={{ stopColor: 'var(--ochre-2)' }} />
              </radialGradient>
            </defs>
            <ellipse className="puppet__shadow" cx="50" cy="196" rx="30" ry="4" />
            {/* back leg and arm, behind the shirt */}
            <g transform="translate(57 126)">
              <g data-part="legR">
                <rect x="-6" y="-4" width="12" height="62" rx="3" style={{ fill: 'var(--denim-2)' }} />
                <path d="M-6 56h12q8 0 8 8h-20Z" style={{ fill: 'var(--page-2)' }} />
              </g>
            </g>
            <g transform="translate(30 82)">
              <g data-part="armB">
                <rect x="-4.5" y="-2" width="9" height="42" rx="4.5" style={{ fill: 'var(--skin)' }} filter="url(#pc-lit)" />
                <path d="M-7-6q7-3 14 0l1 16q-8 2-16 0Z" style={{ fill: 'var(--tee)' }} filter="url(#pc-lit)" />
                <path d="M-7.6 9.6q7.6 2 15.2 0" stroke="var(--tee-2)" strokeWidth="1.6" fill="none" />
              </g>
            </g>
            <g transform="translate(43 126)">
              <g data-part="legL">
                <rect x="-6" y="-4" width="12" height="62" rx="3" style={{ fill: 'var(--denim)' }} filter="url(#pc-lit)" />
                <path d="M-6 56h12q8 0 8 8h-20Z" style={{ fill: 'var(--core)' }} />
                <path d="M-6 61h20" stroke="var(--rose)" strokeWidth="2" />
              </g>
            </g>
            {/* gövde; kollar kalkınca onlarla dönsün diye tişört kolları kolların üstünde */}
            <path d="M45 62h10v12H45Z" style={{ fill: 'var(--skin)' }} />
            <path filter="url(#pc-lit)" style={{ fill: 'var(--tee)' }} d="M32 74q18-7 36 0q4 2 4 8l-4 6v46H32V88l-4-6q0-6 4-8Z" />
            <path d="M33 118h34" stroke="var(--tee-2)" strokeWidth="3" />
            {/* head on a neck pin */}
            <g transform="translate(50 70)">
              <g data-part="head">
                <g transform="translate(-50 -70)">
                  <path filter="url(#pc-lit)" style={{ fill: 'var(--skin)' }} d="M30 40q0-23 21-23t21 23v10q0 21-21 21T30 50Z" />
                  <path filter="url(#pc-lit)" style={{ fill: 'var(--hair)' }} d="M28 44q-4-20 9-26q6-9 19-7q17 3 18 28l-6-4q-3-8-11-10q-9-1-17 3q-8 4-12 16Z" />
                  <path d="M41 23q7-7 15-8" stroke="var(--hair-2)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  <g className="puppet__eyes">
                    <circle cx="45" cy="46" r="2.6" style={{ fill: 'var(--ink)' }} />
                    <circle cx="61" cy="46" r="2.6" style={{ fill: 'var(--ink)' }} />
                  </g>
                  <path d="M40 37.5h7M57 37.5h7" stroke="var(--hair)" strokeWidth="2.6" strokeLinecap="round" />
                  {/* thin round glasses, like the real ones */}
                  <g className="puppet__glasses">
                    <circle cx="45" cy="46" r="5.4" />
                    <circle cx="61" cy="46" r="5.4" />
                    <path d="M50.4 45.6q2.6-1.8 5.2 0M39.6 45.2 32 43.6" />
                  </g>
                  <circle cx="40" cy="53" r="3.4" style={{ fill: 'var(--rose)' }} opacity=".5" />
                  <circle cx="65" cy="53" r="3.4" style={{ fill: 'var(--rose)' }} opacity=".5" />
                  <path d="M45 55.5q8-4 16 0" stroke="var(--hair)" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                  <g className="puppet__mouth" data-part="mouth">
                    <path className="puppet__mouth-shut" d="M49 59.5h8" stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" />
                    <ellipse className="puppet__mouth-open" cx="53" cy="60.5" rx="3.6" ry="3" style={{ fill: 'var(--ink-2)' }} />
                  </g>
                  <path style={{ fill: 'var(--hair)' }} d="M49 63.5h8l-1.5 6h-5Z" />
                </g>
              </g>
            </g>
            {/* front arm: it presents the piece he talks about */}
            <g transform="translate(70 82)">
              <g data-part="armF">
                <rect x="-4.5" y="-2" width="9" height="42" rx="4.5" style={{ fill: 'var(--skin)' }} filter="url(#pc-lit)" />
                <path d="M-7-6q7-3 14 0l1 16q-8 2-16 0Z" style={{ fill: 'var(--tee)' }} filter="url(#pc-lit)" />
                <path d="M-7.6 9.6q7.6 2 15.2 0" stroke="var(--tee-2)" strokeWidth="1.6" fill="none" />
              </g>
            </g>
            {/* brass split pins at every joint: neck, both shoulders, both hips */}
            {[[50, 72], [30, 82], [70, 82], [43, 126], [57, 126]].map(([cx, cy]) => (
              <g key={`${cx}-${cy}`} className="puppet__pin" transform={`translate(${cx} ${cy})`}>
                <circle r="2.7" />
                <path d="M-1.3 0h2.6" />
              </g>
            ))}
          </svg>
        </span>
      </button>
    </div>
  )
}
