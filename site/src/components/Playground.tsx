import React, { useEffect, useMemo, useRef, useState } from "react";
import CodeBlock from "@theme/CodeBlock";
import { Graph } from "d3-graph-react";
import { forceCollide, forceX, forceY } from "d3-force";
import { characters, relationships, COLORS } from "../examples/theoffice/theoffice";
import {
  nodes as departmentNodes,
  links as departmentLinks,
  DepartmentNode,
} from "../examples/department";
import CharacterNode from "../examples/theoffice/CharacterNode";
import { Slider, Toggle } from "./demos/DemoShell";
import { useScrollSafeGestures } from "./landing/LiveGraph";
import { forceJsx } from "./forceJsx";

const CustomLink = ({ sourceNode, sourceNodeRef, targetNode, targetNodeRef, link }: any) => {
  if (!sourceNode || !targetNode || !sourceNodeRef?.current || !targetNodeRef?.current) return null;

  const { offsetWidth: sw, offsetHeight: sh } = sourceNodeRef.current;
  const { offsetWidth: tw, offsetHeight: th } = targetNodeRef.current;

  const d = `M ${sourceNode.x + sw / 2},${sourceNode.y + sh / 2}
          L ${targetNode.x + tw / 2} ${targetNode.y + th / 2}`;

  return (
    <g fill="none">
      <title>{link.label}</title>
      <path d={d} stroke={link.color} strokeWidth={2} />
      {/* a 2px line is too thin to hover */}
      <path d={d} stroke="transparent" strokeWidth={14} />
    </g>
  );
};

// tuned per dataset: character portraits are 70px circles, department
// bubbles go up to ~180px wide
const DATASET_TUNING = {
  theoffice: {
    linkLength: 50,
    linkStrength: 1,
    gravityStrength: 0.1,
    chargeStrength: -250,
    collideRadius: 45,
    centerPull: 0.15,
  },
  department: {
    linkLength: 190,
    linkStrength: 0.8,
    gravityStrength: 0.1,
    chargeStrength: -300,
    collideRadius: 85,
    centerPull: 0.06,
  },
} as const;

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="!mb-3 !mt-7 !text-[0.95rem] font-semibold !tracking-normal text-ink first:!mt-0">
    {children}
  </h2>
);

