# Bahay3D — Free 3D Home Designer

Design your own house in 3D, right in the browser. 100% free, no account, works on desktop and mobile.

**Live:** https://gerald-udtuhan.github.io/bahay3d/

## Features
- Draw rooms and walls, add doors and windows, multiple floors with stairs
- 60+ furniture items, many with realistic CC0 3D models
- Realistic PBR textures for floors, walls, and roofs
- Day/night lighting, ambient occlusion, bloom, HDRI sky
- Photo render (GPU path tracing)
- First-person walk mode (WASD on desktop, joystick on mobile)
- 2D floor plan with print / save as PDF
- Undo/redo, multiple saved designs, export/import JSON
- Cost estimate (₱ per m²)
- English UI with Filipino as a second language
- Installable PWA, works offline after first load
- Mobile mode: bottom navigation, furniture sheet, touch controls

## Run locally
Any static server works:

```
python -m http.server 5173
```

Then open http://localhost:5173.

## Credits
- [three.js](https://threejs.org) — MIT
- [three-gpu-pathtracer](https://github.com/gkjohnson/three-gpu-pathtracer) and three-mesh-bvh — MIT
- Textures, models, and HDRIs from [Poly Haven](https://polyhaven.com) — CC0
