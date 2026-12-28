import { useCallback, useEffect, useRef, useState } from 'react'
import './Kagit.css'
import { goTo, jumpTo, useSectionRoutes } from '../router'
import { month, useLang } from '../lang'
import { Icon, TechIcon } from '../icons'
import { IconLink } from '../shared'
import { roomSrc, ui, useCopy, useKonami } from '../kit'
import { paper } from './sound'
import Puppet from './Puppet'

// Version 6, Kağıt: the portfolio as a pop-up book (papercraft skill). Every piece is a printed card
// with a thin dark cut edge, a pale lit edge and two warm shadows; pieces rise on hinges with the paper
// spring when they come into view. The hero is a pop-up diorama of a desk in Ankara with a paper figure
// in Servet's avatar colours; a pull tab turns the scene to evening; the contact section is an envelope.
// All motion is CSS transitions keyed off attributes, so fast scrolling cannot queue anything.
// Play: navigation turns the page over (View Transitions), cards bend toward the pointer, drag the
// pieces on the desk (mouse or touch), click the laptop or the figure, break the envelope's wax seal,
// soft paper sounds on every fold, leaves and a paper plane by day, fireflies by evening; the Konami
// code folds the book shut and a paper plane flies out with a note.

const f = (c) => ({ fill: `var(--${c})` })

// Rise on hinges as pieces scroll into view. The observed <li> never moves; only its inner hinge folds,
// so the observer measures the real box (a folded box is a thin sliver and triggered late).
// The rise is one Web Animation with fill 'backwards': when it ends nothing is left on the element,
// so no interrupted transition can leave a card half folded. Without script, or with reduced motion,
// everything stands.
function useRise(rootRef) {
  useEffect(() => {
    const el = rootRef.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.dataset.js = ''
    const easing = getComputedStyle(el).getPropertyValue('--paper-up').trim() || 'ease-out'
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0
        for (const e of entries) {
          if (!e.isIntersecting && e.boundingClientRect.top >= 0) continue
          io.unobserve(e.target)
          e.target.dataset.up = ''
          // anything already scrolled past (a fast fling) just stands
          if (!e.isIntersecting) continue
          const frames = [{ transform: 'perspective(1200px) rotateX(-72deg)' }, { transform: 'perspective(1200px) rotateX(0deg)' }]
          const opts = { duration: 1000, delay: n++ * 90, fill: 'backwards' }
          try {
            e.target.firstElementChild.animate(frames, { ...opts, easing })
          } catch {
            e.target.firstElementChild.animate(frames, { ...opts, easing: 'ease-out' })
          }
        }
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0 },
    )
    el.querySelectorAll('.rise').forEach((r) => io.observe(r))
    // a jump (page turn, anchor) can carry a card from below the window to above it without it ever
    // intersecting, so the observer never fires for it: stand those up as soon as they are above
    const sweep = () => {
      for (const r of el.querySelectorAll('.rise:not([data-up])')) {
        if (r.getBoundingClientRect().bottom >= 0) continue
        r.dataset.up = ''
        io.unobserve(r)
      }
    }
    addEventListener('scroll', sweep, { passive: true })
    return () => {
      io.disconnect()
      removeEventListener('scroll', sweep)
    }
  }, [rootRef])
}

function Rise({ i, children }) {
  return (
    <li className="rise" style={{ '--i': i }}>
      <div className="rise__hinge">{children}</div>
    </li>
  )
}

// Drop a piece back onto the page: one hinge rise with the paper spring (Web Animations, so it restarts cleanly).
function plop(hinge, from = -38) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const frames = [{ transform: `perspective(900px) rotateX(${from}deg)` }, { transform: 'none' }]
  const easing = getComputedStyle(hinge).getPropertyValue('--paper-up').trim() || 'ease-out'
  try {
    hinge.animate(frames, { duration: 800, easing })
  } catch {
    hinge.animate(frames, { duration: 800, easing: 'ease-out' })
  }
}

function hop(hinge) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  hinge.animate([{ transform: 'none' }, { transform: 'translateY(-14%)', offset: 0.4 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)' })
}

// Navigation turns a page of the spiral notebook: the View Transitions API snapshots the page as it is,
// jumps to the section, and the page turns on the coil at the left edge. Going on, the old page lifts
// away over the new one; going back, the earlier page comes back over from the left. Browsers without
// it, and reduced motion, scroll as usual.
function turnTo(e, slug) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return goTo(e, slug)
  e.preventDefault()
  const goal = slug ? document.getElementById(`s-${slug}`) : null
  const ahead = (goal ? goal.getBoundingClientRect().top : -scrollY) > 0
  paper.turn()
  const html = document.documentElement
  html.dataset.turn = ahead ? 'on' : 'back'
  document.startViewTransition(() => jumpTo(slug)).finished.finally(() => delete html.dataset.turn)
}

