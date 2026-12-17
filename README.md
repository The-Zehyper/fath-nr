# Alfath Nurrahman — 3D Portfolio

A Next.js 14 App Router portfolio built with TypeScript, TailwindCSS, React Three Fiber, Drei, Three.js, GLSL shader materials, GSAP ScrollTrigger, Framer Motion, and Lenis.

## Requirements

- Node.js 20 LTS (or a compatible Node 18.17+ runtime)
- npm 9+
- A modern browser with WebGL enabled for the full 3D experience

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Create a production build with:

```bash
npm run typecheck
npm run build
npm run start
```

## Personalize the portfolio

- Replace `public/me.png` with your own transparent PNG cut-out. Keep the filename exactly `me.png` or update the path in `src/components/scenes/SceneWorlds.tsx`.
- Replace `public/images/profile.png` if you want a different portrait for the small profile reference.
- Replace images inside `public/images/projects/` to update the project gallery. The filenames and their titles are defined in `src/lib/content.ts`.
- Replace `public/audio/musik.mp3` to change the optional audio player.
- Update social links, email, WhatsApp, and biography in `src/lib/content.ts`.

## 3D asset and performance notes

The hero portrait is rendered as a textured plane with a custom vertex displacement shader, plus independently animated orbit rings. A hanging portrait badge uses the supplied 3D card model, the existing transparent portrait, a textured lanyard, and a damped drop-and-wobble motion. It scales down on compact screens and respects reduced-motion preferences. The About blob uses a procedural GLSL displacement shader. The remaining sections use original procedural meshes, point fields, and orbiting geometry. A Khronos BoomBox GLB (CC0 1.0) is loaded on demand as a small accent in the hero scene; see `public/models/ATTRIBUTION.md` and the source comment in `SceneWorlds.tsx`.

Every 3D scene is deferred until its section approaches the viewport using `IntersectionObserver`. Off-screen canvases pause their render loop. Mobile devices receive lower DPR and lighter particle counts. The site respects `prefers-reduced-motion`; it also provides a non-WebGL fallback presentation.

## Contact form

The contact form creates a pre-filled email draft using the visitor's mail application. It does not send data to a server and does not store form submissions. For a hosted form endpoint, connect the `handleSubmit` function in `src/components/ContactForm.tsx` to your preferred form provider or API route.

## 3D references

- Khronos glTF Sample Assets: https://github.com/KhronosGroup/glTF-Sample-Assets
- Khronos glTF Asset browser: https://github.khronos.org/glTF-Assets/
- Three.js examples: https://threejs.org/examples/
- React Three Fiber docs: https://r3f.docs.pmnd.rs/
- Drei docs: https://github.com/pmndrs/drei

The supplied BoomBox model is CC0 1.0. All other procedural geometry and GLSL in this project is original project code. The uploaded portrait, project imagery, and audio were provided by the site owner.
