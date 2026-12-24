import React from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";

interface GraphNode {
  id: number;
  name: string;
  type?: string;
  image?: string;
  size?: number;
  color?: string;
}

const CharacterNode = ({ node }: { node: GraphNode }) => {
  return (
    <div
      style={{
        width: 70,
        height: 70,
        borderRadius: "50%",
        overflow: "hidden",
        boxSizing: "border-box",
        border: "2px solid var(--dgr-surface)",
        backgroundColor: "var(--dgr-sunken)",
      }}
    >
      <img
        src={useBaseUrl(`/img/theoffice/${node.image}`)}
        alt={node.name}
        width={70}
        height={70}
        draggable={false}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    </div>
  );
};

export default CharacterNode;
