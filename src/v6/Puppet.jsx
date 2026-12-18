import { useEffect, useRef } from 'react'
import { paper } from './sound'

// Paper Servet: a flat paper puppet with brass split pins at the shoulders, hips and neck. He walks
// along the bottom edge of the window, left and right, to whichever piece of the page is in view
// (anything marked data-talk), turns to it, lifts an arm toward it and says one line about it; the
// piece lifts a little while he presents it. His mouth opens on the vowels as the line types out.
// Several pieces in view (the three project cards, the skill tags) he introduces one after another,
// walking between them; hovering a piece calls him over. He never stands on the pages.
// One rAF loop writes transforms straight to the SVG, so React never re-renders per frame.
// Reduced motion: he stands still under the piece and the line appears whole.

const VOWELS = /[aeıioöuüâîûAEIİOÖUÜ]/
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const DWELL = 2600 // ms he lingers after a line before moving on
const AGAIN = 30000 // a piece he has introduced waits this long before he introduces it again

export default function Puppet({ lines, label, pokes }) {
  const root = useRef(null)
  const parts = useRef({})
  const text = useRef(null)
  const live = useRef(null)
  const linesRef = useRef(lines)
  const pokesRef = useRef(pokes)
  const pokeRef = useRef(() => {})

  useEffect(() => {
    linesRef.current = lines
    pokesRef.current = pokes
  }, [lines, pokes])

  useEffect(() => {
    const el = root.current
    const p = parts.current
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const size = () => (innerWidth < 640 ? 112 : 180) // puppet height in px
    const W = () => size() / 2 // his width: the art is 100 x 200

    let x = -80 // he walks in from the left edge
    let v = 0
    let phase = 0
    let face = 1
    let target = null
    let hovered = null
    let hoverAt = 0
    let leftAt = 0 // fare parçalardan çıktığı an; 0 = hâlâ bir parçanın üstünde
    const said = new Map() // key -> time last introduced
    let talk = null // { key, line, t0, done }
    let presented = null
    let poke = 0

    const say = (key, line, now) => {
      talk = { key, line, t0: now, done: 0 }
      said.set(key, now)
      live.current.textContent = line // screen readers get the whole line once
      if (still) text.current.textContent = line
    }

    // what is in view: pieces whose box crosses the middle band of the window, in reading order
    const inView = () => {
      const lo = innerHeight * 0.2
      const hi = innerHeight * 0.72
      return [...document.querySelectorAll('[data-talk]')]
        .map((n) => [n, n.getBoundingClientRect()])
        .filter(([, r]) => r.bottom > lo && r.top < hi && r.width > 0)
        .sort(([, a], [, b]) => (Math.abs(a.top - b.top) < 40 ? a.left - b.left : a.top - b.top))
        .map(([n]) => n)
    }

    // measuring every piece is a layout read: do it a few times a second, not every frame
    let seen = []
    let seenAt = -1e9
    const pick = (now) => {
      // parça sunulurken 5px kalkar; fare kenardaysa boşluğa düşer. Hover'ı hemen bırakma, yoksa gidip gelir.
      if (hovered && leftAt && now - leftAt > 700) hovered = null
      if (hovered && document.contains(hovered)) {
        if (now - hoverAt > 250) return hovered
        if (target) return target // fare parçalar üstünden geçerken başka yere yürüme
      }
      if (now - seenAt > 150) {
        seen = inView()
        seenAt = now
      }
      const list = seen
      if (!list.length) return target
      // keep the current one while he is still talking about it or lingering
      if (target && list.includes(target) && (!talk || talk.key !== target.dataset.talk || !talk.done || now - talk.done < DWELL)) return target
      const fresh = list.filter((n) => now - (said.get(n.dataset.talk) ?? -Infinity) > AGAIN)
      if (!fresh.length) return list.includes(target) ? target : list[0]
      const after = target ? fresh.find((n) => list.indexOf(n) > list.indexOf(target)) : null
      return after ?? fresh[0]
    }

    const onOver = (e) => {
      if (e.pointerType === 'touch' || el.contains(e.target)) return // kuklanın kendisi hover'ı bozmasın
      const n = e.target.closest?.('[data-talk]')
      if (n) {
        leftAt = 0
        if (n !== hovered) {
          hovered = n
          hoverAt = performance.now()
        }
      } else if (hovered && !leftAt) leftAt = performance.now()
    }
    addEventListener('pointerover', onOver)

    pokeRef.current = () => {
      const list = pokesRef.current
      say(`poke-${poke}`, list[poke % list.length], performance.now())
      poke++
      p.flip.animate?.([{ transform: `scaleX(${face})` }, { transform: `scaleX(${-face})`, offset: 0.5 }, { transform: `scaleX(${face})` }], { duration: 520, easing: 'ease-in-out' })
      paper.flap(0.25, true, 'puppet')
    }

    let bw = 0
    const onResize = () => (bw = 0)
    addEventListener('resize', onResize)
    let last = performance.now()
    let raf = requestAnimationFrame(function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const h = size()
      const next = pick(now)
      if (next !== target) target = next

      // where to stand: under the piece's middle, kept on screen
      let goal = x
      if (target) {
        const r = target.getBoundingClientRect()
        // phones: every piece is full width, so stand under its right quarter, clear of the text's start
        goal = clamp(r.left + r.width * (innerWidth < 640 ? 0.8 : 0.5), W() + 8, innerWidth - W() - 8)
      }
      const dx = goal - x
      if (still) {
        x = goal
        v = 0
      } else {
        // walk: ease up to pace, slow down on arrival (a soft spring, never a snap)
        // varışa çok yakınsa dur: yayın küçük taşmaları onu ileri geri titretmesin
        const pace = Math.abs(dx) < 6 ? 0 : Math.min(h * 2.2, Math.abs(dx) * 3.2) * Math.sign(dx)
        // yön değişince eski yöne kaymaya devam etmesin, yerinde dönsün
        if (pace && v && Math.sign(pace) !== Math.sign(v)) v = 0
        v += (pace - v) * Math.min(1, dt * 6)
        x += v * dt
      }
      const moving = Math.abs(v) > 14

      // arrived and quiet: introduce the piece
      if (target && !moving && Math.abs(dx) < 10 && (!talk || talk.key !== target.dataset.talk)) {
        const line = linesRef.current[target.dataset.talk]
        if (line) say(target.dataset.talk, line, now)
      }
      if (talk && !talk.key.startsWith('poke') && target && talk.key !== target.dataset.talk && moving) {
        talk = null // walked away mid-line
        text.current.textContent = ''
      }

      // typing and the mouth
      let mouth = false
      if (talk && !still) {
        const n = Math.min(talk.line.length, Math.floor((now - talk.t0) / 32))
        text.current.textContent = talk.line.slice(0, n)
        if (n < talk.line.length) mouth = VOWELS.test(talk.line[n] ?? '') && Math.floor(now / 70) % 3 !== 0
        else if (!talk.done) talk.done = now
      } else if (talk && still && !talk.done) talk.done = now
      if (talk && talk.done && now - talk.done > DWELL + 2400) {
        talk = null
        text.current.textContent = ''
      }
      if (talk) el.dataset.talking = ''
      else delete el.dataset.talking
      if (mouth) p.mouth.dataset.open = ''
      else delete p.mouth.dataset.open

      // the piece he presents lifts a little
      const show = talk && !moving && target && talk.key === target.dataset.talk ? target : null
      if (show !== presented) {
        if (presented) delete presented.dataset.presented
        if (show) show.dataset.presented = ''
        presented = show
      }

      // facing: the way he walks, else toward the piece he is talking about
      if (moving) face = Math.sign(v)
      else if (target) {
        const r = target.getBoundingClientRect()
        const c = r.left + r.width / 2
        if (Math.abs(c - x) > 30) face = Math.sign(c - x)
      }

      // gait: the legs swing with the distance walked, so the feet never slide
      const amp = clamp(Math.abs(v) / (h * 0.9), 0, 1)
      const before = Math.floor(phase / Math.PI)
      phase += (Math.abs(v) * dt) / (h * 0.32)
      // a foot lands every half stride
      if (amp > 0.3 && Math.floor(phase / Math.PI) !== before) paper.step(Math.floor(phase / Math.PI) % 2, (x / innerWidth) * 2 - 1)
      const s = Math.sin(phase)
      const legA = s * 26 * amp
      const armA = -s * 16 * amp
      const bob = Math.abs(Math.cos(phase)) * 3 * amp
      const breathe = still ? 0 : Math.sin(now / 900) * 0.6
      const present = show ? -104 + Math.sin(now / 260) * 6 : armA
      const nod = mouth ? 3 : talk && !talk.done ? Math.sin(now / 180) * 1.5 : breathe

      el.style.transform = `translate3d(${(x - W()).toFixed(1)}px, ${(-bob).toFixed(1)}px, 0)`
      el.style.setProperty('--face', face)
      p.legL.setAttribute('transform', `rotate(${legA.toFixed(1)})`)
      p.legR.setAttribute('transform', `rotate(${(-legA).toFixed(1)})`)
      p.armF.setAttribute('transform', `rotate(${present.toFixed(1)})`)
      p.armB.setAttribute('transform', `rotate(${(-armA).toFixed(1)})`)
      p.head.setAttribute('transform', `rotate(${(nod + (moving ? face * 3 : 0)).toFixed(1)})`)

      // keep the bubble on screen while he walks under it
      const b = text.current.parentElement
      if (!bw) bw = b.offsetWidth // its width is fixed in CSS; measured again after a resize
      const left = clamp(x - bw / 2, 8, innerWidth - bw - 8) - (x - W())
      b.style.left = `${left.toFixed(1)}px`
      b.style.setProperty('--tail', `${(W() - left).toFixed(1)}px`)

      raf = requestAnimationFrame(frame)
    })

    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointerover', onOver)
      removeEventListener('resize', onResize)
      if (presented) delete presented.dataset.presented
    }
  }, [])

  const ref = (k) => (n) => {
    parts.current[k] = n
  }
  return (
    <div className="puppet" ref={root} style={{ transform: 'translate3d(-200px, 0, 0)' }}>
      <div className="puppet__bubble" aria-hidden="true">
        <p ref={text} />
      </div>
      <p className="sr-only" aria-live="polite" ref={live} />
      <button type="button" className="puppet__body" aria-label={label} title={label} onClick={() => pokeRef.current()}>
        <span className="puppet__flip" ref={ref('flip')}>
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
              <g ref={ref('legR')}>
                <rect x="-6" y="-4" width="12" height="62" rx="3" style={{ fill: 'var(--denim-2)' }} />
                <path d="M-6 56h12q8 0 8 8h-20Z" style={{ fill: 'var(--page-2)' }} />
              </g>
            </g>
            <g transform="translate(30 82)">
              <g ref={ref('armB')}>
                <rect x="-4.5" y="-2" width="9" height="42" rx="4.5" style={{ fill: 'var(--skin)' }} filter="url(#pc-lit)" />
                <path d="M-7-6q7-3 14 0l1 16q-8 2-16 0Z" style={{ fill: 'var(--tee)' }} filter="url(#pc-lit)" />
                <path d="M-7.6 9.6q7.6 2 15.2 0" stroke="var(--tee-2)" strokeWidth="1.6" fill="none" />
              </g>
            </g>
            <g transform="translate(43 126)">
              <g ref={ref('legL')}>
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
              <g ref={ref('head')}>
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
                  <g className="puppet__mouth" ref={ref('mouth')}>
                    <path className="puppet__mouth-shut" d="M49 59.5h8" stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" />
                    <ellipse className="puppet__mouth-open" cx="53" cy="60.5" rx="3.6" ry="3" style={{ fill: 'var(--ink-2)' }} />
                  </g>
                  <path style={{ fill: 'var(--hair)' }} d="M49 63.5h8l-1.5 6h-5Z" />
                </g>
              </g>
            </g>
            {/* front arm: it presents the piece he talks about */}
            <g transform="translate(70 82)">
              <g ref={ref('armF')}>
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
