import { drag as d3Drag, D3DragEvent, SubjectPosition } from 'd3-drag';
import { Simulation, SimulationLinkDatum, forceCenter, forceLink, forceManyBody, forceSimulation } from 'd3-force';
import {
  createRef,
  DependencyList,
  EffectCallback,
  RefObject,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import { GraphType, Link, Node, NodeType } from '../Graph';
import { useAwesomeEffect } from '../useAwesomeEffect';
import { useSelectorsContext } from './useSelectorProvider';

// useLayoutEffect warns on the server
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// React re-runs layout effects when a Suspense boundary hides and shows the
// graph again. That must not reheat a settled layout, so only a real change of
// the deps cleans up and runs the effect.
function useSettledLayoutEffect(effect: EffectCallback, deps: DependencyList) {
  const last = useRef<{ deps: DependencyList; cleanup: ReturnType<EffectCallback> }>();
  useBrowserLayoutEffect(() => {
    if (last.current?.deps.every((dep, i) => dep === deps[i])) return;
    last.current?.cleanup?.();
    last.current = { deps, cleanup: effect() };
  }, deps);
}

export function useSimulation<N extends Node, L extends Link>({
  graph,
  linkForce,
  gravityForce,
  chargeForce,
  isNodeDraggable,
  ambientAlphaTarget = 0,
  instantLayout = false,
  onSimulationCreated,
}: {
  graph: GraphType<N, L>['graph'];
  linkForce?: { strength: number; length: number };
  gravityForce?: { strength: number; center_x: number; center_y: number };
  chargeForce?: { strength: number };
  isNodeDraggable?: boolean;
  ambientAlphaTarget?: number;
  instantLayout?: boolean;
  onSimulationCreated?: (simulation: Simulation<NodeType, SimulationLinkDatum<NodeType>>) => void;
}) {
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0);
  const { nodes, links } = graph;

  const [simulation, setSimulation] = useState<Simulation<NodeType, SimulationLinkDatum<NodeType>> | null>(null);
  const [simulationNodes, setSimulationNodes] = useState<NodeType[]>([]);
  const [simulationLinks, setSimulationLinks] = useState<SimulationLinkDatum<NodeType>[]>([]);
  // one ref per node, filled by the effect that creates the simulation
  const refHolder = useRef<RefObject<HTMLDivElement>[]>([]);
  const { current: nodeRefs } = refHolder;
  const { gSelector } = useSelectorsContext();

  // refs so inline callbacks/values from consumers don't re-trigger effects
  const ambientAlphaTargetRef = useRef(ambientAlphaTarget);
  ambientAlphaTargetRef.current = ambientAlphaTarget;
  const onSimulationCreatedRef = useRef(onSimulationCreated);
  onSimulationCreatedRef.current = onSimulationCreated;

  useAwesomeEffect(() => {
    // map inputs to simulation nodes
    // nodes that were already there stay where they are, new ones get
    // different coordinates to prevent explosion
    const previous = new Map(simulationNodes.map((node) => [node.id, node] as const));
    const simNodes: NodeType[] = nodes.map((node, index) => {
      const id = node.id ?? index;
      const { x, y } = previous.get(id) ?? { x: index * 5, y: 0 };
      return { index, id, x, y, vx: 0, vy: 0 };
    });
    setSimulationNodes(simNodes);
    // map inputs to simulation links, resolving endpoints to node objects
    // up-front so links render even when no link force is configured
    setSimulationLinks(
      links.map((val) => {
        return { ...val, source: simNodes[val.source] ?? val.source, target: simNodes[val.target] ?? val.target };
      }),
    );

    refHolder.current = nodes.map((_) => createRef<HTMLDivElement>());

    const sim = forceSimulation<NodeType, SimulationLinkDatum<NodeType>>()
      .nodes(simNodes)
      .on('tick', () => {
        // force re render of component because d3.js is not suited for react
        // and interanlly d3.js is changing states value every tick
        forceUpdate();
      });
    setSimulation(sim);
    onSimulationCreatedRef.current?.(sim);

    return () => {
      sim.on('tick', null);
      sim.stop();
    };
    // only what the simulation consumes: payload edits must not reset the layout,
    // and hashing whole payloads on every tick is too slow for large graphs
  }, [nodes.map((node) => node.id), links.map((link) => [link.source, link.target])]);

  // refs attach during the commit that rendered the new nodes; re-render once
  // so links can measure node dimensions even when the simulation is idle.
  // graph is a dep because a payload edit can resize nodes
  useEffect(() => {
    if (simulationNodes.length) forceUpdate();
  }, [simulationNodes, graph]);

  useEffect(() => {
    if (!simulation) return;
    simulation.alphaTarget(ambientAlphaTarget);
    if (ambientAlphaTarget > 0) simulation.restart();
  }, [simulation, ambientAlphaTarget]);

  useEffect(() => {
    if (!isNodeDraggable || !simulation || simulationNodes.length === 0) return;

    // direct children only: a custom NodeComponent may use the .node class too
    const selector = gSelector().selectChildren<SVGGElement, NodeType>('.node');

    function handleDragStart(ev: D3DragEvent<SVGGElement, NodeType, SubjectPosition>) {
      if (!ev.active) simulation!.alphaTarget(Math.max(0.3, ambientAlphaTargetRef.current)).restart();
    }

    function handleDragging(ev: D3DragEvent<SVGGElement, NodeType, SubjectPosition>, d: NodeType) {
      d.x = ev.x;
      d.y = ev.y;
      d.fx = ev.x;
      d.fy = ev.y;
    }

    function handleDragEnd(ev: D3DragEvent<SVGGElement, NodeType, SubjectPosition>, d: NodeType) {
      if (!ev.active) simulation!.alphaTarget(ambientAlphaTargetRef.current);
      d.fx = null;
      d.fy = null;
    }

    const dragBehavior = d3Drag<SVGGElement, NodeType>()
      .on('start', handleDragStart)
      .on('drag', handleDragging)
      .on('end', handleDragEnd);
    selector.data(simulationNodes).call(dragBehavior);

    return () => {
      selector.on('.drag', null);
    };
  }, [isNodeDraggable, gSelector, simulation, simulationNodes]);

  // primitive deps: consumers commonly pass inline force objects on every
  // render, so depending on object identity would re-run these every frame
  const chargeStrength = chargeForce?.strength;
  useSettledLayoutEffect(() => {
    if (!simulation) return;
    // never clear here: the force may have been set through onSimulationCreated
    if (chargeStrength === undefined) return;
    simulation.force('charge', forceManyBody().strength(chargeStrength));
    simulation.alpha(1).restart();
    return () => {
      simulation.force('charge', null);
    };
  }, [simulation, chargeStrength]);

  const gravityStrength = gravityForce?.strength;
  const gravityCenterX = gravityForce?.center_x;
  const gravityCenterY = gravityForce?.center_y;
  useSettledLayoutEffect(() => {
    if (!simulation) return;
    if (gravityStrength === undefined || gravityCenterX === undefined || gravityCenterY === undefined) return;
    simulation.force('center', forceCenter(gravityCenterX, gravityCenterY).strength(gravityStrength));
    simulation.alpha(1).restart();
    return () => {
      simulation.force('center', null);
    };
  }, [simulation, gravityStrength, gravityCenterX, gravityCenterY]);

  const linkStrength = linkForce?.strength;
  const linkLength = linkForce?.length;
  useSettledLayoutEffect(() => {
    if (!simulation) return;
    if (linkStrength === undefined || linkLength === undefined) return;
    simulation.force(
      'link',
      forceLink<NodeType, SimulationLinkDatum<NodeType>>()
        .id((d) => d.index)
        .strength(linkStrength)
        .distance(linkLength)
        // forceLink throws on endpoints that reference a missing node
        .links(simulationLinks.filter((l) => typeof l.source === 'object' && typeof l.target === 'object')),
    );
    simulation.alpha(1).restart();
    return () => {
      simulation.force('link', null);
    };
  }, [simulation, linkStrength, linkLength, simulationLinks]);

  // after the force effects and before the browser paints, so the first frame
  // already shows the settled graph
  useSettledLayoutEffect(() => {
    if (!instantLayout || !simulation) return;
    // d3's default cooling lasts 300 ticks
    simulation.tick(300);
    forceUpdate();
  }, [
    instantLayout,
    simulation,
    chargeStrength,
    gravityStrength,
    gravityCenterX,
    gravityCenterY,
    linkStrength,
    linkLength,
    simulationLinks,
  ]);

  return {
    simulation,
    simulationNodes,
    simulationLinks,
    nodeRefs,
  };
}
