import type { DependencyEdge, DependencyKind, DependencyConstraint } from "./types.js";

let edgeCounter = 0;

/** Generate a unique edge id. */
export function generateEdgeId(from: string, to: string): string {
  edgeCounter += 1;
  return `edge:${from}->${to}:${edgeCounter}`;
}

/** Reset edge counter (for testing). */
export function resetEdgeCounter(): void {
  edgeCounter = 0;
}

/** Create a dependency edge. */
export function createEdge(
  from: string,
  to: string,
  kind: DependencyKind,
  options?: {
    id?: string;
    constraint?: DependencyConstraint;
    optional?: boolean;
  },
): DependencyEdge {
  const edge: DependencyEdge = {
    id: options?.id ?? generateEdgeId(from, to),
    from,
    to,
    kind,
  };
  if (options?.constraint !== undefined) edge.constraint = options.constraint;
  if (options?.optional !== undefined) edge.optional = options.optional;
  return edge;
}

/** Check if an edge is a development dependency. */
export function isDevelopmentEdge(edge: DependencyEdge): boolean {
  return edge.kind === "development";
}

/** Check if an edge is optional. */
export function isOptionalEdge(edge: DependencyEdge): boolean {
  return edge.optional === true || edge.kind === "optional";
}
