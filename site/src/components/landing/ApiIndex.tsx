import React from "react";
import Link from "@docusaurus/Link";

const PROPS: [string, string, string][] = [
  ["graph", "Your nodes and links. The only required prop.", "graph"],
  ["NodeComponent", "Draws a node.", "NodeComponent"],
  ["LinkComponent", "Draws a link, with both endpoints at hand.", "LinkComponent"],
  ["chargeForce", "Pushes nodes apart, or together.", "chargeForce"],
  ["linkForce", "Holds linked nodes at a distance.", "linkForce"],
  ["gravityForce", "Keeps the graph centered.", "gravityForce"],
  ["zoomScale", "Limits how far readers can zoom.", "zoomScale"],
  ["onZoom", "Runs on every zoom and pan.", "zoomScale#listening-to-zoom-events"],
  ["isNodeDraggable", "Turns dragging on or off.", "overview#isnodedraggable"],
  ["ambientAlphaTarget", "Keeps the graph gently moving.", "ambientAlphaTarget"],
  ["instantLayout", "Shows the graph already settled.", "overview#instantlayout"],
  ["onSimulationCreated", "Hands you the d3-force simulation.", "onSimulationCreated"],
  ["svgClassName", "Styles the SVG. The container has its own.", "overview#styling-hooks"],
];

const FACTS: [string, string][] = [
  ["Size", "25 KB gzipped, D3 included"],
  ["React", "18.2 or later"],
  ["TypeScript", "Generic over your node and link types"],
  ["License", "MIT"],
];

export default function ApiIndex() {
  return (
    <section className="mx-auto max-w-[1440px] px-6 lg:px-10 py-20 lg:py-32">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <div>
          <h2 className="dgr-h2">One component. This is the whole API.</h2>
          <dl className="mt-9 grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 text-[0.95rem]">
            {FACTS.map(([term, value]) => (
              <React.Fragment key={term}>
                <dt className="text-muted">{term}</dt>
                <dd className="m-0 font-medium">{value}</dd>
              </React.Fragment>
            ))}
          </dl>
        </div>
        <ul className="m-0 grid list-none gap-x-10 border-0 border-t border-solid border-line-strong p-0 sm:grid-cols-2">
          {PROPS.map(([name, text, to]) => (
            <li key={name} className="border-0 border-b border-solid border-line">
              <Link
                to={`/docs/Props/${to}`}
                className="group block py-4 text-ink hover:text-ink hover:no-underline"
              >
                <span className="font-mono text-[0.9rem] font-medium group-hover:text-accent">
                  {name}
                </span>
                <span className="mt-1 block text-[0.95rem] text-muted">{text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
