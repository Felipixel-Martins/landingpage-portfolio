# Maxwell Agyakwa-Otsiwa · 3D Portfolio

An interactive portfolio in two acts:

1. **The room.** A stylised 3D workspace where my character (styled after my avatar) types at the desk. Scrolling moves the camera through the room, into an About hologram, and on to a contact scene.
2. **The spin.** My projects section is a full 3D spin: glass cards spiral around a quantum-computer core inside a glowing network. About, Tech Stack, 16 projects, Education and Contact are each a card, and the front card's details slide in beside it.

Live: https://maxorleans55.github.io/landingpage-portfolio/

## Built with

| Technology | Used for |
|---|---|
| Vue 3 + TypeScript + Vite | App and build |
| Three.js + GLSL | Room scene, character, the spin |
| GSAP + Lenis | Scroll-driven camera and animations |
| Howler | Sound |
| EmailJS | Contact form in the spin |

## Run it

```bash
npm install
npm run dev      # http://localhost:3000/landingpage-portfolio/
npm run build    # production build in dist/
```

Pushing to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Where things live

| What | Where |
|---|---|
| Spin content (about, stack, projects, education, contact) | `public/spin/content.js` |
| Spin engine and detail panel | `public/spin/index.html`, `panel.js`, `panel.css` |
| Projects section that embeds the spin | `src/features/home/components/Projects.vue` |
| Name, tagline, texts (EN / PT / DE) | `src/i18n/messages/namespaces/common/*.json`, `Hero.vue`, `BoxDetails.vue`, `BoxDescription.vue` |
| Skills list in the About scene | `src/features/home/components/BoxServices.vue` |
| Social links | `src/content/social.ts` |
| Character look (skin, hair, face, shirt) | `src/assets/textures/head.webp`, `matcap-skin.webp`, `matcap-gray.webp`, `face-spritesheet.png` |

## Credits

- The room experience (Vue app, 3D room, character and its animations, sounds) is based on the portfolio by **[Felipe Martins](https://github.com/Felipixel-Martins)**, used with his permission and restyled with my content.
- The spin is built on [spine-portfolio](https://github.com/qinxinyu0408/spine-portfolio) by qinxinyu0408 (MIT, see `public/spin/LICENSE-spine-portfolio`), with a code-built quantum core and plexus network in place of the original model and particles.
- three.js (MIT), Oxanium and Urbanist fonts (SIL OFL).

## The 3D character

The room's character is Maxwell's own avatar: a full-body picture turned into a 3D model with Microsoft TRELLIS (image-to-3D), rigged with Adobe Mixamo, and animated with Mixamo clips (Typing, Sitting, Waving, Idle). The asleep, waking-up and arms-crossed poses are built from the Idle clip in code. All seven clips are combined into `src/assets/models/avatar.glb`.
