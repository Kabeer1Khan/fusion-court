// All 1,272 seats as ONE InstancedMesh (data from /data/seats.json).
// Colours: black by default, brighter for the opened column, gray on hover, cyan when picked.
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useArena } from '../store.js'

const COL = { base: '#0b0b0d', hover: '#4f5b6c', section: '#8794a6', seatHover: '#d4d4d8', seatPick: '#22d3ee' }
const BLOCK = '[data-ui],a,button,nav,header'     // clicks on page UI must not pick a seat behind it
const blocked = (e) => !!e.nativeEvent?.target?.closest?.(BLOCK)

export default function Seats() {
  const data = useArena((s) => s.data), section = useArena((s) => s.section), hover = useArena((s) => s.hover)
  const seat = useArena((s) => s.seat), hoverSeat = useArena((s) => s.hoverSeat)
  const invalidate = useThree((s) => s.invalidate)
  const mesh = useRef()

  // no column open -> no seat can be hovered, so skip the (expensive) raycast completely
  const raycast = useMemo(() => function (raycaster, hits) {
    const st = useArena.getState()
    if (st.section && !st.preview) THREE.InstancedMesh.prototype.raycast.call(this, raycaster, hits)
  }, [])

  const geometry = useMemo(() => {
    const m = data?.seat ?? { width: 1.1, depth: 1.1, cushionThickness: 0.27, backHeight: 1.12, backThickness: 0.37, backOffset: 0.49 }
    const w = m.width * 0.92, ct = m.cushionThickness
    const cushion = new THREE.BoxGeometry(w, ct, m.depth * 0.92).translate(0, ct / 2, 0.02)
    const back = new THREE.BoxGeometry(w, m.backHeight, m.backThickness * 0.7)
      .rotateX(-0.12).translate(0, ct / 2 + 0.56, -m.backOffset)
    return mergeGeometries([cushion, back])      // seat faces +Z at ry = 0
  }, [data])

  useLayoutEffect(() => {
    if (!data || !mesh.current) return
    const o = new THREE.Object3D()
    data.seats.forEach((s, i) => {
      o.position.set(s.x, s.y, s.z); o.rotation.set(0, s.ry, 0); o.updateMatrix()
      mesh.current.setMatrixAt(i, o.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
    invalidate()
  }, [data, geometry, invalidate])

  useLayoutEffect(() => {
    if (!data || !mesh.current) return
    const c = new THREE.Color()
    data.seats.forEach((s, i) => {
      c.set(i === seat ? COL.seatPick : i === hoverSeat ? COL.seatHover : s.section === section ? COL.section : s.section === hover ? COL.hover : COL.base)
      mesh.current.setColorAt(i, c)
    })
    mesh.current.instanceColor.needsUpdate = true
    invalidate()
  }, [data, section, hover, seat, hoverSeat, geometry, invalidate])

  useEffect(() => {                          // pointer cursor while a seat is hovered
    document.body.style.cursor = hoverSeat !== null ? 'pointer' : ''
    return () => { document.body.style.cursor = '' }
  }, [hoverSeat])

  // a seat can only be hovered / picked once its column is open, and only inside that column
  const seatAt = (e) => {
    const st = useArena.getState()
    const s = st.section && !st.preview && st.data?.seats[e.instanceId]
    return s && s.section === st.section ? s : null
  }
  const onMove = (e) => {
    const st = useArena.getState()
    if (blocked(e) || !seatAt(e)) { if (st.hoverSeat !== null) st.setHoverSeat(null); return }
    e.stopPropagation()
    if (st.hoverSeat !== e.instanceId) st.setHoverSeat(e.instanceId)
  }
  const onClick = (e) => {
    const s = seatAt(e)
    if (blocked(e) || !s) return
    e.stopPropagation()
    const p = new THREE.Vector3(s.x, s.y, s.z).project(e.camera)       // which half of the screen is the seat in?
    useArena.getState().pickSeat(e.instanceId, p.x > 0 ? 'left' : 'right')   // card goes to the opposite side
  }

  if (!data) return null
  return (
    <instancedMesh key={data.seats.length} ref={mesh} args={[geometry, undefined, data.seats.length]} raycast={raycast}
      onPointerMove={onMove} onPointerOut={() => useArena.getState().setHoverSeat(null)} onClick={onClick}>
      <meshStandardMaterial color="#ffffff" roughness={0.75} />
    </instancedMesh>
  )
}