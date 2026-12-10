// The camera is driven ONLY by scroll + the selected column. Users can't orbit / pan / zoom it.
//   scroll 0 -> top view (hero)   scroll 1 -> angled arena view   column selected -> over the court, facing that column
// The canvas renders on demand: this rig asks for frames only while the camera is still moving.
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Euler, MathUtils, PerspectiveCamera, Quaternion, Vector3 } from 'three'
import { scroll, useArena } from '../store.js'

const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const tmp = new PerspectiveCamera()
const Y = new Vector3(0, 1, 0)
const mk = () => ({ pos: new Vector3(), q: new Quaternion() })
const A = mk(), B = mk(), T = mk()
const v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3(), right = new Vector3(), upv = new Vector3(), shift = new Vector3()

function aim(out, pos, target, up) {
  tmp.position.copy(pos); tmp.up.copy(up); tmp.lookAt(target)
  out.pos.copy(pos); out.q.copy(tmp.quaternion)
}
const tanHalf = (fov) => Math.tan(MathUtils.degToRad(fov / 2))

function topPose(out, fov, a, t) {                       // straight down, auto-fit, tiny idle drift
  const portrait = a < 1
  const visH = portrait ? MathUtils.clamp(55 / a, 100, 120) : Math.max(104 / a, 54)
  const d = visH / (2 * tanHalf(fov))
  const x = Math.sin(t * 0.15) * 0.9 + (portrait ? -0.17 * visH : 0), z = Math.cos(t * 0.11) * 0.6
  aim(out, v1.set(x, d, z), v2.set(x, 0, z), v3.set(portrait ? 1 : 0, 0, portrait ? 0 : -1))
}

function angledPose(out, fov, a, wide) {                 // end-of-court view over the arena (like the reference screenshot)
  const d = 88 + (1.5 - MathUtils.clamp(a, 0.45, 1.5)) * 12 + (a < 0.8 ? 14 : 0)   // tall screens sit further back
  const yaw = MathUtils.clamp((a - 0.8) / 0.5, 0, 1)                                 // tall screens: look straight down the court
  const target = v2.set(2, 1.5, 0)
  const pos = v1.set(-0.83, MathUtils.lerp(0.8, 0.415, yaw), MathUtils.lerp(0.12, 0.373, yaw)).normalize().multiplyScalar(d).add(target)
  aim(out, pos, target, Y)
  right.set(1, 0, 0).applyQuaternion(out.q); upv.set(0, 1, 0).applyQuaternion(out.q)
  const visH = 2 * d * tanHalf(fov)
  if (wide) shift.copy(right).multiplyScalar(-0.2 * visH * a)   // desktop: arena on the right, cards on the left
  else shift.copy(upv).multiplyScalar(-0.3 * visH)              // phones/tablets: arena on top, cards below
  out.pos.add(shift)
}

function sectionPose(out, s, fov, a, picked) {           // camera hovers over the open court, high enough to see over hoops and front rows
  const { min, max } = s.bbox, t = tanHalf(fov)
  const target = v2.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2)
  let dx = s.facing[0], dz = s.facing[1]
  if (s.kind === 'corner') { const l = Math.hypot(target.x, target.z) || 1; dx = -target.x / l; dz = -target.z / l }   // corners: look diagonally from the court centre
  const d = Math.min(Math.max((s.width * 0.62) / (t * a), (s.height * 0.8) / t, s.kind === 'corner' ? 28 : 20), 44)
  const pos = v1.set(target.x + dx * d, 0, target.z + dz * d)
  if (s.kind === 'end') { pos.x += -s.facing[1] * 7; pos.z += s.facing[0] * 7 }     // end blocks: step aside from the hoop
  pos.x = MathUtils.clamp(pos.x, -30, 30); pos.z = MathUtils.clamp(pos.z, -13, 13)    // never inside another seat block
  pos.y = MathUtils.clamp(target.y + (s.kind === 'corner' ? 6 : 4), 8, 15)           // top/middle height, not floor level
  if (a < 1) target.y -= picked ? 5 : 2.5                                             // phones: lift the block away from the bottom bar / seat card
  aim(out, pos, target, Y)
}

const EYE = 1.75                                                      // eye height above the seat's underside (about 0.9 m seated)
const E = new Euler(0, 0, 0, 'YXZ')
function seatPose(out, s, look) {                                     // sit in the seat, face the court, add the user's head turn
  out.pos.set(s.x + Math.sin(s.ry) * 0.15, s.y + EYE, s.z + Math.cos(s.ry) * 0.15)
  E.set(look.pitch, s.ry + Math.PI + look.yaw, 0)                     // the camera looks down -Z, the seat faces +Z, so turn by 180°
  out.q.setFromEuler(E)
}

export default function CameraRig() {
  const inited = useRef(false)
  const invalidate = useThree((s) => s.invalidate)
  const frameloop = useThree((s) => s.frameloop)

  useEffect(() => {                       // wake the (on-demand) renderer whenever the target can change
    const wake = () => invalidate()
    window.addEventListener('scroll', wake, { passive: true }); window.addEventListener('resize', wake)
    const off = useArena.subscribe(wake)
    return () => { window.removeEventListener('scroll', wake); window.removeEventListener('resize', wake); off() }
  }, [invalidate])
  useEffect(() => { invalidate() }, [frameloop, invalidate])

  useFrame(({ camera, size, clock, invalidate: again }, delta) => {
    const dt = Math.min(delta, 0.1)       // after an idle pause delta is huge; never let it snap the camera
    const a = size.width / size.height, st = useArena.getState()
    const sec = st.section && st.data?.sections.find((s) => s.id === st.section)
    const pv = sec && st.preview && st.seat !== null ? st.data.seats[st.seat] : null     // preview: the camera sits in the picked seat
    const fovT = pv ? (a < 0.8 ? 80 : 72) : sec && a < 0.8 ? 70 : 42                                  // phones: wider lens so a whole column fits
    if (Math.abs(camera.fov - fovT) > 0.05) { camera.fov = MathUtils.damp(camera.fov, fovT, 4, dt); camera.updateProjectionMatrix() }
    if (pv) { seatPose(T, pv, st.look) }
    else if (sec) { sectionPose(T, sec, fovT, a, st.seat !== null) }
    else {
      const e = MathUtils.smoothstep(scroll.p, 0, 1)
      topPose(A, camera.fov, a, reduceMotion ? 0 : clock.elapsedTime); angledPose(B, camera.fov, a, size.width >= 1024)
      T.pos.lerpVectors(A.pos, B.pos, e); T.q.slerpQuaternions(A.q, B.q, e)
    }
    if (!inited.current) { camera.position.copy(T.pos); camera.quaternion.copy(T.q); inited.current = true; again(); return }
    const k = 1 - Math.exp(-dt * (pv ? 4.5 : sec ? 2.4 : 6))
    camera.position.lerp(T.pos, k); camera.quaternion.slerp(T.q, k)

    const moving = camera.position.distanceToSquared(T.pos) > 1e-4 || camera.quaternion.angleTo(T.q) > 2e-4 || Math.abs(camera.fov - fovT) > 0.05
    const drifting = !sec && !reduceMotion && scroll.p < 0.02      // hero idle drift keeps the camera alive
    if (moving || drifting) again()
  })
  return null
}