// The notebook's coil down the left edge: wire loops through punched holes. It is its own view
// transition layer, so it stays put while the pages turn on it.
function Coil() {
  return (
    <div className="coil" aria-hidden="true">
      {Array.from({ length: 64 }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  )
}

// Shared SVG filter: a pale strip inside the edges that face the light (upper left), none elsewhere.
function PaperDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="defs">
      <defs>
        <filter id="pc-lit" x="-5%" y="-5%" width="110%" height="110%">
          <feMorphology in="SourceAlpha" operator="erode" radius="1.2" result="in" />
          <feOffset in="in" dx="2" dy="2.5" result="away" />
          <feComposite in="in" in2="away" operator="out" result="strip" />
          <feFlood style={{ floodColor: 'var(--core)', floodOpacity: 0.6 }} />
          <feComposite in2="strip" operator="in" result="lit" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="lit" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  )
}

/* ---------- the pop-up pieces, each drawn with its base on the bottom edge ---------- */

function HillsFar() {
  return (
    <svg viewBox="0 0 1000 260" preserveAspectRatio="none">
      <g filter="url(#pc-lit)">
        <path className="c" style={f('sage-2')} d="M0 260V120Q90 60 190 96T390 70Q500 20 610 84T820 66Q930 40 1000 92V260Z" />
        <path className="c" style={f('sage')} d="M0 260V170Q120 118 250 150T520 136Q650 100 780 146T1000 140V260Z" />
      </g>
      <g style={f('sage-2')} opacity=".7">
        <path d="M120 200q20-14 40 0M330 188q22-16 44 0M600 196q20-14 40 0M840 186q22-16 44 0" fill="none" stroke="var(--line)" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  )
}

function City() {
  const blocks = [
    [20, 150, 70, 'brick'],
    [96, 110, 54, 'ochre'],
    [230, 130, 80, 'page-2'],
    [316, 90, 60, 'brick'],
    [382, 160, 66, 'ochre'],
    [454, 120, 58, 'rose'],
    [518, 96, 64, 'page-2'],
  ]
  return (
    <svg viewBox="0 0 600 300">
      {/* Atakule: shaft, bulb and mast */}
      <g filter="url(#pc-lit)">
        <path className="c" style={f('page-2')} d="M168 300V96h24v204Z" />
        <path className="c" style={f('teal')} d="M146 96q0-26 34-30q34 4 34 30q0 16-34 18q-34-2-34-18Z" />
        <path className="c" style={f('page-2')} d="M150 74h60v10h-60Z" />
        <path className="c" style={f('ink-2')} d="M177 66V18h6v48Z" />
      </g>
      <path d="M150 98h60" stroke="var(--win)" strokeWidth="6" />
      {blocks.map(([x, h, w, c]) => (
        <g key={x}>
          <path className="c" style={f(c)} filter="url(#pc-lit)" d={`M${x} 300V${300 - h}h${w}V300Z`} />
          {Array.from({ length: Math.floor((h - 26) / 30) }, (_, r) =>
            Array.from({ length: Math.floor((w - 12) / 22) }, (_, k) => (
              <rect key={`${r}-${k}`} className="win" x={x + 10 + k * 22} y={300 - h + 16 + r * 30} width="12" height="14" rx="1.5" />
            )),
          )}
        </g>
      ))}
    </svg>
  )
}

function HillsNear() {
  return (
    <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
      <g filter="url(#pc-lit)">
        <path className="c" style={f('wheat-2')} d="M0 200V96Q140 40 300 82T600 70Q760 36 1000 96V200Z" />
        <path className="c" style={f('wheat')} d="M0 200V140Q180 96 380 128T760 118Q880 108 1000 132V200Z" />
      </g>
      <path d="M90 170l8-18 8 18M260 160l8-18 8 18M520 166l8-18 8 18M700 158l8-18 8 18M900 168l8-18 8 18" fill="none" stroke="var(--line)" strokeWidth="3" strokeLinejoin="round" opacity=".55" />
    </svg>
  )
}

function Desk() {
  return (
    <svg viewBox="0 0 460 170">
      <g filter="url(#pc-lit)">
        <path className="c" style={f('wood-2')} d="M40 170V40h22v130ZM398 170V40h22v130Z" />
        <path className="c" style={f('wood')} d="M10 14h440v34H10Z" />
        <path className="c" style={f('wood-2')} d="M300 48h112v74H300Z" />
      </g>
      <path d="M24 31h412" stroke="var(--wood-2)" strokeWidth="4" strokeLinecap="round" />
      <path d="M318 84h76" stroke="var(--line)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="356" cy="72" r="5" style={f('core')} />
    </svg>
  )
}

