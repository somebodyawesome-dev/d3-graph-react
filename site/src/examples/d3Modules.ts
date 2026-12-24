/**
 * D3 v7: every module and its dependencies on other D3 modules, from the
 * `dependencies` field of each package on npm.
 */
export const D3_MODULES: Record<string, string[]> = {
  array: [],
  axis: [],
  brush: ["dispatch", "drag", "interpolate", "selection", "transition"],
  chord: ["path"],
  color: [],
  contour: ["array"],
  delaunay: [],
  dispatch: [],
  drag: ["dispatch", "selection"],
  dsv: [],
  ease: [],
  fetch: ["dsv"],
  force: ["dispatch", "quadtree", "timer"],
  format: [],
  geo: ["array"],
  hierarchy: [],
  interpolate: ["color"],
  path: [],
  polygon: [],
  quadtree: [],
  random: [],
  scale: ["array", "format", "interpolate", "time", "time-format"],
  "scale-chromatic": ["color", "interpolate", "scale"],
  selection: [],
  shape: ["path"],
  time: ["array"],
  "time-format": ["time"],
  timer: [],
  transition: ["color", "dispatch", "ease", "interpolate", "timer"],
  zoom: ["dispatch", "drag", "interpolate", "selection", "transition"],
};

/** The modules d3-graph-react imports directly. */
const DIRECT = ["force", "drag", "selection", "zoom"];

const collect = (name: string, seen = new Set<string>()): Set<string> => {
  if (!seen.has(name)) {
    seen.add(name);
    D3_MODULES[name].forEach((dep) => collect(dep, seen));
  }
  return seen;
};

/** Everything that ends up in the bundle, transitive dependencies included. */
export const BUNDLED = new Set(DIRECT.flatMap((name) => [...collect(name)]));

export const names = Object.keys(D3_MODULES);

export const moduleLinks = names.flatMap((name, source) =>
  D3_MODULES[name].map((dep) => ({ source, target: names.indexOf(dep) }))
);

export const dependentsOf = (name: string) =>
  names.filter((other) => D3_MODULES[other].includes(name));
