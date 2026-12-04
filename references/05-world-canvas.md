# Phase 5b: The signature scene (one canvas, many states)

The trick behind "the whole site feels alive": a single fixed WebGL canvas sits behind the page, and each section declares what the scene should look like while it's on screen. As you scroll, the scene blends from state to state. One object seems to travel with the story instead of each section having its own animation.

`assets/world.js` is a working template (Three.js) with a particle sphere, a rim glow and a particle swarm that morphs between layouts. Replace the content with the brand's signature idea; keep the state machine.

## Choosing the signature object
Choose it in the moodboard. It must mean something for the brand:
- **Global company:** a dotted globe (land points from `world-atlas` and `topojson-client`) with arcs between real offices.
- **Data or AI:** a particle field that moves from chaos, to flowing through stations (a pipeline), to converging on one bright point (the answer).
- **Product:** the product (glTF) that turns, explodes into parts and reassembles.
- **Architecture or space:** a wireframe model the camera flies through.
- **Finance:** a terrain of lines driven by real series.

Avoid generic blobs, random torus knots, and "abstract 3D shape" with no meaning.

## The state machine
```html
<section data-world="hero">…</section>
<section data-world="manifesto">…</section>
<section data-world="origin">…</section>
```
```js
const STATES = {
  hero:      { gx: 0,    gy: -3.5, gs: 2.4, dots: .55, glow: 1.05, morph: 0, swarm: .75 },
  manifesto: { gx: 2.05, gy: -.3,  gs: 1.15, dots: .45, glow: .5,  morph: 0, swarm: .5 },
  calm:      { gx: 0,    gy: -4.2, gs: 1.6, dots: 0,   glow: .15, morph: 0, swarm: .32 }, // for text-heavy sections
  …
};
```
On every frame:
1. Find the active section: the last one whose top has passed 55% of the viewport.
2. Blend toward the next section's state as it approaches: `t = smoothstep(1 - (nextTop - .55vh) / window)`.
3. Mix the numbers into a target object, then damp the current values toward it with frame-rate-independent easing: `k = 1 - Math.pow(0.0025, dt)`.
4. Optional per-section scrub: inside the "origin" section, the arc progress follows `progressOf(section)`.
5. Push the values into uniforms and transforms.

Because states are plain numbers, adding a page is just choosing `data-world` values. No new animation code is needed.

## Layout rules
- **Keep the scene out from under text.** Text-heavy sections use a `calm` state (scene low and dim). A section with copy on the left uses a state with the scene on the right (`gx > 0`), and the reverse.
- **Portrait screens:** pull the camera back, shrink the x offsets and drop the object below the text (`pd` flag). Test at 390×844.
- **Add a soft text shadow** to headings that might cross the scene (`0 2px 30px rgba(bg,.8)`).

## Performance
- Cap device pixel ratio at 1.75 (1.5 on small screens). Turn antialias off on small screens.
- Particle counts: 8k on desktop, 3.8k on mobile, 2.5k with reduced motion.
- Pause the loop on `visibilitychange`. With reduced motion, render only on scroll and resize.
- Load the scene with `import('./world.js')` only on pages with `#world`. Ship land or point data as a compact binary (`Int16` lat and lon times 100) and fetch it.
- If WebGL fails, remove the canvas. The CSS backdrop gradient is the fallback, and the page must still look finished.

## Shader looks that read as "expensive"
- **Fresnel rim glow** on a back-face sphere with a multi-stop spectral gradient across the limb.
- **Additive point sprites** with a soft falloff (`smoothstep(.5,.15,d)`) and slow per-point twinkle.
- **Arcs:** a tube geometry along a lifted great circle, drawn by a `uProgress` discard and a travelling pulse.
- **Flare:** a gaussian core plus a halo plus thin cross rays at the moment of convergence.
- **Stagger morphs per particle** (`smoothstep(seed*.45, seed*.45+.55, morph)`) so shapes melt instead of switching.