function Laptop({ screen = 0 }) {
  const code = [
    [18, 38, 'ochre'],
    [18, 62, 'core'],
    [30, 46, 'core'],
    [30, 30, 'rose'],
    [18, 54, 'core'],
    [30, 40, 'sage'],
  ]
  return (
    <svg viewBox="0 0 160 108">
      <g filter="url(#pc-lit)">
        <path className="c" style={f('ink-2')} d="M14 4h132v86H14Z" />
        <path className="c" style={f('slate')} d="M4 92h152l-10 14H14Z" />
      </g>
      <path style={f('screen')} d="M22 12h116v70H22Z" />
      {screen === 0 &&
        code.map(([x, w, c], i) => <rect key={i} x={x + 10} y={20 + i * 10} width={w} height="5" rx="2.5" style={f(c)} />)}
      {screen === 1 && (
        <g>
          <circle cx="80" cy="47" r="22" style={f('ochre')} />
          <circle cx="72" cy="42" r="3" style={f('ink')} />
          <circle cx="88" cy="42" r="3" style={f('ink')} />
          <path d="M70 52q10 9 20 0" stroke="var(--ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      )}
      {screen === 2 && (
        <g>
          <path d="M32 28l8 6-8 6" stroke="var(--sage)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect className="cursor" x="46" y="37" width="10" height="4" style={f('sage')} />
        </g>
      )}
      <path d="M68 99h24" stroke="var(--line)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function Lamp() {
  return (
    <svg viewBox="0 0 90 160">
      <circle className="lamp__glow" cx="58" cy="66" r="44" />
      <g filter="url(#pc-lit)">
        <path className="c" style={f('ink-2')} d="M14 152q0-14 26-14t26 14Z" />
        <path className="c" style={f('ochre-2')} d="M36 140 22 70l6-2 14 72Z" />
        <path className="c" style={f('ochre-2')} d="M22 70 52 36l5 4-30 34Z" />
        <path className="c" style={f('ochre')} d="M44 24h30l12 34H32Z" />
      </g>
      <path d="M36 54h46" stroke="var(--core)" strokeWidth="4" strokeLinecap="round" opacity=".7" />
    </svg>
  )
}

function Books() {
  return (
    <svg viewBox="0 0 110 70">
      <g filter="url(#pc-lit)">
        <path className="c" style={f('teal')} d="M8 48h92v20H8Z" />
        <path className="c" style={f('brick')} d="M14 28h84v20H14Z" />
        <path className="c" style={f('ochre')} d="M4 8h88v20H4Z" />
      </g>
      <path d="M16 58h70M22 38h62M12 18h66" stroke="var(--core)" strokeWidth="3" strokeLinecap="round" opacity=".75" />
    </svg>
  )
}

function Plant() {
  return (
    <svg viewBox="0 0 80 120">
      <g filter="url(#pc-lit)">
        <path className="c" style={f('sage-2')} d="M40 70Q14 52 10 20q24 6 32 44Z" />
        <path className="c" style={f('sage')} d="M40 72Q66 50 70 14q-26 8-32 52Z" />
        <path className="c" style={f('sage-2')} d="M40 74Q38 40 46 4q14 28-2 70Z" />
        <path className="c" style={f('brick')} d="M18 72h44l-6 46H24Z" />
      </g>
      <path d="M20 84h40" stroke="var(--ochre)" strokeWidth="6" />
    </svg>
  )
}

// Servet in paper, in his SameDesk avatar's colours: brown side part, goatee and moustache,
// charcoal t-shirt, denim, white sneakers. The head is its own piece on a neck hinge.
function Figure() {
  return (
    <svg viewBox="0 0 170 340">
      <g filter="url(#pc-lit)">
        <path className="c" style={f('denim')} d="M56 206h28l-2 116H58ZM86 206h28l-2 116H88Z" />
        <path className="c" style={f('core')} d="M50 322h36v16H46q0-12 4-16ZM88 322h36q4 4 4 16H88Z" />
        <path className="c" style={f('skin')} d="M30 128l14-6 6 78-14 4ZM140 128l-14-6-6 78 14 4Z" />
        <path className="c" style={f('tee')} d="M44 112q41-14 82 0l22 34-20 10-4-14 2 72H44l2-72-4 14-20-10Z" />
        <path className="c" style={f('skin')} d="M74 96h22v18H74Z" />
      </g>
      <path d="M70 206v-6M100 206v-6" stroke="var(--denim-2)" strokeWidth="3" />
      <path d="M72 300h10M102 300h10" stroke="var(--denim-2)" strokeWidth="3" strokeLinecap="round" />
      <path d="M58 136h18v14H58Z" style={f('tee-2')} />
      <path d="M50 330h36M88 330h38" stroke="var(--rose)" strokeWidth="3" />
      <g className="figure__head">
        <g filter="url(#pc-lit)">
          <path className="c" style={f('skin')} d="M52 46q0-26 33-26t33 26v28q0 30-33 30T52 74Z" />
          <path className="c" style={f('hair')} d="M50 50q-6-30 14-40q10-12 30-8q26 6 26 40l-8-4q-4-10-16-12q-14-2-26 4q-12 6-20 20Z" />
        </g>
        <path d="M68 20q10-10 24-12" stroke="var(--hair-2)" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M65 54h12M93 54h12" stroke="var(--hair)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="72" cy="66" r="3.6" style={f('ink')} />
        <circle cx="98" cy="66" r="3.6" style={f('ink')} />
        <g className="glasses">
          <circle cx="72" cy="66" r="9" />
          <circle cx="98" cy="66" r="9" />
          <path d="M81 65.5q4-3 8 0M63 65 53 62M107 65l10-3" />
        </g>
        <circle cx="66" cy="78" r="5" style={f('rose')} opacity=".55" />
        <circle cx="104" cy="78" r="5" style={f('rose')} opacity=".55" />
        <path d="M72 84q13-6 26 0" stroke="var(--hair)" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path className="c" style={f('hair')} d="M78 92h14l-2 10h-10Z" />
      </g>
    </svg>
  )
}

function Tufts() {
  return (
    <svg viewBox="0 0 1000 90" preserveAspectRatio="none">
      <path className="c" style={f('wheat-2')} d="M0 90V54q40-30 70 0 30-40 70 0 34-26 64 4 40-36 80-4 30-24 60 2 40-34 84 0 34-28 66 0 36-32 80-2 34-26 70 0 40-36 84 0 30-26 64 2 40-30 80-2 34-28 70 0 30-22 58 6V90Z" />
    </svg>
  )
}

const DRAGGABLE = new Set(['books', 'laptop', 'lamp', 'plant', 'figure'])
const clampN = (v, a, b) => Math.max(a, Math.min(b, v))

function Leaf() {
  return (
    <svg viewBox="0 0 40 24">
      <path className="c" d="M2 12Q14 0 38 12 14 24 2 12Z" />
      <path d="M6 12h28" stroke="var(--cut)" strokeWidth="1.5" opacity=".5" />
    </svg>
  )
}

function Plane() {
  return (
    <svg viewBox="0 0 60 30">
      <path className="c" style={f('core')} d="M2 16 58 2 22 22Z" />
      <path className="c" style={f('page-2')} d="M22 22 58 2 28 28Z" />
    </svg>
  )
}

const leaves = [
  ['ochre', 22, 17, 0],
  ['brick', 34, 23, -9],
  ['sage', 14, 20, -15],
]
const flies = [
  [18, 52],
  [34, 44],
  [52, 58],
  [66, 40],
  [82, 50],
  [44, 30],
]

const layers = [
  ['hills-far', HillsFar, 0.25],
  ['city', City, 0.4],
  ['hills-near', HillsNear, 0.6],
  ['desk', Desk, 1],
  ['books', Books, 1],
  ['laptop', Laptop, 1],
  ['lamp', Lamp, 1],
  ['plant', Plant, 1],
  ['figure', Figure, 1.1],
  ['tufts', Tufts, 1.8],
]

function PopUp({ u, evening, setEvening, foldRef }) {
  const stage = useRef(null)
  const drag = useRef(null)
  const [moved, setMoved] = useState(false)
  const [screen, setScreen] = useState(0)

  useEffect(() => {
    const el = stage.current
    const rest = () => (el.dataset.settled = '')
    let timers = []
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.dataset.settled = ''
      foldRef.current = null
      return
    }
    // lift the pieces one frame after the folded state has painted
    const id = requestAnimationFrame(() => requestAnimationFrame(() => (el.dataset.up = '')))
    timers.push(setTimeout(rest, 1900))
    // the Konami code: close the book, then open it again
    foldRef.current = () => {
      timers.forEach(clearTimeout)
      delete el.dataset.settled
      delete el.dataset.up
      paper.flap(0.8, false, 'book')
      timers = [
        setTimeout(() => {
          el.dataset.up = ''
          paper.flap(0.8, true, 'book')
        }, 1000),
        setTimeout(rest, 2900),
      ]
    }
    const onMove = (e) => {
      if (drag.current) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--px', clampN((e.clientX - r.left - r.width / 2) / (r.width / 2), -1, 1).toFixed(3))
      el.style.setProperty('--py', clampN((e.clientY - r.top - r.height / 2) / (r.height / 2), -1, 1).toFixed(3))
    }
    addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(id)
      timers.forEach(clearTimeout)
      removeEventListener('pointermove', onMove)
    }
  }, [foldRef])

  // Dragging: pointer events with capture, so mouse, pen and touch behave the same.
  const down = (e) => {
    const layer = e.target.closest('[data-drag]')
    if (!layer || e.button > 0) return
    e.preventDefault()
    layer.setPointerCapture(e.pointerId)
    const s = stage.current.getBoundingClientRect()
    const r = layer.getBoundingClientRect()
    const d = {
      layer,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      dx: Number(layer.dataset.dx || 0),
      dy: Number(layer.dataset.dy || 0),
      box: [s.left - r.left, s.right - r.right, s.top - r.top, s.bottom - r.bottom],
      moved: false,
    }
    drag.current = d
    layer.dataset.dragging = ''
  }
  const move = (e) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    const mx = clampN(e.clientX - d.x, d.box[0], d.box[1])
    const my = clampN(e.clientY - d.y, d.box[2], d.box[3])
    if (!d.moved && Math.hypot(mx, my) > 5) {
      d.moved = true
      paper.flap(0.2, false, `lift-${d.layer.dataset.drag}`)
    }
    d.layer.dataset.dx = d.dx + mx
    d.layer.dataset.dy = d.dy + my
    d.layer.style.setProperty('--dx', `${d.dx + mx}px`)
    d.layer.style.setProperty('--dy', `${d.dy + my}px`)
  }
  const up = (e) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    drag.current = null
    delete d.layer.dataset.dragging
    const hinge = d.layer.firstElementChild
    const name = d.layer.dataset.drag
    if (d.moved) {
      setMoved(true)
      plop(hinge)
      paper.flap(0.35, true, `drop-${name}`)
    } else if (name === 'laptop') {
      setScreen((n) => (n + 1) % 3)
      paper.flap(0.15, true, 'laptop')
    } else {
      hop(hinge)
      paper.flap(0.2, true, `hop-${name}`)
    }
  }
  const reset = () => {
    stage.current.querySelectorAll('[data-drag]').forEach((l) => {
      if (!l.dataset.dx) return
      delete l.dataset.dx
      delete l.dataset.dy
      l.style.removeProperty('--dx')
      l.style.removeProperty('--dy')
      plop(l.firstElementChild)
    })
    setMoved(false)
    paper.flap(0.5, true, 'reset')
  }

  return (
    <div className="popup">
      <div
        ref={stage}
        data-talk="desk"
        className="stage"
        data-evening={evening || undefined}
        role="img"
        aria-label={u.popup}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div className="sky" />
        <div className="sun" />
        <div className="moon" />
        {layers.map(([name, Piece, d], i) => (
          <div key={name} className={`layer layer--${name}`} style={{ '--d': d, '--i': i }} data-drag={DRAGGABLE.has(name) ? name : undefined}>
            <div className="hinge">
              <Piece screen={screen} />
            </div>
          </div>
        ))}
        {leaves.map(([c, top, t, delay], i) => (
          <div key={i} className="drift drift--leaf" style={{ '--top': `${top}%`, '--t': `${t}s`, '--delay': `${delay}s` }}>
            <div className="drift__piece leaf" style={f(c)}>
              <Leaf />
            </div>
          </div>
        ))}
        <div className="drift drift--plane" style={{ '--top': '12%', '--t': '26s', '--delay': '-4s' }}>
          <div className="drift__piece plane">
            <Plane />
          </div>
        </div>
        {flies.map(([x, y], i) => (
          <span key={i} className="firefly" style={{ '--fx': `${x}%`, '--fy': `${y}%`, '--k': i }} />
        ))}
      </div>
      <p className="popup__hint dim small">{u.dragHint}</p>
      <div className="popup__tools">
        {moved && (
          <button type="button" className="pbtn pbtn--icon pbtn--small" onClick={reset} aria-label={u.resetPieces} title={u.resetPieces}>
            <Icon name="reset" size={18} />
          </button>
        )}
        <button
          type="button"
          className="pulltab"
          aria-pressed={evening}
          onClick={() => {
            paper.flap(0.4, !evening, 'tab')
            setEvening(!evening)
          }}
        >
          <Icon name={evening ? 'moon' : 'sun'} size={18} />
          <span>{u.pullTab}</span>
        </button>
      </div>
    </div>
  )
}