function Playground() {
  const [selectedExample, setSelectedExample] = useState<keyof typeof DATASET_TUNING>("theoffice");
  const [zoomMin, setZoomMin] = useState(0.5);
  const [zoomMax, setZoomMax] = useState(8);
  const [draggable, setDraggable] = useState(true);
  const [linkLength, setLinkLength] = useState<number>(DATASET_TUNING.theoffice.linkLength);
  const [linkStrength, setLinkStrength] = useState<number>(DATASET_TUNING.theoffice.linkStrength);
  const [gravityStrength, setGravityStrength] = useState<number>(
    DATASET_TUNING.theoffice.gravityStrength
  );
  const [chargeStrength, setChargeStrength] = useState<number>(
    DATASET_TUNING.theoffice.chargeStrength
  );

  const switchExample = (value: keyof typeof DATASET_TUNING) => {
    setSelectedExample(value);
    const tuning = DATASET_TUNING[value];
    setLinkLength(tuning.linkLength);
    setLinkStrength(tuning.linkStrength);
    setGravityStrength(tuning.gravityStrength);
    setChargeStrength(tuning.chargeStrength);
  };

  // keep the gravity center in the middle of the viewport at any size
  const viewportRef = useRef<HTMLDivElement>(null);
  const [center, setCenter] = useState<[number, number] | null>(null);
  const centerRef = useRef(center);
  centerRef.current = center;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => setCenter([el.clientWidth / 2 - 35, el.clientHeight / 2 - 35]);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useScrollSafeGestures(viewportRef);

  const indexedCharacters = useMemo(
    () => characters.map((char, index) => ({ ...char, index })),
    []
  );

  const indexedRelationships = useMemo(
    () =>
      relationships
        .map((relation) => {
          const sourceIndex = characters.findIndex((c) => c.id === relation.source);
          const targetIndex = characters.findIndex((c) => c.id === relation.target);
          if (sourceIndex === -1 || targetIndex === -1) return null;
          return {
            source: sourceIndex,
            target: targetIndex,
            color: relation.color,
            label: `${characters[sourceIndex].name} and ${characters[targetIndex].name}: ${relation.label}`,
          };
        })
        .filter(Boolean),
    []
  );

  const example = useMemo(() => {
    if (selectedExample === "department") {
      return {
        graph: {
          nodes: departmentNodes.map((node) => ({ ...node, image: "" })),
          links: departmentLinks,
        },
        NodeComponent: DepartmentNode,
        LinkComponent: undefined,
      };
    }
    return {
      graph: { nodes: indexedCharacters, links: indexedRelationships },
      NodeComponent: CharacterNode,
      LinkComponent: CustomLink,
    };
  }, [selectedExample, indexedCharacters, indexedRelationships]);

  return (
    <>
      <div className="my-6 flex flex-col overflow-hidden rounded-lg border border-solid border-line bg-surface lg:flex-row">
        {/* Controls panel */}
        <div className="flex flex-col border-0 border-b border-solid border-line px-5 py-5 lg:w-80 lg:shrink-0 lg:border-b-0 lg:border-r">
          <SectionTitle>Dataset</SectionTitle>
          <select
            aria-label="Dataset"
            className="w-full cursor-pointer rounded-md border border-solid border-line-strong bg-page px-3 py-2.5 text-[0.925rem] text-ink"
            value={selectedExample}
            onChange={(e) => switchExample(e.target.value as keyof typeof DATASET_TUNING)}
          >
            <option value="theoffice">Relationships in The Office</option>
            <option value="department">Agile organization</option>
          </select>

          <SectionTitle>Interaction</SectionTitle>
          <Toggle label="Draggable nodes" checked={draggable} onChange={setDraggable} />

          <SectionTitle>Zoom</SectionTitle>
          <div className="flex flex-col gap-4">
            <Slider
              label="Minimum"
              value={zoomMin}
              min={0.1}
              max={1}
              step={0.1}
              onChange={setZoomMin}
            />
            <Slider
              label="Maximum"
              value={zoomMax}
              min={1}
              max={12}
              step={0.5}
              onChange={setZoomMax}
            />
          </div>

          <SectionTitle>Forces</SectionTitle>
          <div className="flex flex-col gap-4">
            <Slider
              label="Link length"
              value={linkLength}
              min={30}
              max={400}
              step={10}
              onChange={setLinkLength}
            />
            <Slider
              label="Link strength"
              value={linkStrength}
              min={0}
              max={2}
              step={0.1}
              onChange={setLinkStrength}
            />
            <Slider
              label="Gravity"
              value={gravityStrength}
              min={0}
              max={0.3}
              step={0.01}
              onChange={setGravityStrength}
            />
            <Slider
              label="Charge"
              value={chargeStrength}
              min={-500}
              max={50}
              step={10}
              onChange={setChargeStrength}
            />
          </div>

          {selectedExample === "theoffice" && (
            <>
              <SectionTitle>Legend</SectionTitle>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {Object.entries(COLORS).map(([label, color]) => (
                  <li key={label} className="flex items-center gap-2 text-sm text-ink">
                    <span
                      className="inline-block h-3 w-3 rounded-sm"
                      style={{ backgroundColor: color }}
                    />
                    {label}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Graph viewport */}
        <div ref={viewportRef} className="flex h-[70dvh] w-full">
          {center && (
            <Graph
              key={selectedExample}
              containerId="playground-graph"
              graph={example.graph}
              isNodeDraggable={draggable}
              linkForce={{ length: linkLength, strength: linkStrength }}
              zoomScale={[zoomMin, zoomMax]}
              gravityForce={{ center_x: center[0], center_y: center[1], strength: gravityStrength }}
              chargeForce={{ strength: chargeStrength }}
              NodeComponent={example.NodeComponent}
              LinkComponent={example.LinkComponent}
              onSimulationCreated={(simulation) => {
                const [cx, cy] = centerRef.current!;
                const tuning = DATASET_TUNING[selectedExample];
                // keep nodes from overlapping — the props don't expose a
                // collision force, so register it on the raw simulation
                simulation.force("collide", forceCollide(tuning.collideRadius) as any);
                // gravityForce (forceCenter) only recenters the mean, so charge
                // would push the disconnected clusters offscreen; forceX/forceY
                // actually pull every node back toward the middle
                simulation.force("x", forceX(cx).strength(tuning.centerPull) as any);
                simulation.force("y", forceY(cy).strength(tuning.centerPull) as any);
                // scatter initial positions in a spiral around the center so the
                // graph doesn't fly in from the top-left corner
                const simNodes = simulation.nodes();
                simNodes.forEach((node: any, index: number) => {
                  const angle = index * 2.4; // golden angle, evenly fills the disc
                  const radius = 30 + 26 * Math.sqrt(index);
                  node.x = cx + Math.cos(angle) * radius;
                  node.y = cy + Math.sin(angle) * radius;
                });
              }}
            />
          )}
        </div>
      </div>
      <p className="text-sm text-muted">
        Drag a node to move it. Ctrl or ⌘ + scroll, or two fingers, to zoom.
        {selectedExample === "theoffice" && " Hover a line to read the relationship."}
      </p>
      <h2>Your settings as props</h2>
      <CodeBlock language="tsx">
        {forceJsx({
          charge: chargeStrength,
          length: linkLength,
          strength: linkStrength,
          gravity: gravityStrength,
        })}
      </CodeBlock>
    </>
  );
}

export default Playground;
