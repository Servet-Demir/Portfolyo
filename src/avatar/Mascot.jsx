import { useEffect, useRef, useState } from 'react'
import {
  CircleGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NeutralToneMapping,
  OrthographicCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'
import { BONE_INDEX, buildAvatarParts } from './model'
import { GLOW_FLAT, lookGeometry, shadeLook, writeLooks } from './look'
import { HATS, readAvatarCode } from './options'
import { standPose } from './poses'
import { computeBones, createBoneMatrices, writeParts } from './render'
import { servetAvatarCode } from './servet'

// Servet's SameDesk avatar as the page's mascot, drawn the way SameDesk draws it (edge shading and
// cloth patterns from look.js, neutral tone mapping, an orthographic camera) on one fixed canvas.
//
// It lives on the page's blocks. On the first screen it stands big in [data-mascot="hero"]; once the
// hero scrolls away it jumps from block to block ([data-stand]): onto the one nearest the reading line,
// landing on its top right corner. The block takes the weight: it dips on landing (a squash with a
// spring back), stays pressed while he stands there, and springs up when he jumps off. Pointing at
// another block turns him to it and he points at it with his arm; its edge lights up.
//
// Nothing is queued: each frame derives the pose from (where he is, where he is going, the time since
// the jump began). A new target mid-air simply starts a new jump from where he is, so fast scrolling
// can only make him chase, never leave a half-played animation behind.

const B = BONE_INDEX
const hatIds = HATS.map((h) => h.id)
const lerp = (a, b, k) => a + (b - a) * k
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const smooth = (x) => x * x * (3 - 2 * x)
const FACING = 0.5 // towards the camera
const TO_PAGE = -0.6 // towards the content on his left
const BODY = 1.22 // the avatar's height on screen, in world units (feet to top of the hair)

const hasWebGL = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

// Crouch (0..1): knees forward, hips down, arms a little forward. Used for take-off and landing.
function crouch(p, k) {
  if (k <= 0) return
  for (const [thigh, shin] of [[B.thighL, B.shinL], [B.thighR, B.shinR]]) {
    p.bones[thigh][0] += 0.75 * k
    p.bones[shin][0] += 1.35 * k
  }
  p.bones[B.torso][0] += 0.22 * k
  p.bones[B.armL][0] -= 0.35 * k
  p.bones[B.armR][0] -= 0.35 * k
  p.hipY -= 0.085 * k
}

// In the air (0..1): knees tucked, arms up and out for balance.
function tuck(p, k) {
  if (k <= 0) return
  for (const [thigh, shin, arm, fore, side] of [
    [B.thighL, B.shinL, B.armL, B.foreL, 1],
    [B.thighR, B.shinR, B.armR, B.foreR, -1],
  ]) {
    p.bones[thigh][0] += 0.55 * k
    p.bones[shin][0] += 0.9 * k
    p.bones[arm][0] = lerp(p.bones[arm][0], -1.5, k)
    p.bones[arm][2] = lerp(p.bones[arm][2], side * 0.75, k)
    p.bones[fore][0] = lerp(p.bones[fore][0], -0.4, k)
  }
  p.bones[B.head][0] -= 0.12 * k
}

export default function Mascot({ label, hatLabel, fallback, onHat, onStand, controlRef, children }) {
  const box = useRef(null)
  const api = useRef(null)
  const onStandRef = useRef(onStand)
  useEffect(() => {
    onStandRef.current = onStand
  }, [onStand])
  const clicks = useRef(0)
  const [ok] = useState(hasWebGL)

  useEffect(() => {
    const el = box.current
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const barH = () => document.querySelector('.bar')?.getBoundingClientRect().bottom ?? 0
    const phone = () => innerWidth < 960

    // ---- where he can stand, in page coordinates (so the page carries him while it scrolls)
    const heroSpot = (r) => ({ x: r.left + r.width / 2 + scrollX, y: r.bottom + scrollY, h: r.height })
    const standH = () => (phone() ? 140 : clamp(innerHeight * 0.33, 200, 290))
    // blocks marked data-stand="r" sit on the right half (desktop zig-zag): he stands on their inner, left corner
    const onRight = (b) => !phone() && b?.dataset.stand === 'r'
    // a block high up the window: he shrinks to fit under the bar rather than lose his head behind it
    const MIN_H = 130
    const blockSpot = (r, right) => {
      const h = clamp(r.top - barH() - 8, MIN_H, standH())
      return { x: (right ? r.left + h * 0.1 : r.right - h * (phone() ? 0.26 : 0.1)) + scrollX, y: r.top + scrollY, h }
    }
    // data-mascot marks a floor spot (the hero, beside the contact block): he stands on its bottom edge
    const spotOf = (target) => {
      const r = target.getBoundingClientRect()
      if (!target.dataset.mascot) return blockSpot(r, onRight(target))
      const s = heroSpot(r)
      // at the end of the page the floor spot may reach under the bar: keep his head and his bubble below it
      if (target.dataset.mascot === 'contact') s.h = clamp(r.bottom - barH() - 110, MIN_H, r.height)
      return s
    }
    const usable = (b) => b.dataset.stand !== 'phone' || phone()

    // The block nearest the reading line, with some stickiness so he does not hop back and forth.
    let target = null
    const choose = () => {
      const hero = document.querySelector('[data-mascot="hero"]')
      if (hero && hero.getBoundingClientRect().bottom > innerHeight * 0.45) return hero
      // the contact section: once it is well in view he comes down beside it and shows it
      const end = document.querySelector('[data-mascot="contact"]')
      const er = end?.getBoundingClientRect()
      if (er && er.height > 0 && er.top < innerHeight * 0.45 && er.bottom > barH() + er.height * 0.6) return end
      const top = barH() + standH() * 0.8
      const line = innerHeight * 0.42
      let best = null
      let bestD = Infinity
      // first pass: his head stays clear of the bar; second pass (nothing qualified): a block a little higher up
      for (const min of [top, barH() + MIN_H + 8]) {
        for (const b of document.querySelectorAll('[data-stand]')) {
          if (!usable(b)) continue
          const t = b.getBoundingClientRect().top
          if (t < min || t > innerHeight - 40) continue
          const d = Math.abs(t - line)
          if (d < bestD) [best, bestD] = [b, d]
        }
        if (best) break
      }
      if (!best) return target ?? hero
      if (target && target !== best && target.dataset.stand !== undefined && usable(target)) {
        const t = target.getBoundingClientRect().top
        if (t >= top && t <= innerHeight - 40 && Math.abs(t - line) < bestD + 90) return target
      }
      return best
    }

    // ---- three.js scene
    let renderer = null
    if (ok) {
      try {
        renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
      } catch {
        renderer = null
      }
    }

    const setVars = (x, y, h, p) => {
      // the bubble opens over the block's own lane (left on a left-lane block), unless the block asks for the right
      el.style.setProperty('--ms', !phone() && target?.dataset.stand === 'l' && target.dataset.bubble !== 'r' ? -1 : 1)
      el.style.setProperty('--mx', `${x.toFixed(1)}px`)
      el.style.setProperty('--my', `${y.toFixed(1)}px`)
      el.style.setProperty('--mh', `${h.toFixed(1)}px`)
      el.style.setProperty('--mp', p.toFixed(3))
    }

    if (!renderer) {
      // no WebGL: the still image stands where he would
      let raf = requestAnimationFrame(function tick() {
        target = choose()
        if (target) {
          const s = spotOf(target)
          setVars(s.x - scrollX, s.y - scrollY, s.h, target.dataset.mascot === 'hero' ? 0 : 1)
        }
        raf = requestAnimationFrame(tick)
      })
      return () => cancelAnimationFrame(raf)
    }

    renderer.toneMapping = NeutralToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.domElement.className = 'mascot__canvas'
    el.prepend(renderer.domElement)

    const scene = new Scene()
    scene.add(new HemisphereLight('#fff6e8', '#8a7a68', 2.2))
    const sun = new DirectionalLight('#fff1d8', 1.6)
    sun.position.set(3, 6, 4)
    scene.add(sun)
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 50)
    camera.position.copy(new Vector3(2.9, 2.0, 4.5).normalize().multiplyScalar(12))
    camera.lookAt(0, 0, 0)

    // A soft shadow under the feet: two discs, the inner one darker; it shrinks while he is in the air.
    const discGeo = new CircleGeometry(1, 48)
    const discMat = new MeshBasicMaterial({ color: '#2b1d12', transparent: true, opacity: 0.12, depthWrite: false })
    const discs = [[0.42, 0.001], [0.27, 0.002]].map(([s, y]) => {
      const d = new Mesh(discGeo, discMat)
      d.userData.s = s
      d.rotation.x = -Math.PI / 2
      d.position.y = y
      scene.add(d)
      return d
    })

    const base = readAvatarCode(servetAvatarCode) || {}
    const material = new MeshLambertMaterial()
    material.onBeforeCompile = shadeLook({ value: GLOW_FLAT })
    const bones = createBoneMatrices()
    let mesh, parts
    let hat = Math.max(0, hatIds.indexOf(base.hat ?? 'none'))
    const build = () => {
      if (mesh) {
        scene.remove(mesh)
        mesh.geometry.dispose()
        mesh.dispose()
      }
      parts = buildAvatarParts({ ...base, hat: hatIds[hat] }, { props: new Set() })
      const geometry = lookGeometry(parts.length)
      writeLooks(geometry, 0, parts)
      mesh = new InstancedMesh(geometry, material, parts.length)
      const c = new Color()
      parts.forEach((p, i) => mesh.setColorAt(i, c.set(p.color)))
      scene.add(mesh)
    }
    build()

    // ---- what the blocks feel
    const dust = (x, y) => {
      for (let i = 0; i < 6; i++) {
        const d = document.createElement('span')
        d.className = 'dust'
        d.style.left = `${x}px`
        d.style.top = `${y}px`
        d.style.setProperty('--dx', `${(i - 2.5) * 14}px`)
        d.style.setProperty('--dy', `${-10 - (i % 3) * 8}px`)
        el.appendChild(d)
        setTimeout(() => d.remove(), 650)
      }
    }
    const land = (block, x, y, weight = 1) => {
      if (!block || block.dataset.stand === undefined) return
      block.dataset.standing = ''
      block.animate(
        [{ translate: '0 0' }, { translate: `0 ${7 * weight}px`, offset: 0.22 }, { translate: `0 ${-2 * weight}px`, offset: 0.6 }, { translate: '0 0' }],
        { duration: 460, easing: 'ease-out', composite: 'add' },
      )
      dust(x, y)
    }
    const leave = (block) => block && delete block.dataset.standing

    // ---- state
    let pos = null // page coordinates of his feet and his height
    let jump = null // { from, t0, dur, arc, to }
    let landed = true
    let landAt = -1e9
    let hopAt = -1e9
    let hopH = 0
    let spinAt = -1e9
    const aim = { x: 0, y: 0 }
    const look = { x: 0, y: 0 }
    let pointed = null
    let movedAt = -1e9
    let smile = false
    let blinkAt = performance.now() + 4000
    let yawShown = FACING
    let pointShown = 0
    let litBlock = null
    let pointDir = -1
    let pointY = 0

    const onMove = (e) => {
      movedAt = performance.now()
      if (!pos) return
      const fx = pos.x - scrollX
      const fy = pos.y - scrollY
      aim.x = clamp((e.clientX - fx) / (innerWidth / 2), -1, 1)
      aim.y = clamp((e.clientY - (fy - pos.h * 0.85)) / (innerHeight / 2), -1, 1)
      const over = e.target.closest?.('[data-stand]') ?? null
      pointed = over
    }
    addEventListener('pointermove', onMove)

    const resize = () => renderer.setSize(innerWidth, innerHeight, false)
    addEventListener('resize', resize)
    resize()

    let raf = 0
    const frame = (now) => {
      // where to be
      const next = choose()
      if (next && next !== target) {
        const from = pos
        leave(target)
        target = next
        onStandRef.current?.(target.dataset.say ?? target.dataset.mascot ?? '')
        const to = spotOf(target)
        if (!from || still) {
          pos = to
          jump = null
          landed = false
        } else {
          const dist = Math.hypot(to.x - from.x, to.y - from.y)
          jump = { from, t0: now, dur: clamp(420 + dist * 0.4, 480, 950), arc: 50 + Math.min(Math.abs(to.y - from.y) * 0.25, 160) + (to.y < from.y ? 60 : 0) }
          landed = false
        }
      }
      if (!target) {
        raf = requestAnimationFrame(frame)
        return
      }
      const to = spotOf(target)
      let u = 1
      if (jump) {
        u = clamp((now - jump.t0) / jump.dur, 0, 1)
        const e = smooth(u)
        pos = {
          x: lerp(jump.from.x, to.x, e),
          y: lerp(jump.from.y, to.y, u) - jump.arc * Math.sin(Math.PI * u),
          h: lerp(jump.from.h, to.h, e),
        }
        if (u >= 1) jump = null
      } else {
        pos = to
      }
      if (!jump && !landed) {
        landed = true
        landAt = now
        land(target, pos.x - scrollX, pos.y - scrollY)
      }

      // hop in place (a click, the Konami code); lands on the same block again
      const hu = (now - hopAt) / (hopH > 0.3 ? 760 : 460)
      let lift = 0
      if (hu > 0 && hu < 1) lift = Math.sin(Math.PI * hu) * hopH * pos.h
      if (hu >= 1 && hopAt > landAt) {
        landAt = now
        land(target, pos.x - scrollX, pos.y - scrollY, 0.6)
      }

      const fx = pos.x - scrollX
      const fy = pos.y - scrollY - lift
      const p = target.dataset.mascot ? (jump ? 1 - u : 0) : jump && jump.from.h > to.h * 1.3 ? u : 1
      setVars(fx, fy, pos.h, p)

      // Orthographic frame with the feet at (fx, fy) on screen and the body pos.h pixels tall.
      const k = pos.h / BODY
      camera.left = -fx / k
      camera.right = (innerWidth - fx) / k
      camera.top = (fy - 4) / k
      camera.bottom = -(innerHeight - fy + 4) / k
      camera.updateProjectionMatrix()
      const air = (jump ? Math.sin(Math.PI * u) : 0) + (lift > 0 ? lift / pos.h : 0)
      // the shadow belongs to the block under him: it fades as he leaves it
      const onBlock = target.dataset.mascot ? 1 : 0.55
      discs.forEach((d) => d.scale.setScalar(d.userData.s * onBlock * Math.max(0.001, 1 - 1.6 * clamp(air, 0, 1))))

      // ---- pose
      const pose = standPose(now / 1000, 0)
      if (jump) {
        // take off from a crouch, tuck in the air, reach for the block with straight legs
        crouch(pose, u < 0.12 ? 1 - u / 0.12 : 0)
        tuck(pose, u < 0.12 ? u / 0.12 : u > 0.82 ? (1 - u) / 0.18 : 1)
      } else {
        const lu = (now - landAt) / 260
        if (lu >= 0 && lu < 1) crouch(pose, Math.sin(Math.PI * lu) * 0.8)
        if (hu > 0 && hu < 1) tuck(pose, Math.sin(Math.PI * hu))
      }

      // pointing at another block: turn to it and point with the arm nearest the page
      const forced = target.dataset.point ? document.querySelector(target.dataset.point) : null
      const pt = forced ?? pointed
      const wantPoint = !still && !jump && pt && pt !== target ? 1 : 0
      pointShown = lerp(pointShown, wantPoint, 0.12)
      const lit = wantPoint ? pt : null
      if (lit !== litBlock) {
        if (litBlock) delete litBlock.dataset.pointed
        if (lit) lit.dataset.pointed = ''
        litBlock = lit
      }
      // which way and how high: from the block's middle, not the pointer, so he never points at nothing
      if (pt) {
        const r = pt.getBoundingClientRect()
        pointDir = r.left + r.width / 2 < fx ? -1 : 1
        pointY = clamp((r.top + r.height / 2 - (fy - pos.h * 0.85)) / (innerHeight / 2), -1, 1)
      }
      if (pointShown > 0.01) {
        // the arm on the side he points to, so it reaches out instead of crossing his chest
        const [A, F, out] = pointDir < 0 ? [B.armR, B.foreR, -0.25] : [B.armL, B.foreL, 0.25]
        const arm = pose.bones[A]
        pose.bones[A] = [lerp(arm[0], -1.35 + pointY * 0.8, pointShown), arm[1], lerp(arm[2], out, pointShown)]
        pose.bones[F] = [lerp(pose.bones[F][0], -0.1, pointShown), 0, 0]
      }

      // looking: at the pointer while it moves, at the content after a few still seconds
      const idle = now - movedAt > 3500
      const mirror = onRight(target) ? -1 : 1 // on a right block the content lies to his right
      const want = idle ? { x: target.dataset.mascot ? 0 : -0.55 * mirror, y: 0.15 } : aim
      const kk = still ? 1 : 0.07
      look.x = lerp(look.x, want.x, kk)
      look.y = lerp(look.y, want.y, kk)
      const head = pose.bones[B.head]
      pose.bones[B.head] = [head[0] + look.y * 0.3, head[1] + look.x * 0.45 * (1 - pointShown), head[2]]

      const travel = jump ? Math.sign(to.x - jump.from.x) : 0
      const toward = pointDir < 0 ? TO_PAGE : 2 * FACING - TO_PAGE
      const yawWant = lerp(FACING + look.x * 0.3, toward, pointShown) + (travel < 0 ? -0.5 : travel > 0 ? 0.3 : 0)
      yawShown = lerp(yawShown, yawWant, still ? 1 : 0.12)
      const su = clamp((now - spinAt) / 760, 0, 1)
      const yaw = yawShown + (su < 1 ? Math.PI * 2 * smooth(su) : 0)

      if (!still && now > blinkAt + 130) blinkAt = now + 4000 + Math.random() * 3000
      const happy = smile || now - landAt < 700 || hu < 1.3
      computeBones(bones, pose, 0, 0, yaw)
      writeParts(mesh, 0, parts, bones, null, !still && now > blinkAt, happy ? 'smile' : 'neutral', jump || (hu > 0 && hu < 1) ? 'up' : 'rest', pose.sway ?? null)
      mesh.instanceMatrix.needsUpdate = true
      renderer.render(scene, camera)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    api.current = {
      nextHat: () => {
        hat = (hat + 1) % hatIds.length
        build()
        if (!still && !jump) {
          hopAt = performance.now()
          hopH = 0.16
        }
        return hatIds[hat]
      },
      party: () => {
        hat = Math.max(0, hatIds.indexOf('crown'))
        build()
        if (!still) {
          hopAt = spinAt = performance.now()
          hopH = 0.55
        }
      },
      smile: (on) => (smile = on),
    }
    if (controlRef) controlRef.current = { party: () => api.current?.party() }

    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
      removeEventListener('resize', resize)
      leave(target)
      if (litBlock) delete litBlock.dataset.pointed
      mesh?.geometry.dispose()
      mesh?.dispose()
      material.dispose()
      discGeo.dispose()
      discMat.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      api.current = null
    }
    // controlRef is a stable ref object
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok])

  return (
    <div ref={box} className="mascot">
      {!ok && <img className="mascot__still" src={fallback} alt="" />}
      <div className="mascot__speech">{children}</div>
      <button
        type="button"
        className="mascot__hit"
        aria-label={`${label}. ${hatLabel}`}
        title={hatLabel}
        onClick={() => {
          const id = api.current?.nextHat()
          clicks.current += 1
          onHat?.(clicks.current, id)
        }}
        onPointerEnter={() => api.current?.smile(true)}
        onPointerLeave={() => api.current?.smile(false)}
      />
      <p className="mascot__hint" aria-hidden="true">
        {hatLabel}
      </p>
    </div>
  )
}
