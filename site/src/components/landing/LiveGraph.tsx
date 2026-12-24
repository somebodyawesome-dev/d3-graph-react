import React, { RefObject, useEffect, useMemo, useRef, useState } from "react";
import { Graph } from "d3-graph-react";
import { forceX, forceY } from "d3-force";

export type LiveNode = {
  id: number;
  label?: string;
  /** draws the dot in the second data color */
  alt?: boolean;
};

export type LiveLink = { source: number; target: number };

const GraphNode = ({ node }: { node: LiveNode }) => (
  <div className={`dgr-node ${node.alt ? "dgr-node--alt" : ""}`}>
    <span className="dgr-node__dot" />
    {node.label}
  </div>
);

/**
 * d3-zoom captures every wheel and touch, which traps page scrolling inside an
 * embedded graph. Only let a gesture through when it is clearly meant for the
 * graph: ctrl/⌘ + wheel, two fingers, or a finger on a node.
 */
export function useScrollSafeGestures(ref: RefObject<HTMLElement>, zoomable = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (!zoomable || !(event.ctrlKey || event.metaKey)) event.stopPropagation();
    };
    const onTouchStart = (event: TouchEvent) => {
      const onNode = (event.target as Element).closest(".node");
      if (!onNode && (!zoomable || event.touches.length < 2)) event.stopPropagation();
    };
    const options = { capture: true, passive: true };
    el.addEventListener("wheel", onWheel, options);
    el.addEventListener("touchstart", onTouchStart, options);
    return () => {
      el.removeEventListener("wheel", onWheel, options);
      el.removeEventListener("touchstart", onTouchStart, options);
    };
  }, [ref, zoomable]);
}

const GraphLink = ({
  sourceNode,
  sourceNodeRef,
  targetNode,
  targetNodeRef,
}: any) => {
  if (
    !sourceNode ||
    !targetNode ||
    !sourceNodeRef?.current ||
    !targetNodeRef?.current
  )
    return null;
  const { offsetWidth: sw, offsetHeight: sh } = sourceNodeRef.current;
  const { offsetWidth: tw, offsetHeight: th } = targetNodeRef.current;
  return (
    <line
      x1={sourceNode.x + sw / 2}
      y1={sourceNode.y + sh / 2}
      x2={targetNode.x + tw / 2}
      y2={targetNode.y + th / 2}
      stroke="var(--dgr-edge)"
      strokeWidth={1.25}
    />
  );
};

type LiveGraphProps = {
  nodes: LiveNode[];
  links: LiveLink[];
  className?: string;
  charge?: number;
  linkLength?: number;
  linkStrength?: number;
  gravityStrength?: number;
  ambient?: number;
  /** Pulls every node toward the center, so unlinked nodes stay in view. */
  pull?: number;
  /** Horizontal center as a fraction of the width, to leave room for text. */
  centerX?: number;
  /** Rendered node width: positions are top-left corners, so centering needs it. */
  nodeWidth?: number;
  zoomable?: boolean;
  /** Accessible summary of what the graph shows. */
  label?: string;
  /** Extra props forwarded verbatim to <Graph /> — memoize object values. */
  graphProps?: Record<string, any>;
};

/**
 * Self-measuring live graph: keeps the simulation's gravity centered on the
 * container regardless of its rendered size, and only mounts the graph once it
 * scrolls into view, so the layout settles in front of the reader.
 */
export default function LiveGraph({
  nodes,
  links,
  className,
  charge = -120,
  linkLength = 110,
  linkStrength = 0.6,
  gravityStrength = 0.07,
  ambient = 0,
  pull = 0,
  centerX = 0.5,
  nodeWidth = 70,
  zoomable = true,
  label,
  graphProps,
}: LiveGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [center, setCenter] = useState<[number, number] | null>(null);
  const centerRef = useRef(center);
  centerRef.current = center;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const resize = new ResizeObserver(() =>
      setCenter([el.clientWidth * centerX - nodeWidth / 2, el.clientHeight / 2])
    );
    const reveal = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        reveal.disconnect();
        resize.observe(el);
      },
      { threshold: 0.15 }
    );
    reveal.observe(el);
    return () => {
      reveal.disconnect();
      resize.disconnect();
    };
  }, [centerX, nodeWidth]);

  useScrollSafeGestures(containerRef, zoomable);

  const { onSimulationCreated: userOnSimulationCreated, ...restGraphProps } =
    graphProps ?? {};

  const simulationRef = useRef<any>(null);
  useEffect(() => {
    const simulation = simulationRef.current;
    if (!simulation || !center || !pull) return;
    // pull harder along the short side, so the layout takes the container's shape
    const halfWidth = Math.max(1, Math.min(center[0], center[0] / centerX - center[0]));
    const ratio = Math.min(2.5, Math.max(0.5, center[1] / halfWidth));
    simulation.force("x", forceX(center[0]).strength(pull * ratio));
    simulation.force("y", forceY(center[1]).strength(pull / ratio));
    simulation.alpha(1).restart();
  }, [center, centerX, pull]);

  // the library seeds nodes near the origin; scatter them around the
  // container center instead so the graph never flies in from a corner
  const handleSimulationCreated = useMemo(
    () => (simulation: any) => {
      simulationRef.current = simulation;
      const [cx, cy] = centerRef.current ?? [0, 0];
      const simNodes = simulation.nodes();
      simNodes.forEach((node: any, index: number) => {
        const angle = (index / Math.max(simNodes.length, 1)) * 2 * Math.PI;
        const radius = 80 + (index % 4) * 55;
        node.x = cx + Math.cos(angle) * radius;
        node.y = cy + Math.sin(angle) * radius;
      });
      userOnSimulationCreated?.(simulation);
    },
    [userOnSimulationCreated]
  );

  const graph = useMemo(() => ({ nodes, links }), [nodes, links]);
  const gravity = useMemo(
    () =>
      center
        ? { strength: gravityStrength, center_x: center[0], center_y: center[1] }
        : undefined,
    [center?.[0], center?.[1], gravityStrength]
  );
  const chargeForce = useMemo(() => ({ strength: charge }), [charge]);
  const linkForce = useMemo(
    () => ({ strength: linkStrength, length: linkLength }),
    [linkLength, linkStrength]
  );

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ display: "flex" }}
      role={label ? "group" : undefined}
      aria-label={label}
    >
      {gravity && (
        <Graph
          graph={graph}
          NodeComponent={GraphNode}
          LinkComponent={GraphLink}
          chargeForce={chargeForce}
          linkForce={linkForce}
          gravityForce={gravity}
          ambientAlphaTarget={ambient}
          zoomScale={[0.4, 4]}
          onSimulationCreated={handleSimulationCreated}
          {...restGraphProps}
        />
      )}
    </div>
  );
}