/* ---------- page ---------- */

function SoundToggle({ u }) {
  const [on, setOn] = useState(paper.on)
  return (
    <button
      type="button"
      className="pbtn pbtn--icon"
      aria-pressed={on}
      aria-label={on ? u.soundOff : u.soundOn}
      title={on ? u.soundOff : u.soundOn}
      onClick={() => {
        paper.set(!on)
        setOn(!on)
        if (!on) paper.flap(0.3, true, 'sound')
      }}
    >
      <Icon name={on ? 'sound' : 'mute'} />
    </button>
  )
}

function Bar({ t, u, lang, setLang, active }) {
  const link = (slug, label) => (
    <a className="tab" href={`/${slug}`} onClick={(e) => turnTo(e, slug)} aria-current={active === slug ? 'true' : undefined}>
      {label}
    </a>
  )
  return (
    <header className="bar">
      <div className="container bar__in">
        <a className="bar__mark" href="/" onClick={(e) => turnTo(e, '')}>
          {t.profile.name}
        </a>
        <nav className="bar__nav" aria-label={lang === 'tr' ? 'Bölümler' : 'Sections'}>
          {link('projects', t.nav.projects)}
          {link('experience', t.nav.experience)}
          {link('skills', t.nav.skills)}
          {link('github', t.nav.github)}
          {link('contact', t.nav.contact)}
        </nav>
        <SoundToggle u={u} />
        <button
          type="button"
          className="pbtn pbtn--icon"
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

function Hero({ t, u, foldRef }) {
  const [evening, setEvening] = useState(false)
  const [before, after] = t.hero.line.split(t.hero.mark)
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__text" data-talk="hero">
          <h1 id="hero-title">{t.profile.name}</h1>
          <p className="hero__lead">
            {before}
            <mark>{t.hero.mark}</mark>
            {after}
          </p>
          <div className="actions">
            <a className="pbtn pbtn--primary" href="/projects" onClick={(e) => turnTo(e, 'projects')}>
              {t.hero.primary}
              <Icon name="arrowDown" size={18} />
            </a>
            <IconLink className="pbtn pbtn--icon" href={t.profile.cv} label={t.hero.secondary} icon="download" download />
            <IconLink className="pbtn pbtn--icon" href={t.profile.github} label="GitHub" icon="github" />
            <IconLink className="pbtn pbtn--icon" href={t.profile.linkedin} label="LinkedIn" icon="linkedin" />
          </div>
        </div>
        <PopUp u={u} evening={evening} setEvening={setEvening} foldRef={foldRef} />
      </div>
    </section>
  )
}

function Projects({ t }) {
  return (
    <section id="s-projects" className="section" aria-labelledby="projects-title">
      <div className="container">
        <h2 id="projects-title">{t.projects.title}</h2>
        <ul className="projects">
          {t.projects.items.map((p, i) => (
            <Rise key={p.id} i={i}>
              <article className="card project" data-tilt data-talk={p.id}>
                {p.id === 'samedesk' ? (
                  <div className="mount">
                    <img src={roomSrc('library', false)} alt="" width="1185" height="900" loading="lazy" />
                  </div>
                ) : (
                  <ul className="slips" aria-label={p.stack}>
                    {p.stack.split(', ').map((s) => (
                      <li key={s}>
                        <TechIcon name={s} size={16} />
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="project__body">
                  <h3>{p.name}</h3>
                  <p className="dim">
                    {p.kind}, <span className="num">{p.year}</span>
                  </p>
                  <p>{p.line}</p>
                  {p.id === 'samedesk' && <p className="dim small">{p.stack}</p>}
                  <div className="actions">
                    <IconLink className="pbtn pbtn--icon" href={p.links.code} label={`${t.projects.code}: ${p.name}`} icon="github" />
                    {p.links.live && <IconLink className="pbtn pbtn--icon" href={p.links.live} label={`${t.projects.live}: ${p.name}`} icon="external" />}
                  </div>
                </div>
              </article>
            </Rise>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Experience({ t }) {
  return (
    <section id="s-experience" className="section" aria-labelledby="exp-title">
      <div className="container exp">
        <h2 id="exp-title">{t.experience.title}</h2>
        <ol className="notes">
          {t.experience.rows.map((r, i) => (
            <Rise key={r.org} i={i}>
              <details className="card note" data-talk={`exp${i}`} open onToggle={(e) => paper.flap(0.3, e.currentTarget.open, `note-${i}`)}>
                <summary>
                  <span className="note__date num">
                    <time dateTime={r.start}>{month(r.start, t)}</time>
                    {r.end && (
                      <>
                        {' – '}
                        <time dateTime={r.end}>{month(r.end, t)}</time>
                      </>
                    )}
                  </span>
                  <span className="note__org">{r.org}</span>
                  <span className="note__chev" aria-hidden="true">
                    <Icon name="arrowDown" size={18} />
                  </span>
                </summary>
                <div className="note__body">
                  <p className="dim">{r.role}</p>
                  <p>{r.line}</p>
                </div>
              </details>
            </Rise>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Skills({ t }) {
  return (
    <section id="s-skills" className="section" aria-labelledby="skills-title">
      <div className="container">
        <h2 id="skills-title">{t.skills.title}</h2>
        <div className="skills">
          <ul className="tags">
            {t.skills.groups.map((g, i) => (
              <Rise key={g.group} i={i}>
                <div className="card tag" data-tilt data-talk={`tag${i}`}>
                  <span className="tag__hole" aria-hidden="true" />
                  <h3>{g.group}</h3>
                  <ul className="techs">
                    {(i === 3 ? [g.items] : g.items.split(', ')).map((s) => (
                      <li key={s}>
                        <TechIcon name={s} size={16} />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </Rise>
            ))}
            <Rise i={t.skills.groups.length}>
              <div className="card tag tag--gpa" data-tilt data-talk="gpa">
                <span className="tag__hole" aria-hidden="true" />
                <p className="gpa num">{t.skills.gpa.value}</p>
                <p className="dim">{t.skills.gpa.label}</p>
              </div>
            </Rise>
          </ul>
          <div className="certs" data-talk="certs">
            <h3>{t.skills.certsTitle}</h3>
            <ul>
              {t.certificates.map((c, i) => (
                <li key={c.name} className="card cert" style={{ '--r': `${((i % 3) - 1) * 0.6}deg` }}>
                  <span>
                    {c.name}
                    <span className="dim small">{c.org}</span>
                  </span>
                  {c.url && <IconLink className="pbtn pbtn--icon pbtn--small" href={c.url} label={`${t.skills.verify}: ${c.name}`} icon="external" />}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

// Bir yıllık katkılar ve son açık hareketler kendi Vercel fonksiyonumuzdan (api/github.js) gelir, sekme
// oturumu boyunca saklanır. İki parçadan biri eksik olabilir; hiç cevap yoksa yalnız profil linki görünür.
function useGithub() {
  const [data, setData] = useState(() => JSON.parse(sessionStorage.getItem('gh') || 'null'))
  useEffect(() => {
    if (data) return
    fetch('/api/github')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        if (d.days && d.events.length) sessionStorage.setItem('gh', JSON.stringify(d)) // kısmi cevap bir sonraki ziyarette yeniden denenir
        setData(d)
      })
      .catch(() => setData(false))
  }, [data])
  return data
}

function ago(iso, lang) {
  const days = Math.round((new Date(iso) - Date.now()) / 864e5)
  return new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(days, 'day')
}

function Github({ t, lang }) {
  const g = t.github
  const data = useGithub()
  const pad = data?.days ? new Date(data.days[0][0]).getUTCDay() : 0 // takvim Pazar satırından başlar
  return (
    <section id="s-github" className="section" aria-labelledby="gh-title">
      <div className="container">
        <h2 id="gh-title">{g.title}</h2>
        <div className="gh card" data-talk="github">
          {data ? (
            <>
              {data.days && (
                <>
                  <p className="gh__total">{g.total(data.total)}</p>
                  {/* dar ekranda yıl yatay kayar; en yeni haftalardan başlar */}
                  <div className="gh__grid" style={{ '--pad': pad + 1 }} aria-hidden="true" ref={(el) => el && (el.scrollLeft = el.scrollWidth)}>
                    {data.days.map(([date, count, level]) => (
                      <span key={date} data-l={level} title={`${date}: ${count}`} />
                    ))}
                  </div>
                </>
              )}
              {data.events.length > 0 && (
                <>
                  <h3>{g.recent}</h3>
                  <ul className="gh__events">
                    {data.events.map((e) => (
                      <li key={e.at + e.kind}>
                        <span>{g.kinds[e.kind]}</span>
                        <a href={`https://github.com/${e.repo}`}>{e.repo.split('/')[1]}</a>
                        <time className="dim small" dateTime={e.at}>{ago(e.at, lang)}</time>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          ) : (
            data === false && <p className="dim">{g.failed}</p>
          )}
          <a className="pbtn gh__link" href={t.profile.github}>
            <Icon name="github" size={18} />
            {g.profile}
          </a>
        </div>
      </div>
    </section>
  )
}

function Contact({ t, u }) {
  const [done, copy] = useCopy()
  // Scrolling opens it: the seal breaks once the envelope is mostly in view, and it closes again when
  // scrolled back out. The seal and the button still open and close it by hand. Reduced motion: open.
  const [open, setOpen] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const box = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      ([e]) => {
        const want = e.intersectionRatio >= 0.55
        if (want === 'open' in box.current.dataset) return
        if (!want && e.intersectionRatio > 0.05) return // only close once it has nearly left the screen
        if (want) paper.crack()
        paper.flap(0.5, want, 'envelope')
        setOpen(want)
      },
      { threshold: [0, 0.05, 0.55] },
    )
    io.observe(box.current)
    return () => io.disconnect()
  }, [])
  const toggle = () => {
    if (!open) paper.crack()
    paper.flap(0.5, !open, 'envelope')
    setOpen(!open)
  }
  return (
    <footer id="s-contact" className="contact" aria-labelledby="contact-title">
      <div className="container contact__in">
        <div className="contact__text">
          <h2 id="contact-title">{t.contact.line}</h2>
          <div className="actions">
            <IconLink className="pbtn pbtn--icon" href={t.profile.github} label={u.openGithub} icon="github" />
            <IconLink className="pbtn pbtn--icon" href={t.profile.linkedin} label={u.openLinkedin} icon="linkedin" />
            <IconLink className="pbtn pbtn--icon" href={t.profile.cv} label={t.contact.cv} icon="download" download />
          </div>
          <p className="dim">
            {t.profile.name}, {t.contact.place}
          </p>
        </div>
        <div className="envelope" ref={box} data-open={open || undefined} data-talk="contact">
          <div className="envelope__back" />
          <div className="letter card" aria-label={u.letterTo} role="group">
            <a className="letter__mail" href={`mailto:${t.profile.email}`}>
              {t.profile.email}
            </a>
            <div className="letter__row">
              <button type="button" className="pbtn pbtn--icon pbtn--small" onClick={() => copy(t.profile.email)} aria-label={u.copy} title={u.copy}>
                <Icon name={done ? 'check' : 'copy'} />
              </button>
              <span role="status" className="dim small">
                {done ? u.copied : ''}
              </span>
            </div>
            <p className="letter__sign">{t.contact.signoff}</p>
          </div>
          <div className="envelope__front" aria-hidden="true" />
          <div className="envelope__flap" aria-hidden="true" />
          <button type="button" className="seal" onClick={toggle} aria-label={u.breakSeal} title={u.breakSeal} tabIndex={open ? -1 : 0}>
            <span className="seal__half seal__half--l" aria-hidden="true" />
            <span className="seal__half seal__half--r" aria-hidden="true" />
            <span className="seal__mark" aria-hidden="true">S</span>
          </button>
          <button type="button" className="pbtn pbtn--icon envelope__toggle" aria-pressed={open} onClick={toggle}
            aria-label={open ? u.closeLetter : u.openLetter} title={open ? u.closeLetter : u.openLetter}>
            <Icon name={open ? 'close' : 'mail'} />
          </button>
        </div>
      </div>
    </footer>
  )
}

export default function Kagit() {
  const [lang, setLang, t] = useLang()
  const u = ui[lang]
  const active = useSectionRoutes()
  const root = useRef(null)
  const foldRef = useRef(null)
  const note = useRef(null)
  useRise(root)

  // Cards bend toward the pointer like a sheet held at one corner (mouse and pen only).
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cur = null
    const reset = () => {
      if (!cur) return
      cur.style.removeProperty('--rx')
      cur.style.removeProperty('--ry')
      cur = null
    }
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      const el = e.target.closest?.('[data-tilt]')
      if (el !== cur) reset()
      if (!el) return
      cur = el
      const r = el.getBoundingClientRect()
      el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2)}deg`)
      el.style.setProperty('--rx', `${((0.5 - (e.clientY - r.top) / r.height) * 5).toFixed(2)}deg`)
    }
    addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', reset)
    return () => {
      removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', reset)
    }
  }, [])

  // audio may only start after a gesture
  useEffect(() => {
    const unlock = () => paper.unlock()
    addEventListener('pointerdown', unlock)
    addEventListener('keydown', unlock)
    return () => {
      removeEventListener('pointerdown', unlock)
      removeEventListener('keydown', unlock)
    }
  }, [])

  // The Konami code: the pop-up book folds shut, a paper plane flies out of it, lands, and unfolds into a note.
  const [flight, setFlight] = useState(0)
  useKonami(
    useCallback(() => {
      foldRef.current?.()
      setTimeout(() => {
        setFlight((n) => n + 1)
        paper.flap(0.5, true, 'plane')
      }, 700)
      setTimeout(() => {
        if (!note.current?.open) note.current?.showModal()
        paper.flap(0.6, true, 'note')
      }, 2000)
    }, []),
  )

  return (
    <div className="v6" ref={root}>
      <PaperDefs />
      <Coil />
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <Bar t={t} u={u} lang={lang} setLang={setLang} active={active} />
      <main id="main">
        <Hero t={t} u={u} foldRef={foldRef} />
        <Projects t={t} />
        <Experience t={t} />
        <Skills t={t} />
        <Github t={t} lang={lang} />
      </main>
      <Contact t={t} u={u} />
      {flight > 0 && (
        <div key={flight} className="flight" aria-hidden="true">
          <Plane />
        </div>
      )}
      <Puppet lines={u.talk} pokes={u.pokes} label={u.puppetLabel} />
      <dialog ref={note} className="sheet" aria-labelledby="note-title" onClose={() => paper.flap(0.6, false, 'note')}>
        <div className="sheet__top">
          <h2 id="note-title">{u.secretTitle}</h2>
        </div>
        <div className="sheet__fold">
          <p>{u.note}</p>
          <form method="dialog">
            <button className="pbtn pbtn--primary">{u.close}</button>
          </form>
        </div>
      </dialog>
    </div>
  )
}
