import React, { useMemo, useRef, useState } from "react";
import CodeBlock from "@theme/CodeBlock";
import { forceCollide } from "d3-force";
import LiveGraph from "./LiveGraph";

type Service = { id: string; label: string; kind: "edge" | "service" | "store"; p95: number };

const services: Service[] = [
  { id: "gw", label: "Gateway", kind: "edge", p95: 38 },
  { id: "auth", label: "Auth", kind: "service", p95: 21 },
  { id: "orders", label: "Orders", kind: "service", p95: 84 },
  { id: "pay", label: "Payments", kind: "service", p95: 162 },
  { id: "stock", label: "Stock", kind: "service", p95: 47 },
  { id: "pg", label: "Postgres", kind: "store", p95: 12 },
  { id: "redis", label: "Redis", kind: "store", p95: 2 },
];

const calls = [
  [0, 1], [0, 2], [2, 3], [2, 4], [1, 6], [2, 5], [4, 5],
].map(([source, target]) => ({ source, target }));

const tint = { edge: "var(--dgr-accent)", service: "var(--dgr-teal)", store: "var(--dgr-amber)" };

const Dot = ({ node }: { node: Service }) => (
  <div className="h-7 w-7 rounded-full" style={{ background: tint[node.kind] }} />
);

const Name = ({ node }: { node: Service }) => (
  <div className="dgr-node">
    <span className="dgr-node__dot" style={{ background: tint[node.kind] }} />
    {node.label}
  </div>
);

const Card = ({ node }: { node: Service }) => (
  <div className="box-border w-[8.5rem] rounded-md border border-solid border-line-strong bg-surface p-2.5 leading-tight text-ink">
    <div className="flex items-baseline justify-between gap-2 whitespace-nowrap text-[0.8125rem] font-semibold">
      {node.label}
      <span className="font-normal tabular-nums text-muted">{node.p95} ms</span>
    </div>
    <div className="mt-2.5 h-1 rounded-sm bg-sunken">
      <div
        className="h-1 rounded-sm"
        style={{ width: `${Math.min(100, node.p95 / 2)}%`, background: tint[node.kind] }}
      />
    </div>
  </div>
);

const VARIANTS = {
  Dot: {
    component: Dot,
    radius: 34,
    code: `const Dot = ({ node }) => (
  <div className="dot" style={{ background: tint[node.kind] }} />
);

<Graph graph={services} NodeComponent={Dot} />`,
  },
  Name: {
    component: Name,
    radius: 54,
    code: `const Name = ({ node }) => (
  <div className="tag">
    <i style={{ background: tint[node.kind] }} />
    {node.label}
  </div>
);

<Graph graph={services} NodeComponent={Name} />`,
  },
  Card: {
    component: Card,
    radius: 73,
    code: `const Card = ({ node }) => (
  <div className="card">
    <header>
      {node.label} <span>{node.p95} ms</span>
    </header>
    <Meter ms={node.p95} />
  </div>
);

<Graph graph={services} NodeComponent={Card} />`,
  },
};

type Variant = keyof typeof VARIANTS;

export default function SwapComponent() {
  const [variant, setVariant] = useState<Variant>("Card");
  const simulationRef = useRef<any>(null);

  const spaceOut = (simulation: any, name: Variant) =>
    simulation?.force("collide", forceCollide(VARIANTS[name].radius)).alpha(0.6).restart();

  const swap = (name: Variant) => {
    setVariant(name);
    spaceOut(simulationRef.current, name);
  };

  const graphProps = useMemo(
    () => ({
      NodeComponent: VARIANTS[variant].component,
      onSimulationCreated: (simulation: any) => {
        simulationRef.current = simulation;
        spaceOut(simulation, "Card");
      },
    }),
    [variant]
  );

  return (
    <section className="mx-auto max-w-[1440px] px-6 lg:px-10 py-20 lg:py-32">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
        <h2 className="dgr-h2">Your components are the nodes</h2>
        <p className="dgr-lede">
          D3 only computes positions. What appears there is React: your design system, your state,
          your event handlers. Swap the component and the layout carries on.
        </p>
      </div>

      <div className="mt-12 overflow-hidden rounded-lg border border-solid border-line bg-surface grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col border-0 border-b border-solid border-line lg:border-b-0 lg:border-r">
          <div
            role="group"
            aria-label="Node component"
            className="flex gap-6 border-0 border-b border-solid border-line px-5"
          >
            {(Object.keys(VARIANTS) as Variant[]).map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={variant === name}
                onClick={() => swap(name)}
                className="-mb-px cursor-pointer border-0 border-b-2 border-solid border-transparent bg-transparent px-0 py-3.5 text-[0.925rem] font-semibold text-muted hover:text-ink aria-pressed:border-accent aria-pressed:text-ink"
              >
                {name}
              </button>
            ))}
          </div>
          <div className="min-h-[19rem] flex-1 [&_.theme-code-block]:!mb-0 [&_.theme-code-block]:!rounded-none [&_.theme-code-block]:!border-0 [&_pre]:!bg-surface">
            <CodeBlock language="tsx">{VARIANTS[variant].code}</CodeBlock>
          </div>
        </div>
        <LiveGraph
          nodes={services as any}
          links={calls}
          charge={-240}
          linkLength={120}
          linkStrength={0.5}
          pull={0.18}
          nodeWidth={136}
          zoomable={false}
          graphProps={graphProps}
          className="h-[34rem] w-full lg:h-[31rem]"
          label="Sample service map with seven services"
        />
      </div>
    </section>
  );
}
