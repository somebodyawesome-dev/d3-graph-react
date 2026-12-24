/** The JSX a reader would write to get the forces currently on screen. */
export const forceJsx = (forces: {
  charge: number;
  length: number;
  strength: number;
  gravity: number;
}) =>
  [
    "<Graph",
    "  graph={data}",
    `  chargeForce={{ strength: ${forces.charge} }}`,
    `  linkForce={{ length: ${forces.length}, strength: ${forces.strength} }}`,
    "  gravityForce={{",
    `    strength: ${forces.gravity},`,
    "    center_x: 250,",
    "    center_y: 250,",
    "  }}",
    "/>",
  ].join("\n");
