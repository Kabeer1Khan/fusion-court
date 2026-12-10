// Usage: node build_arena.mjs <input.glb> <textures_dir> <output.glb>
// Removes the 24 merged seat meshes (seats are rebuilt in code as an InstancedMesh),
// swaps all branded textures for Fusion Court ones and recolours materials to the theme.
import { NodeIO, ColorUtils } from '@gltf-transform/core';
import { prune, dedup } from '@gltf-transform/functions';
import fs from 'fs';
const [, , input, texDir, output] = process.argv;
const setHex = (mat, hex) => mat.setBaseColorFactor([...ColorUtils.hexToFactor(hex, [0, 0, 0]), 1]);
const io = new NodeIO(); const doc = await io.read(input); const root = doc.getRoot();

// 1) drop seat meshes (Object_18 .. Object_41)
let removed = 0;
for (const n of root.listNodes()) {
  const m = /^Object_(\d+)$/.exec(n.getName());
  if (m && +m[1] >= 18 && +m[1] <= 41) { n.dispose(); removed++; }
}
// 2) textures: 0 court, 1 hoop pad, 2 table panel, 3 led strip
const files = ['court.png', 'hoop_pad.png', 'table_panel.png', 'led_strip.png'];
root.listTextures().forEach((t, i) => { t.setImage(new Uint8Array(fs.readFileSync(`${texDir}/${files[i]}`))); t.setMimeType('image/png'); });
// 3) theme colours (sRGB hex)
const TEAL = '#007a82', TEAL_DARK = '#005c66', CYAN = '#18b7c6';
const colors = {                       // ONLY the red materials are recoloured; everything else keeps its original colour
  'Material.001': CYAN,       // rims (were dark red)
  'Material.003': TEAL_DARK,  // rim brackets (were red)
  'Material.2016': TEAL,      // floor around the court (was red, matches court border)
  'Material.3240': TEAL,      // scorer table body (was red)
  'Material.027': TEAL_DARK,  // table top (was red)
  'Material.031': TEAL,       // table base (was red)
  'Material.2674': '#3b3d42', // stands / stairs (darker gray, as requested)
};
for (const mat of root.listMaterials()) {
  const c = colors[mat.getName()]; if (c) setHex(mat, parseInt(c.slice(1), 16));
  if (['', 'None', null].includes(mat.getName())) {            // the big outer box (walls + roof)
    setHex(mat, 0x2b2b2e); mat.setName('Walls');
  }
}
// 4) outer box: normals point OUT, so flip winding + normals and make it single-sided.
//    Result: interior walls/roof visible from inside, invisible from outside (top-down hero view stays clear).
const walls = root.listMaterials().find(m => m.getName() === 'Walls'); walls.setDoubleSided(false);
for (const mesh of root.listMeshes()) for (const prim of mesh.listPrimitives()) {
  if (prim.getMaterial() !== walls) continue;
  const idx = prim.getIndices().getArray(); for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  prim.getIndices().setArray(idx);
  const nrm = prim.getAttribute('NORMAL'); if (nrm) nrm.setArray(nrm.getArray().map(v => -v));
}
await doc.transform(prune(), dedup());
await io.write(output, doc);
console.log('removed seat nodes:', removed, '| materials:', root.listMaterials().map(m => m.getName()).join(', '));
console.log('size KB:', Math.round(fs.statSync(output).size / 1024));
