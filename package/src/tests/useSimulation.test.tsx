import { act, renderHook } from '@testing-library/react';
import { ReactNode } from 'react';
import { NodeType } from '../Graph';
import { SelectorsProvider } from '../hooks/useSelectorProvider';
import { useSimulation } from '../hooks/useSimulation';
import { createSimCapture, sampleGraph, Sim } from './testUtils';

type HookProps = {
  graph: { nodes: { id: string }[]; links: { source: number; target: number }[] };
  linkForce?: { strength: number; length: number };
  gravityForce?: { strength: number; center_x: number; center_y: number };
  chargeForce?: { strength: number };
  isNodeDraggable?: boolean;
  ambientAlphaTarget?: number;
  instantLayout?: boolean;
  onSimulationCreated?: (sim: Sim) => void;
};

const wrapper = ({ children }: { children: ReactNode }) => <SelectorsProvider>{children}</SelectorsProvider>;

const renderSimulation = (initialProps: HookProps) =>
  renderHook((props: HookProps) => useSimulation(props), { wrapper, initialProps });

describe('useSimulation()', () => {
  it('creates a simulation, reports it via onSimulationCreated and preserves user node ids', () => {
    const cap = createSimCapture();
    const { result } = renderSimulation({ graph: sampleGraph(), onSimulationCreated: cap.captureAndStop });

    expect(cap.sims).toHaveLength(1);
    expect(result.current.simulation).toBe(cap.current);
    expect(result.current.simulationNodes.map((n) => n.id)).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('resolves link endpoints to node objects even without a link force', () => {
    const cap = createSimCapture();
    const { result } = renderSimulation({ graph: sampleGraph(), onSimulationCreated: cap.captureAndStop });

    const [first, second] = result.current.simulationLinks;
    expect((first.source as NodeType).id).toBe('alpha');
    expect((first.target as NodeType).id).toBe('beta');
    expect((second.source as NodeType).id).toBe('beta');
    expect((second.target as NodeType).id).toBe('gamma');
  });

  it('does not recreate the simulation for a content-equal graph with a new identity', () => {
    const cap = createSimCapture();
    const { rerender } = renderSimulation({ graph: sampleGraph(), onSimulationCreated: cap.captureAndStop });

    rerender({ graph: sampleGraph(), onSimulationCreated: cap.captureAndStop });
    expect(cap.sims).toHaveLength(1);
  });

  it('stops the previous simulation when the graph changes', () => {
    const cap = createSimCapture();
    const { rerender } = renderSimulation({ graph: sampleGraph(), onSimulationCreated: cap.captureAndStop });

    const firstSim = cap.current;
    const stopSpy = jest.spyOn(firstSim, 'stop');
    rerender({
      graph: { nodes: [{ id: 'x' }, { id: 'y' }], links: [{ source: 0, target: 1 }] },
      onSimulationCreated: cap.captureAndStop,
    });

    expect(cap.sims).toHaveLength(2);
    expect(stopSpy).toHaveBeenCalled();
    expect(firstSim.on('tick')).toBeUndefined();
  });

  it('stops the simulation on unmount', () => {
    const cap = createSimCapture();
    const { unmount } = renderSimulation({ graph: sampleGraph(), onSimulationCreated: cap.captureAndStop });

    const stopSpy = jest.spyOn(cap.current, 'stop');
    unmount();
    expect(stopSpy).toHaveBeenCalled();
    expect(cap.current.on('tick')).toBeUndefined();
  });

  it('does not reheat when force props keep equal values but change identity', () => {
    const cap = createSimCapture();
    const graph = sampleGraph();
    const { rerender } = renderSimulation({
      graph,
      chargeForce: { strength: -10 },
      gravityForce: { strength: 0.05, center_x: 100, center_y: 100 },
      linkForce: { strength: 1, length: 200 },
      onSimulationCreated: cap.captureAndStop,
    });

    const sim = cap.current;
    act(() => {
      sim.stop();
      sim.alpha(0.12);
    });

    // fresh inline objects, same values — the classic consumer pattern
    rerender({
      graph,
      chargeForce: { strength: -10 },
      gravityForce: { strength: 0.05, center_x: 100, center_y: 100 },
      linkForce: { strength: 1, length: 200 },
      onSimulationCreated: cap.captureAndStop,
    });

    expect(sim.alpha()).toBeCloseTo(0.12);
    act(() => sim.stop());
  });

  it('reheats with alpha(1) and no lingering alphaTarget when a force value changes', () => {
    const cap = createSimCapture();
    const graph = sampleGraph();
    const { rerender } = renderSimulation({
      graph,
      chargeForce: { strength: -10 },
      onSimulationCreated: cap.captureAndStop,
    });

    const sim = cap.current;
    act(() => {
      sim.stop();
      sim.alpha(0.05);
    });

    rerender({ graph, chargeForce: { strength: -50 }, onSimulationCreated: cap.captureAndStop });

    expect(sim.alpha()).toBe(1);
    // the leak that froze physics after the first drag: alphaTarget must stay 0
    expect(sim.alphaTarget()).toBe(0);
    act(() => sim.stop());
  });

  it('removes a force when its prop is removed', () => {
    const cap = createSimCapture();
    const graph = sampleGraph();
    const { rerender } = renderSimulation({
      graph,
      chargeForce: { strength: -10 },
      onSimulationCreated: cap.captureAndStop,
    });

    const sim = cap.current;
    expect(sim.force('charge')).toBeDefined();
    rerender({ graph, onSimulationCreated: cap.captureAndStop });
    expect(sim.force('charge')).toBeUndefined();
    act(() => sim.stop());
  });

  it('rebuilds when links are class instances with different endpoints', () => {
    class Edge {
      constructor(public source: number, public target: number) {}
    }
    const cap = createSimCapture();
    const { nodes } = sampleGraph();
    const onSimulationCreated = cap.captureAndStop;
    const { rerender } = renderSimulation({ graph: { nodes, links: [new Edge(0, 1)] }, onSimulationCreated });

    rerender({ graph: { nodes, links: [new Edge(1, 2)] }, onSimulationCreated });
    expect(cap.sims).toHaveLength(2);
  });

  it('accepts null-prototype nodes', () => {
    const cap = createSimCapture();
    const node = Object.assign(Object.create(null), { id: 'a' });
    renderSimulation({ graph: { nodes: [node], links: [] }, onSimulationCreated: cap.captureAndStop });
    expect(cap.current.nodes()[0].id).toBe('a');
  });

  it('keeps forces registered through onSimulationCreated', () => {
    const custom = () => undefined;
    const names = ['charge', 'center', 'link'];
    const cap = createSimCapture();
    renderSimulation({
      graph: sampleGraph(),
      onSimulationCreated: (sim) => {
        cap.captureAndStop(sim);
        names.forEach((name) => sim.force(name, custom));
      },
    });

    names.forEach((name) => expect(cap.current.force(name)).toBe(custom));
  });

  it('keeps the position of nodes that survive a graph change', () => {
    const cap = createSimCapture();
    const { rerender } = renderSimulation({ graph: sampleGraph(), onSimulationCreated: cap.captureAndStop });
    Object.assign(cap.current.nodes()[2], { x: 320, y: 240 });

    // gamma moves from index 2 to index 0, delta is new
    rerender({
      graph: { nodes: [{ id: 'gamma' }, { id: 'delta' }], links: [] },
      onSimulationCreated: cap.captureAndStop,
    });

    expect(cap.sims).toHaveLength(2);
    expect(cap.current.nodes()[0]).toMatchObject({ id: 'gamma', index: 0, x: 320, y: 240 });
    expect(cap.current.nodes()[1]).toMatchObject({ id: 'delta', index: 1, x: 5, y: 0 });
  });

  it('lays the graph out up front with instantLayout, also after a force change', () => {
    const cap = createSimCapture();
    const graph = sampleGraph();
    const props = { graph, instantLayout: true, onSimulationCreated: cap.capture };
    const linkForce = { strength: 1, length: 100 };
    const { result, rerender } = renderSimulation({ ...props, linkForce });
    const sim = cap.current;
    const linkLength = () => {
      const [a, b] = result.current.simulationNodes;
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    expect(sim.alpha()).toBeLessThan(0.0011);
    expect(linkLength()).toBeCloseTo(100, 0);

    rerender({ ...props, linkForce: { strength: 1, length: 180 } });
    expect(cap.sims).toHaveLength(1);
    expect(sim.alpha()).toBeLessThan(0.0011);
    expect(linkLength()).toBeCloseTo(180, 0);
    act(() => {
      sim.stop();
    });
  });

  it('applies ambientAlphaTarget so the simulation keeps floating', () => {
    const cap = createSimCapture();
    renderSimulation({ graph: sampleGraph(), ambientAlphaTarget: 0.15, onSimulationCreated: cap.capture });

    const sim = cap.current;
    expect(sim.alphaTarget()).toBeCloseTo(0.15);
    act(() => sim.stop());
  });
});
