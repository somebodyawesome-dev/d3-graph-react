import { forwardRef, ReactNode } from 'react';
import { Node, NodeComponentType, NodeType } from '../Graph';

export const NodeRenderer = <N extends Node>({
  nodes,
  simNodes,
  nodeRefs,
  NodeComponent,
}: {
  nodes: N[];
  simNodes: NodeType[];
  nodeRefs: React.RefObject<HTMLDivElement>[];
  NodeComponent?: NodeComponentType<N>;
}) => (
  <>
    {simNodes.map((val, index) => {
      const node = nodes[val.index];
      // simulation state lags one render behind a graph that just shrank
      if (!node) return null;
      return (
        <ForignObjectWrapper key={`node-${index}`} ref={nodeRefs[index]} node={val}>
          {NodeComponent && <NodeComponent node={node} />}
        </ForignObjectWrapper>
      );
    })}
  </>
);
const ForignObjectWrapper = forwardRef<HTMLDivElement, { children?: ReactNode; node: NodeType }>(
  ({ children, node: { x, y } }, ref) => {
    return (
      <g
        className="node"
        // cx={85} cy={32}
        transform={`translate(${x},${y})`}
      >
        {/* browsers skip painting a 0x0 foreignObject; the content overflows this 1px box */}
        <foreignObject x="0" y="0" width={1} height={1} style={{ overflow: 'visible' }}>
          <div className="d3gr-w-min d3gr-flex" ref={ref}>
            {children ?? <DefaultNodeComponent name="Node" />}
          </div>
        </foreignObject>
      </g>
    );
  },
);
const DefaultNodeComponent = (params: { name: string }) => {
  const { name } = params;
  return (
    <div className="d3gr-box-border d3gr-bg-white d3gr-border-4 d3gr-border-solid d3gr-border-gray-300 d3gr-rounded-xl d3gr-px-2 d3gr-min-w-[100px] d3gr-min-h-[50px] d3gr-flex d3gr-justify-center d3gr-items-center">
      <h1 className="d3gr-m-0 d3gr-font-bold d3gr-text-gray-600 d3gr-text-sm d3gr-text-center">{name}</h1>
    </div>
  );
};
