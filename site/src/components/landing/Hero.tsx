import React, { createContext, useContext, useMemo, useState } from "react";
import Link from "@docusaurus/Link";
import { forceCollide } from "d3-force";
import LiveGraph from "./LiveGraph";
import pkg from "d3-graph-react/package.json";
import InstallCommand from "./InstallCommand";
import { BUNDLED, D3_MODULES, dependentsOf, moduleLinks, names } from "../../examples/d3Modules";

const Focus = createContext<{ focus: string | null; setFocus: (name: string | null) => void }>({
  focus: null,
  setFocus: () => {},
});

const isRelated = (a: string, b: string) =>
  a === b || D3_MODULES[a].includes(b) || D3_MODULES[b].includes(a);

const size = (name: string) => 12 + 5 * dependentsOf(name).length;

// the box is exactly the dot, so links meet its center; the label overflows it
const ModuleNode = ({ node }: { node: { id: number; label: string } }) => {
  const { focus, setFocus } = useContext(Focus);
  const name = node.label;
  const d = size(name);
  const dimmed = focus !== null && !isRelated(focus, name);
  const bundled = BUNDLED.has(name);

  return (
    <div
      onMouseEnter={() => setFocus(name)}
      onMouseLeave={() => setFocus(null)}
      style={{ width: d, height: d }}
    >
      <div
        className="box-border rounded-full border-2 border-solid transition-colors"
        style={{
          height: d,
          borderColor: dimmed ? "var(--dgr-line)" : bundled ? "var(--dgr-accent)" : "var(--dgr-line-strong)",
          background: dimmed || !bundled ? "var(--dgr-page)" : "var(--dgr-accent)",
        }}
      />
      <div
        className="w-28 pt-1 text-center text-xs font-medium leading-tight transition-colors"
        style={{
          marginLeft: d / 2 - 56,
          color: dimmed ? "var(--dgr-line-strong)" : bundled ? "var(--dgr-ink)" : "var(--dgr-muted)",
        }}
      >
        {name}
      </div>
    </div>
  );
};

const ModuleLink = ({ link, sourceNode, targetNode }: any) => {
  const { focus } = useContext(Focus);
  const source = names[link.source];
  const target = names[link.target];
  const active = focus === source || focus === target;
  const a = size(source) / 2;
  const b = size(target) / 2;
  return (
    <line
      x1={sourceNode.x + a}
      y1={sourceNode.y + a}
      x2={targetNode.x + b}
      y2={targetNode.y + b}
      stroke={active ? "var(--dgr-accent)" : focus ? "var(--dgr-line)" : "var(--dgr-edge)"}
      strokeWidth={active ? 2 : 1.25}
    />
  );
};

const nodes = names.map((label, id) => ({ id, label }));

const list = (items: string[]) => items.join(", ") || "no other module";

export default function Hero() {
  const [focus, setFocus] = useState<string | null>(null);
  const context = useMemo(() => ({ focus, setFocus }), [focus]);

  const graphProps = useMemo(
    () => ({
      NodeComponent: ModuleNode,
      LinkComponent: ModuleLink,
      onSimulationCreated: (simulation: any) => {
        simulation.force("collide", forceCollide((n: any) => size(names[n.index]) / 2 + 22));
      },
    }),
    []
  );

  const graph = (centerX: number, charge: number, linkLength: number, className: string) => (
    <LiveGraph
      nodes={nodes}
      links={moduleLinks}
      charge={charge}
      linkLength={linkLength}
      linkStrength={0.35}
      pull={0.1}
      centerX={centerX}
      nodeWidth={20}
      zoomable={false}
      graphProps={graphProps}
      className={className}
      label="Graph of the 30 D3 modules and the dependencies between them"
    />
  );

  return (
    <header className="relative overflow-hidden border-0 border-b border-solid border-line">
      <Focus.Provider value={context}>
        <div className="hidden xl:absolute xl:inset-x-0 xl:bottom-14 xl:top-0 xl:flex">{graph(0.75, -290, 82, "h-full w-full")}</div>

        <div className="pointer-events-none relative mx-auto flex max-w-[1440px] flex-col justify-center px-6 pb-6 pt-14 xl:px-10 xl:min-h-[min(46rem,calc(100svh-4rem))] xl:py-16">
          <div className="pointer-events-auto max-w-[42rem]">
            <h1 className="dgr-display">Force-directed graphs for React</h1>
            <p className="dgr-lede mt-6 !max-w-[30rem]">
              Pass in nodes and links. D3 works out the layout, and your own components draw it,
              with drag, zoom and types included.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link className="dgr-btn dgr-btn--primary" to="/docs/QuickStart">
                Read the quick start
              </Link>
              <InstallCommand />
            </div>
            <Link
              className="dgr-icon dgr-icon--npm mt-6 text-[0.95rem] text-muted hover:text-ink"
              href="https://www.npmjs.com/package/d3-graph-react"
            >
              Version {pkg.version} on npm
            </Link>
          </div>
        </div>

        <div className="xl:hidden">{graph(0.47, -90, 42, "h-[30rem] w-full")}</div>

        <p className="pointer-events-none relative mx-auto mb-0 min-h-[4.5rem] max-w-[1440px] px-6 pb-6 xl:px-10 text-sm text-muted xl:absolute xl:bottom-0 xl:right-0 xl:mx-0 xl:min-h-0 xl:max-w-[30rem] xl:text-right">
          {focus ? (
            <>
              <strong className="text-ink">d3-{focus}</strong> uses {list(D3_MODULES[focus])}. Used
              by {list(dependentsOf(focus))}.
            </>
          ) : (
            <>
              D3’s own 30 modules, drawn with this library. The{" "}
              <strong className="text-accent">{BUNDLED.size} in blue</strong> ship inside it. Drag
              one, or point at it.
            </>
          )}
        </p>
      </Focus.Provider>
    </header>
  );
}
