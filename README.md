# Jay Pandya — Portfolio (chess edition)

Day one → one day. A pawn's walk up the board, built with Next.js 14, three.js (React Three Fiber), GSAP and Lenis.

## Run it

```bash
npm install
npm run dev
```

## How it's put together

| Section | File | What it does |
| --- | --- | --- |
| Intro | `components/chess/Intro.tsx` | GSAP timeline: board draws → collapses to a pawn → pawn runs e4–e8 → promotion flash, pawn morphs to queen → J → name. Plays on every load (refresh included), skippable, off for reduced motion. Speed: `t.timeScale(...)`. |
| Hero (showroom) | `components/chess/Showroom.tsx` + `components/three/ShowroomScene.tsx` | Pinned 3D room. Scroll moves the camera between four marble pieces; copy for each stop lives in `SHOWROOM_STOPS` in `lib/content.ts`. |
| Opening (about) | `components/chess/About.tsx` | Magazine cover layout, duotone photo. |
| Middlegame (experience) | `components/chess/Experience.tsx` | Annotated move list (`MOVES`). |
| Analysis (projects) | `components/chess/Projects.tsx` | Engine candidate lines with an eval bar (`LINES`). |
| Anatomy (skills) | `components/chess/Skills.tsx` + `components/three/RookScene.tsx` | Exploded rook, one layer per part of the stack (`ROOK_LAYERS`). |
| Promotion (contact) | `components/chess/Contact.tsx` | Hover a promotion and the pawn morphs into it; each one opens an email with its own subject. |

All the words live in `lib/content.ts`. The 3D pieces are lathed from 2D profiles in `components/three/geometry.ts` (no model files to load). Shared scroll state for the 3D scenes is in `lib/store.ts`.

