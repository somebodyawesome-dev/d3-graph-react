import React, { useMemo, useState } from "react";
import CodeBlock from "@theme/CodeBlock";
import LiveGraph from "./LiveGraph";
import { Slider } from "../demos/DemoShell";
import { forceJsx } from "../forceJsx";

const COLORS = ["var(--dgr-accent)", "var(--dgr-teal)", "var(--dgr-amber)", "var(--dgr-rose)"];

// four hubs in a ring, each with its own leaves
const LEAVES = [9, 6, 7, 5];
const nodes: any[] = COLORS.map((color, id) => ({ id, color, d: 26 }));
const links = COLORS.map((_, i) => ({ source: i, target: (i + 1) % COLORS.length }));
LEAVES.forEach((count, hub) => {
  for (let i = 0; i < count; i++) {
    links.push({ source: hub, target: nodes.length });
    nodes.push({ id: nodes.length, color: COLORS[hub], d: 12 });
  }
});

const Dot = ({ node }: { node: any }) => (
  <div className="rounded-full" style={{ width: node.d, height: node.d, background: node.color }} />
);

const DEFAULTS = { charge: -220, length: 80, strength: 0.7 };

export default function ForceBench() {
  const [forces, setForces] = useState(DEFAULTS);
  const set = (key: keyof typeof DEFAULTS) => (value: number) =>
    setForces((prev) => ({ ...prev, [key]: value }));
  const graphProps = useMemo(() => ({ NodeComponent: Dot }), []);

  return (
    <section className="border-0 border-y border-solid border-line bg-surface">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <LiveGraph
          nodes={nodes}
          links={links}
          charge={forces.charge}
          linkLength={forces.length}
          linkStrength={forces.strength}
          pull={0.04}
          nodeWidth={16}
          zoomable={false}
          graphProps={graphProps}
          className="order-2 h-[25rem] w-full lg:order-1 lg:h-auto lg:min-h-[42rem]"
          label="Sample graph with four clusters that reacts to the sliders"
        />
        <div className="order-1 px-6 pt-20 lg:pr-10 lg:order-2 lg:py-28">
          <h2 className="dgr-h2">Physics you set with props</h2>
          <p className="dgr-lede mt-5">
            Repel nodes, hold neighbors together, keep it all centered. Move a slider and the
            simulation picks up from where it is.
          </p>
          <div className="mt-9 flex flex-col gap-5">
            <Slider label="Charge" value={forces.charge} min={-400} max={0} step={10} onChange={set("charge")} />
            <Slider label="Link length" value={forces.length} min={20} max={160} step={5} onChange={set("length")} />
            <Slider label="Link strength" value={forces.strength} min={0} max={1.5} step={0.1} onChange={set("strength")} />
          </div>
          <div className="mt-8 [&_.theme-code-block]:!mb-0">
            <CodeBlock language="tsx">{forceJsx({ ...forces, gravity: 0.07 })}</CodeBlock>
          </div>
        </div>
      </div>
    </section>
  );
}
