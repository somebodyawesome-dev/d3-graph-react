---
"d3-graph-react": minor
---

Fix crashes, stop leaking styles and correct the published package

- Shrinking the graph no longer passes `undefined` to `NodeComponent` or `LinkComponent`, and links to missing nodes no longer throw when `linkForce` is set.
- Forces named `charge`, `center` or `link` that you register in `onSimulationCreated` are no longer removed.
- Dragging works when a custom node also uses the `node` class.
- **Behavior change:** the simulation is rebuilt only when node ids or link endpoints change. Editing other fields keeps the layout. This also removes per-tick hashing of the whole graph.
- **Behavior change:** the bundled CSS no longer contains Tailwind's reset or unprefixed utilities. If your page relied on them by accident, add them to your own CSS.
- The CommonJS entry is now valid CommonJS, d3 types are installed with the package, `<Graph<MyNode>>` compiles, and the MIT license text is included.
