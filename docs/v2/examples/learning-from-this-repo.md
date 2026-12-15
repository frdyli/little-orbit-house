# Example developer anatomy: Little Orbit's guided walking

This is an example of the proposed content format, written from inspected source. It is not a new interactive lesson deployed to the site.

Repository snapshot: [`bba949e4c28e27fe7dc25d4df93e736f50ab9a5f`](https://github.com/frdyli/little-orbit-house/tree/bba949e4c28e27fe7dc25d4df93e736f50ab9a5f).

## The learner's question

“How can I click a destination and make a character walk there without passing through furniture?”

The transferable concepts are coordinate transforms, path planning, collision checking, state transitions, numerical tolerances and behavioral testing. The objective is not simply to install Three.js.

## 1. Use the feature

Open the world, enter, choose Places, and select the library. The character approaches the library and opens its book. Manual movement takes over if the player presses movement keys.

Predict before trying: if a planned path is valid, does that guarantee the character will successfully follow it? Keep this question for the failure section.

## 2. Locate the relevant code

| Source | Relevant symbols | Inspected responsibility |
|---|---|---|
| [World model](https://github.com/frdyli/little-orbit-house/blob/bba949e4c28e27fe7dc25d4df93e736f50ab9a5f/world/model.js) | `ISLANDS`, `BRIDGES`, `BLOCKERS`, `SPOTS` | Walkable areas, blocked furniture, destinations and approach targets |
| [World model](https://github.com/frdyli/little-orbit-house/blob/bba949e4c28e27fe7dc25d4df93e736f50ab9a5f/world/model.js) | `inputVector` | Normalize input and rotate it relative to camera yaw |
| [World model](https://github.com/frdyli/little-orbit-house/blob/bba949e4c28e27fe7dc25d4df93e736f50ab9a5f/world/model.js) | `walkable`, `move` | Check a proposed location and apply axis-wise movement |
| [World model](https://github.com/frdyli/little-orbit-house/blob/bba949e4c28e27fe7dc25d4df93e736f50ab9a5f/world/model.js) | `pathTo`, `nextWaypoint` | Find a grid route and advance through nearby waypoints |
| [World controller](https://github.com/frdyli/little-orbit-house/blob/bba949e4c28e27fe7dc25d4df93e736f50ab9a5f/world/main.js) | `go`, `frame`, `interact` | Request a path, advance the avatar over time, and open destination content |
| [Scene factory](https://github.com/frdyli/little-orbit-house/blob/bba949e4c28e27fe7dc25d4df93e736f50ab9a5f/world/scene.js) | `createScene` | Construct the visible Three.js scene and avatar |
| [Model tests](https://github.com/frdyli/little-orbit-house/blob/bba949e4c28e27fe7dc25d4df93e736f50ab9a5f/tests/world-model.test.mjs) | Path, collision and continuous-following cases | Check behavior without loading WebGL |
| [Browser checks](https://github.com/frdyli/little-orbit-house/blob/bba949e4c28e27fe7dc25d4df93e736f50ab9a5f/tests/world_browser.py) | WebGL visitor journey | Exercise movement, interaction, book flipping and progress synchronization |

These links pin a source revision. They do not establish that later commits have the same behavior. A full product implementation should extract exact supporting spans and preserve them with each claim.

## 3. Follow one action

1. A Places button identifies a destination from `SPOTS`.
2. `go(spot)` calls `pathTo` with the current avatar position and the destination's approach target.
3. `pathTo` searches a grid, considers adjacent cells, rejects blocked/unsafe locations, and reconstructs a waypoint route using parent links.
4. Each frame, the controller selects the next waypoint and computes a direction and bounded travel distance.
5. Movement is split into small increments; `move` checks proposed x/z changes through `walkable`.
6. `nextWaypoint` snaps sufficiently close positions onto a waypoint before advancing the route.
7. When the route finishes near the destination, `interact` opens the relevant book or panel.

Path planning proposes a route. Collision checking governs actual movement. Rendering displays the result. They solve related but different problems.

## 4. Work through a small example

At camera yaw zero, pressing W produces movement toward negative z. Pressing W and D produces a diagonal. `inputVector` normalizes it so that diagonal input has length one rather than moving faster by a factor of roughly 1.414.

In the inspected model, `(0, 3)` is walkable, `(0, 20)` is outside the current walkable islands/bridges, and `(-3, -3.8)` is inside a desk blocker. These are useful tiny inputs for understanding the geometry before opening the renderer.

The scene uses x/z for the walking plane and y for visible height. Camera yaw changes input orientation. This is a design convention in this project, not a requirement that every 3D application use the same axes.

## 5. Inspect the design decisions

| Decision observed in source | Useful interpretation | Tradeoff or alternative |
|---|---|---|
| Pure movement/model functions separate from scene construction | Makes geometry behavior testable without WebGL | Controller/UI boundaries are still too mixed and can be improved |
| Grid search | A manageable model for a small mostly flat world | Sloped terrain and large authored rooms may suit a navmesh |
| Axis-wise movement checks | Allows some sliding instead of rejecting all motion | Not a full rigid-body/capsule physics solver |
| Bounded frame time and small movement increments | Limits large jumps and collision tunneling during a slow frame | A fixed timestep/accumulator may be a better next design for richer simulation |
| Waypoint snapping and numerical tolerance | Helps continuous movement agree with discrete planning near corners | Tolerances should be documented and tested against geometry and character size |
| Sorting the open list during search | Straightforward implementation | A priority queue can reduce repeated sorting if profiling shows search cost matters |

The source establishes the mechanisms. The interpretations above are engineering analysis, not quotations of a formal design record. A good developer anatomy keeps that distinction visible.

## 6. Break it deliberately

A useful regression in this project was a character getting near the library but sticking at a furniture corner. A route could pass discrete path checks while the continuous follower disagreed at a boundary or advanced waypoints imperfectly. Rendering a nice-looking route was not enough to establish successful arrival.

The current tests include following paths at several timestep sizes. Reproduce a simplified version with two rectangles and a destination. Remove waypoint snapping or alter a boundary tolerance. Observe where planning and following diverge. Explain the failure using coordinates, not only a screenshot.

Do not assume a failing browser test means the application is wrong: earlier selector and timing problems also occurred during development. Distinguish locator ambiguity, asynchronous observation and an actual navigation defect. Write the smallest test that separates the hypotheses.

## 7. Build a small version

Make a top-down 2D page first:

- One walkable rectangle, two furniture blockers, a start point, and a destination.
- A function that answers whether a point is allowed.
- A shortest-path search on a grid with a stated cell size.
- A continuous follower with a defined character radius and timestep policy.
- A visible trace of attempted/rejected moves and selected waypoints.

Then add the 3D scene as a view of that model. This makes the core reasoning transferable to simulations and non-3D interfaces.

### Acceptance evidence

- The player cannot walk through a blocker or leave the supported floor.
- Every valid destination is reachable from the chosen spawn.
- A route is actually followed to completion over multiple timestep sizes.
- Unreachable destinations produce a meaningful result.
- Diagonal input does not unintentionally increase speed.
- Focus loss clears input; switching views preserves the relevant learning activity.
- A new obstacle causes either replanning or a clear stop, not silent clipping.

Submit the implementation, one failure trace, a test that distinguishes the bug, and a short explanation of grid versus navmesh tradeoffs. These artifacts demonstrate more learning than marking a tool as “read.”

## 8. Connect this to workplace engineering

The same reasoning pattern applies beyond games:

- A plan is not proof that an operation completed; observe the execution.
- A valid schema is not proof that a business invariant holds.
- A successful retry can still duplicate an effect unless state and idempotency are designed.
- Unit tests and end-to-end tests detect different classes of failures.
- Instrument state transitions so a failure can be explained without guessing.

These are transferable analogies, not claims that pathfinding and payment processing have identical semantics.

## 9. How Little Orbit's whole system fits together

The frontend world renders public JSON and stores private progress locally. A separate Python collector fetches configured public sources, optionally summarizes excerpts through a server-side API call, and writes the public feed snapshot. GitHub Actions builds, tests and publishes static files. There is currently no deployed application API, cloud account store, arbitrary code runner or multiplayer server.

An Architecture Museum exhibit should let the learner inspect these actual boundaries, read short decision records, observe a failing source, and replay a safe ingestion fixture. The proposed backend in the v2 design should be shown as a future architecture until it is implemented.
