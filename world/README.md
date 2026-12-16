# Current town implementation

The default world now uses `town-scene.js`, `town-home.js`, the continuous model in `model.js`, and `content/town.json`. See [the current architecture and scope](../docs/town-and-hands-on-learning.md). Earlier island visuals remain in Git history. The remaining notes below describe the original prototype.

# Playable learning world

Branch: `feat/playable-learning-world`. This is a separate, single-player Three.js prototype, not a change to the production dashboard until merged.

## Run

```sh
npm install
npm run test:world
npm run build:world
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/play/. The dashboard is at http://localhost:8080/. The bundle is generated; its dependencies are served locally after building, with no CDN required by visitors. Pinned direct dependencies are in the root package.json. Commit a generated lockfile when resolving dependencies in a network-enabled development environment.

## Implemented

- Real WebGL-rendered environment with three connected floating islands, a furnished cottage, garden, pond, bookshelves, workbench, observatory, and an original procedural capybara character.
- Camera-relative WASD/arrows, Shift to run, Space to hop, drag to orbit, wheel to zoom, and a touch direction pad.
- Click-to-walk with grid-based pathfinding around furniture and across bridges. The Places menu provides accessible named destinations and automatically approaches and opens them.
- Nearby E/button interactions. A real StPageFlip HTML book opens from the library and desk, with animated page turns and a reading-list alternative.
- Shared lesson completion with the existing dashboard's `orbit-house-private-v1` local data. Neither mode publishes that progress.
- Browser-local room palettes and discovered-place tracking under a separate `orbit-world-v1` key.
- Discovery mailbox reads the same feed; project workbench reads the same project briefs.
- Dashboard/world links in both directions. Reduced motion, scrollable dialogs, failure messaging, and a dashboard alternative if WebGL cannot initialize.

## Existing libraries

- [Three.js](https://github.com/mrdoob/three.js): actual 3D rendering, meshes, lighting, raycasting, camera, and shadows. Used directly here to avoid migrating the existing plain JavaScript dashboard.
- [StPageFlip](https://github.com/Nodlik/StPageFlip): book page-curl animation. Used here through the `page-flip` package.
- [React Three Fiber](https://github.com/pmndrs/react-three-fiber) and [Drei](https://github.com/pmndrs/drei): useful if the world later moves into React.
- [Rapier](https://github.com/pmndrs/react-three-rapier) and [ecctrl](https://github.com/pmndrs/ecctrl): useful for slopes, moving platforms, dynamic collisions, and more advanced character controllers. Not installed for this small flat world; collision and island pathfinding are explicit and tested.
- [Blender](https://www.blender.org/): a later art pipeline for custom furniture, characters, and scenery. This prototype's models are original procedural geometry and require no downloaded art assets.

## Validation and preview

The `Playable world preview` workflow builds this branch, runs movement/path tests, tests the real WebGL world and existing dashboard in Chromium, and uploads a runnable `playable-world-preview` artifact and `world-screenshots`. Download the runnable artifact, unzip, serve its folder over HTTP, and open `/play/`.

This workflow does not publish over the current GitHub Pages deployment. GitHub Pages has one production deployment for this repository; a branch by itself is not a separate live website. To publish after review, integrate the `npm install`/`npm run build:world` build into the existing Pages workflow and merge this branch. The branch includes that build integration so the world will be generated when merged.

## Next art and play iterations

This is a first area, not an MMO or a finished game. Next: more distinctive authored art, snap-to-grid furniture placement, inventory, searchable subject bookshelves, door transitions, hobby rooms, a quest journal, and small playable experiments such as a garden RL simulation. Add multiplayer or cloud saves only after defining account isolation, moderation, and hosting requirements.

Books currently present the practical learning objectives from the existing catalog; they are not full generated courses. Full lessons and evidence review are separate content work. There is no external AI call or API spend in the world prototype.
