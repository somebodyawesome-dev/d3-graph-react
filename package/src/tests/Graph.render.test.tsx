import { act, render } from '@testing-library/react';
import { Suspense } from 'react';
import { Graph, LinkComponentType, NodeComponentType } from '../Graph';
import { createSimCapture, sampleGraph, tickSim } from './testUtils';

describe('<Graph /> rendering', () => {
  it('renders one .node group per node', () => {
    const cap = createSimCapture();
    const { container } = render(<Graph graph={sampleGraph()} onSimulationCreated={cap.captureAndStop} />);
    expect(container.querySelectorAll('.node')).toHaveLength(3);
  });

  it('gives nodes a non-empty foreignObject, since browsers do not paint a 0x0 one', () => {
    const { container } = render(<Graph graph={{ nodes: [{ id: 'a' }], links: [] }} />);
    const box = container.querySelector('foreignObject')!;
    expect(Number(box.getAttribute('width'))).toBeGreaterThan(0);
    expect(Number(box.getAttribute('height'))).toBeGreaterThan(0);
    expect(box).toHaveStyle({ overflow: 'visible' });
  });

  it('renders default links even when no linkForce is configured', () => {
    const cap = createSimCapture();
    const { container } = render(<Graph graph={sampleGraph()} onSimulationCreated={cap.captureAndStop} />);

    const links = container.querySelectorAll('path.link');
    expect(links).toHaveLength(2);
    links.forEach((path) => {
      const d = path.getAttribute('d');
      expect(d).toBeTruthy();
      expect(d).not.toContain('NaN');
      expect(d).not.toContain('undefined');
    });
  });

  it('renders default links when a linkForce is configured', () => {
    const cap = createSimCapture();
    const { container } = render(
      <Graph graph={sampleGraph()} linkForce={{ strength: 1, length: 100 }} onSimulationCreated={cap.capture} />,
    );
    act(() => cap.current.stop());

    expect(container.querySelectorAll('path.link')).toHaveLength(2);
  });

  it('skips links that reference missing nodes instead of crashing', () => {
    const cap = createSimCapture();
    const graph = {
      nodes: [{ id: 'a' }, { id: 'b' }],
      links: [
        { source: 0, target: 1 },
        { source: 0, target: 99 },
      ],
    };
    const { container } = render(<Graph graph={graph} onSimulationCreated={cap.captureAndStop} />);
    expect(container.querySelectorAll('path.link')).toHaveLength(1);
  });

  it('skips links that reference missing nodes when a linkForce is configured', () => {
    const cap = createSimCapture();
    const graph = {
      nodes: [{ id: 'a' }, { id: 'b' }],
      links: [
        { source: 0, target: 99 },
        { source: 0, target: 1 },
      ],
    };
    const { container } = render(
      <Graph graph={graph} linkForce={{ strength: 1, length: 100 }} onSimulationCreated={cap.captureAndStop} />,
    );
    act(() => cap.current.stop());
    expect(container.querySelectorAll('path.link')).toHaveLength(1);
  });

  it('never hands undefined data to custom components when the graph shrinks', () => {
    const cap = createSimCapture();
    const NodeComponent: NodeComponentType<{ id: string }> = ({ node }) => <span className="label">{node.id}</span>;
    const LinkComponent: LinkComponentType<{ source: number; target: number }> = ({ link }) => (
      <path className="custom-link" data-source={link.source} />
    );
    const props = { NodeComponent, LinkComponent, onSimulationCreated: cap.captureAndStop };
    const { container, rerender } = render(<Graph graph={sampleGraph()} {...props} />);

    rerender(<Graph graph={{ nodes: [{ id: 'alpha' }], links: [] }} {...props} />);
    expect(container.querySelectorAll('.label')).toHaveLength(1);
    expect(container.querySelectorAll('.custom-link')).toHaveLength(0);
  });

  it('shows payload edits without resetting the layout', () => {
    const cap = createSimCapture();
    const graph = (label: string) => ({ nodes: [{ id: 'a', label }], links: [] });
    const NodeComponent: NodeComponentType<{ id: string; label: string }> = ({ node }) => <b>{node.label}</b>;
    const props = { NodeComponent, onSimulationCreated: cap.captureAndStop };
    const { container, rerender } = render(<Graph graph={graph('old')} {...props} />);

    rerender(<Graph graph={graph('new')} {...props} />);
    expect(container.querySelector('b')!.textContent).toBe('new');
    expect(cap.sims).toHaveLength(1);
  });

  it('uses a per-instance marker id referenced by the default links', () => {
    const cap = createSimCapture();
    const { container } = render(<Graph graph={sampleGraph()} onSimulationCreated={cap.captureAndStop} />);

    const marker = container.querySelector('marker')!;
    expect(marker.id).toBeTruthy();
    const link = container.querySelector('path.link')!;
    expect(link.getAttribute('marker-end')).toBe(`url(#${marker.id})`);
  });

  it('passes user data to custom node and link components', () => {
    const cap = createSimCapture();
    type N = { id: string; label: string };
    const graph = {
      nodes: [
        { id: 'a', label: 'Node A' },
        { id: 'b', label: 'Node B' },
      ],
      links: [{ source: 0, target: 1 }],
    };
    const NodeComponent: NodeComponentType<N> = ({ node }) => <span data-testid={`node-${node.id}`}>{node.label}</span>;
    const linkSpy = jest.fn((_props: any) => null);

    const { getByTestId } = render(
      <Graph
        graph={graph}
        NodeComponent={NodeComponent}
        LinkComponent={linkSpy as unknown as LinkComponentType<{ source: number; target: number }>}
        onSimulationCreated={cap.captureAndStop}
      />,
    );

    expect(getByTestId('node-a').textContent).toBe('Node A');
    expect(getByTestId('node-b').textContent).toBe('Node B');
    expect(linkSpy).toHaveBeenCalled();
    const props = linkSpy.mock.calls[0][0] as any;
    expect(props.sourceNode.id).toBe('a');
    expect(props.targetNode.id).toBe('b');
    expect(props.link).toEqual(graph.links[0]);
  });

  it('moves node positions when the simulation ticks', () => {
    const cap = createSimCapture();
    const { container } = render(
      <Graph graph={sampleGraph()} chargeForce={{ strength: -50 }} onSimulationCreated={cap.capture} />,
    );
    act(() => cap.current.stop());

    const node = container.querySelectorAll('.node')[0];
    const before = node.getAttribute('transform');
    tickSim(cap.current, 50);
    expect(node.getAttribute('transform')).not.toBe(before);
    expect(node.getAttribute('transform')).not.toContain('NaN');
  });

  it('commits the new positions when two ticks land in one React batch', () => {
    const cap = createSimCapture();
    const { container } = render(<Graph graph={sampleGraph()} onSimulationCreated={cap.captureAndStop} />);

    const tick = cap.current.on('tick') as () => void;
    cap.current.nodes()[0].x = 77;
    act(() => {
      tick();
      tick();
    });
    expect(container.querySelector('.node')!.getAttribute('transform')).toBe('translate(77,0)');
  });

  it('leaves a settled layout alone when its Suspense boundary hides and shows it', async () => {
    const cap = createSimCapture();
    const graph = sampleGraph();
    let release = () => undefined as void;
    const pending = new Promise<void>((resolve) => (release = resolve));
    let ready = false;
    const Panel = () => {
      if (!ready) throw pending;
      return null;
    };
    const app = (open: boolean) => (
      <Suspense fallback="loading">
        <Graph
          graph={graph}
          chargeForce={{ strength: -50 }}
          linkForce={{ strength: 1, length: 100 }}
          gravityForce={{ strength: 0.1, center_x: 0, center_y: 0 }}
          onSimulationCreated={cap.capture}
        />
        {open && <Panel />}
      </Suspense>
    );
    const { rerender, container } = render(app(false));
    const sim = cap.current;
    const forces = () => ['charge', 'link', 'center'].map((name) => sim.force(name));
    act(() => {
      sim.stop().alpha(0.001);
    });
    const before = forces();

    rerender(app(true));
    expect(container).toHaveTextContent('loading');
    expect(forces()).toEqual(before);

    await act(async () => {
      ready = true;
      release();
      await pending;
    });
    expect(container).not.toHaveTextContent('loading');
    expect(cap.sims).toHaveLength(1);
    forces().forEach((force, i) => expect(force).toBe(before[i]));
    expect(sim.alpha()).toBe(0.001);
  });

  it('keeps rendering and ticking after the graph prop is replaced', () => {
    const cap = createSimCapture();
    const { container, rerender } = render(<Graph graph={sampleGraph()} onSimulationCreated={cap.captureAndStop} />);

    rerender(
      <Graph
        graph={{ nodes: [{ id: 'x' }, { id: 'y' }], links: [{ source: 0, target: 1 }] }}
        onSimulationCreated={cap.captureAndStop}
      />,
    );

    expect(cap.sims).toHaveLength(2);
    expect(container.querySelectorAll('.node')).toHaveLength(2);
    expect(container.querySelectorAll('path.link')).toHaveLength(1);
    tickSim(cap.current, 10);
    expect(container.querySelectorAll('.node')[0].getAttribute('transform')).not.toContain('NaN');
  });
});
