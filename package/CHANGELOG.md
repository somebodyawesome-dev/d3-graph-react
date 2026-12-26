# d3-graph-react

## 1.5.0

### Minor Changes

- 20d1726: Add `instantLayout`, and stop starting the layout over when the data changes

  - New `instantLayout` prop: the layout is computed before the first paint, so the graph appears already settled instead of animating for about five seconds.
  - **Behavior change:** when nodes or links are added or removed, nodes whose `id` was already there start from their current position, so the graph adjusts instead of starting over. To lay the graph out from scratch, change the `key` of `<Graph>`.

## 1.4.1

### Patch Changes

- Fix invisible nodes in Firefox, installs on React 19 and imports in plain Node

  - Nodes now render in Firefox. Graphs without links no longer look blank in Chrome.
  - React 19 is an accepted peer dependency, so `npm install` no longer stops with `ERESOLVE`.
  - The bundle can be imported in plain Node, which fixes Vitest and server rendering with Vite.
  - The npm page has a real description and links to the documentation.

## 1.4.0

### Minor Changes

- 1e78d5a: Fix crashes, stop leaking styles and correct the published package

  - Shrinking the graph no longer passes `undefined` to `NodeComponent` or `LinkComponent`, and links to missing nodes no longer throw when `linkForce` is set.
  - Forces named `charge`, `center` or `link` that you register in `onSimulationCreated` are no longer removed.
  - Dragging works when a custom node also uses the `node` class.
  - **Behavior change:** the simulation is rebuilt only when node ids or link endpoints change. Editing other fields keeps the layout. This also removes per-tick hashing of the whole graph.
  - **Behavior change:** the bundled CSS no longer contains Tailwind's reset or unprefixed utilities. If your page relied on them by accident, add them to your own CSS.
  - The CommonJS entry is now valid CommonJS, d3 types are installed with the package, `<Graph<MyNode>>` compiles, and the MIT license text is included.

## 1.3.1

### Patch Changes

- Docs only: refreshed the README with the new project logo and status badges. No code or API changes — the published library is identical to 1.3.0.

## 1.3.0

### Minor Changes

- Fix simulation and interaction bugs, add `ambientAlphaTarget` / `onSimulationCreated` props

  - **Behavior change:** the graph now settles to rest like a standard d3 force simulation instead of floating forever. The old perpetual motion was a side-effect of an `alphaTarget` leak that also froze all physics after the first drag. To keep a gentle perpetual float, pass the new `ambientAlphaTarget` prop (e.g. `0.05`).
  - Drag, zoom and force updates now reheat and cool the simulation correctly; physics keeps working after interacting with the canvas.
  - Pan/zoom no longer breaks or resets when force/zoom props are passed as inline objects (the common consumer pattern).
  - Simulations are properly stopped on unmount and when the graph changes (no more leaked tickers).
  - Default links now render: endpoints are resolved without requiring `linkForce`, and a broken `isEmpty` check that always hid the default link component was removed (dropping the `lodash-es` dependency).
  - Multiple `<Graph>` instances on one page no longer interfere with each other: DOM selections are ref-scoped instead of document-wide id lookups, and arrowhead marker ids are namespaced per instance.
  - Simulation nodes now preserve the user-provided node `id` (previously replaced by the array index).
  - In-place mutations of the `graph` prop are now detected and re-initialize the simulation.
  - New `onSimulationCreated` prop exposes the underlying d3 simulation for imperative control.

## 1.2.0

### Minor Changes

- added new props to graph component
- added support for touche events

## 1.1.3

### Minor Changes

- added new props to graph component

## 1.1.2

### Minor Changes

- introduced onZoom prop and updateed README file
- added keywords to package.json
- refactor Graph component into smaller more organized components
