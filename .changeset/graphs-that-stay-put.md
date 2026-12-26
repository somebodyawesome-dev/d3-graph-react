---
'd3-graph-react': minor
---

Add `instantLayout`, and stop starting the layout over when the data changes

- New `instantLayout` prop: the layout is computed before the first paint, so the graph appears already settled instead of animating for about five seconds.
- **Behavior change:** when nodes or links are added or removed, nodes whose `id` was already there start from their current position, so the graph adjusts instead of starting over. To lay the graph out from scratch, change the `key` of `<Graph>`.
