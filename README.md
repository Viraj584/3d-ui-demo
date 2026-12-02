# VAGABOND — 天下無双 · 3D UI Demo

An interactive real-time 3D WebGL storytelling showcase inspired by Takehiko Inoue’s *Vagabond* manga and Lusion’s fluid scroll-driven choreography.

## Highlights
- **Real-Time 3D Blue Damascus Katana**: Custom 6-facet *shinogi-zukuri* curved blade with procedural heat-blued & acid-etched Damascus steel textures (color, roughness, etched bump map, and thin-film oxide iridescence), forged iron *tsuba* with *hitsu-ana* cutouts, pebbled *samegawa* hilt, and crisscrossing *hineri-maki* diamond silk wraps.
- **Physically Accurate Curved Iaidō Unsheathing**: Circular *sori*-arc pivot motion so the curved lacquered *saya* glides cleanly along the blade with zero clipping, controllable both via scroll and interactively via the **Blade Forge** draw slider.
- **Custom GLSL Shaders & 3D Elemental Atmospheres**: Domain-warped *sumi-e* ink / *washi* paper shader, flowing silk sash ribbons, 480 GPU embers/petals, and 5 distinct 3D atmospheres for the **Five Rings** (*Earth*, *Water*, *Fire*, *Wind*, *Void*).
- **2D Colored Manga UI & Lusion-Style Multi-Page Transitions**: Five hash-routed sub-pages (**Home**, **Chronicle**, **Blade Forge**, **Duels Gallery**, **Philosophy**) with diagonal katana-cut curtain transitions, interactive slash canvas with 3D recoil, magnetic reticle cursor, and optional Web Audio procedural soundscape.

## Tech Stack
- **3D / WebGL**: Three.js, React Three Fiber, Drei, Custom GLSL
- **Motion & Scroll**: GSAP + ScrollTrigger, Lenis
- **UI**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Google Fonts

## Run Locally
```bash
npm install
npm run dev
```
