# Fusion Court - setup (Phase 0)

```bash
npm install
npm run dev        # http://localhost:5173  -> top-down arena with orbit controls (smoke test)
```
Stack: Vite + React 19 + Tailwind 4 + React Three Fiber + drei + GSAP + Zustand.
Phase 1 (hero) is done. Hero text/layout lives in `src/components/Hero.jsx`, the 3D background in `src/three/`.

## Assets (ready, already branded)
| File | What |
|---|---|
| `public/models/arena.glb` | Stadium without seats. Original colours kept (wood floor, gray stands, black lines); only the red parts are now teal and all names/logos are Fusion Court. 1.4 MB. Outer box is single-sided: walls/roof are invisible from outside, so top-down camera is clear. |
| `public/data/seats.json` | 1,272 seats: `id, section, row, num, x, y, z, ry, price, status` (world coords, Y-up, GLB units ~0.5 m). `ry` = yaw so the seat faces the court (seat model faces +Z at ry=0). `y` = underside of the cushion. Prices/status are MOCK. `meta.seat` has the real seat dimensions. |
| `public/data/sections.json` | 12 columns (C01..C12, clockwise from north-centre) + 2 courtside groups (CTA, CTB): seat count, rows, bbox, facing, default camera `position/target` for the "in front of seats" view, width/height for the glass window. |
| `public/brand/` | `logo.webp`, `logo.png` (trimmed, transparent), `favicon.png` |

Theme: navy `#050914`, cyan `#22d3ee`, ice `#d6f6ff`.

## Regenerate (only if you change logo/model)
```bash
python3 tools/extract_seats.py <orig.glb> public/data      # needs trimesh numpy scipy scikit-learn
python3 tools/make_textures.py <logo.png|webp> build        # needs pillow numpy scipy
cd tools && npm install && node build_arena.mjs <orig.glb> ../build ../public/models/arena.glb
```

## Notes
- Seats are NOT in the GLB on purpose: render them as one `InstancedMesh` from `seats.json` (hover / select / booked colours per instance).
- Keep the CC BY credit from `CREDITS.md` in the footer.
- Original brand logos (Rockets / NBA / Toyota / Adidas) were all replaced; none remain in the textures.

## Phase 1 - hero
```
src/three/Stage.jsx       fixed full-screen canvas (pointer-events off, pauses when hero is scrolled away)
src/three/CameraRig.jsx   LOCKED camera: no OrbitControls, user cannot move it. Auto-fits any screen
                          (portrait phones turn the court vertical) + tiny idle drift (off for reduced-motion)
src/three/Seats.jsx       1,272 black seats, one InstancedMesh
src/components/           Navbar (scrollspy, mobile menu), Hero, Loader, Icons
```
- Responsive: phones (portrait + landscape + 360px), tablets, laptop, 1672px design size, ultra-wide.
- Hero copy was adapted to a seat-booking product ("Pick. Preview. Book.", real stats: 1,272 seats / 12 sections / 3D seat preview).
- `Arena`, `How it works` blocks and the footer are placeholders for the next phases. The CC BY credit is already in the footer.
- Fonts (Poppins) are bundled via `@fontsource`, no CDN needed.

## Phase 2 - scroll camera + columns
- Hero: blue lines/glows removed, soft frosted-glass blur instead (fades out while scrolling).
- Scroll: camera flies from the top view to the angled arena view (`src/three/CameraRig.jsx`, driven by `scroll.p` from `src/store.js`).
- Arena stage: all 12 columns + 2 courtside groups as glass cards (`src/components/Columns.jsx`), data from `public/data/*.json`.
  Hovering a card softly lights that column's seats; clicking flies the camera to it (seats turn lighter). `Esc` or "All columns" goes back.
- While a column is open the page scroll is locked (class `locked` on <html>).
- Camera poses per column come from `sections.json` (`bbox`, `facing`, `width`, `height`); tweak the formula in `sectionPose()` if a view needs adjusting.
- Next: seat hover/click, seat card (price, availability), preview from the seat, booking.
