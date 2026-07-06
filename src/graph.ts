import { createEdge } from "./edge.js";
import { createNode } from "./node.js";
import type {
  AddDependencyInput,
  CreateGraphOptions,
  CycleDetectionResult,
  DependencyGraph,
  DependencyNode,
} from "./types.js";

let graphCounter = 0;

/** Generate a unique graph id. */
function generateGraphId(): string {
  graphCounter += 1;
  return `graph:${graphCounter}`;
}

/** Reset graph counter (for testing). */
export function resetGraphCounter(): void {
  graphCounter = 0;
}

/** Create an empty dependency graph. */
export function createDependencyGraph(options?: CreateGraphOptions): DependencyGraph {
  return {
    id: options?.id ?? generateGraphId(),
    nodes: new Map(),
    edges: new Map(),
    outgoing: new Map(),
    incoming: new Map(),
    createdAt: new Date().toISOString(),
    ...(options?.metadata !== undefined ? { metadata: options.metadata } : {}),
  };
}

/** Add or update a node in the graph. */
export function addNode(graph: DependencyGraph, node: DependencyNode): void {
  graph.nodes.set(node.id, node);
  if (!graph.outgoing.has(node.id)) {
    graph.outgoing.set(node.id, new Set());
  }
  if (!graph.incoming.has(node.id)) {
    graph.incoming.set(node.id, new Set());
  }
}

/** Add a dependency edge to the graph, creating nodes as needed. */
export function addDependency(graph: DependencyGraph, input: AddDependencyInput): string {
  const fromNode = createNode(input.from.id, input.from.name, buildNodeOptions(input.from));
  const toNode = createNode(input.to.id, input.to.name, buildNodeOptions(input.to));

  addNode(graph, fromNode);
  addNode(graph, toNode);

  const edge = createEdge(input.from.id, input.to.id, input.kind, buildEdgeOptions(input));

  graph.edges.set(edge.id, edge);

  const outgoing = graph.outgoing.get(input.from.id)!;
  outgoing.add(edge.id);

  const incoming = graph.incoming.get(input.to.id)!;
  incoming.add(edge.id);

  return edge.id;
}

/** Remove a dependency edge by id. Returns true if the edge was removed. */
export function removeDependency(graph: DependencyGraph, edgeId: string): boolean {
  const edge = graph.edges.get(edgeId);
  if (!edge) return false;

  graph.edges.delete(edgeId);

  const outgoing = graph.outgoing.get(edge.from);
  if (outgoing) outgoing.delete(edgeId);

  const incoming = graph.incoming.get(edge.to);
  if (incoming) incoming.delete(edgeId);

  return true;
}

/** Get all edges leaving a node (direct dependencies). */
export function getDirectDependencies(
  graph: DependencyGraph,
  nodeId: string,
): string[] {
  const edgeIds = graph.outgoing.get(nodeId);
  if (!edgeIds) return [];
  return Array.from(edgeIds);
}

/** Get all edges arriving at a node (reverse dependencies / dependents). */
export function getReverseDependencies(
  graph: DependencyGraph,
  nodeId: string,
): string[] {
  const edgeIds = graph.incoming.get(nodeId);
  if (!edgeIds) return [];
  return Array.from(edgeIds);
}

/** Get dependency depth from a root node using BFS. Returns -1 if node not found. */
export function getDependencyDepth(
  graph: DependencyGraph,
  rootId: string,
  targetId: string,
): number {
  if (!graph.nodes.has(rootId) || !graph.nodes.has(targetId)) return -1;
  if (rootId === targetId) return 0;

  const visited = new Set<string>();
  const queue: Array<{ id: string; depth: number }> = [{ id: rootId, depth: 0 }];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current.id)) continue;
    visited.add(current.id);

    const edgeIds = graph.outgoing.get(current.id);
    if (!edgeIds) continue;

    for (const edgeId of edgeIds) {
      const edge = graph.edges.get(edgeId);
      if (!edge) continue;
      const nextDepth = current.depth + 1;
      if (edge.to === targetId) return nextDepth;
      queue.push({ id: edge.to, depth: nextDepth });
    }
  }

  return -1;
}

/** Calculate maximum depth from all root nodes (nodes with no incoming edges). */
export function getMaxDepth(graph: DependencyGraph): number {
  const roots = findRootNodes(graph);
  if (roots.length === 0) {
    if (graph.nodes.size === 0) return 0;
    return calculateMaxDepthFrom(graph, Array.from(graph.nodes.keys())[0]!);
  }

  let maxDepth = 0;
  for (const root of roots) {
    const depth = calculateMaxDepthFrom(graph, root);
    if (depth > maxDepth) maxDepth = depth;
  }
  return maxDepth;
}

/** Find root nodes (no incoming edges). */
export function findRootNodes(graph: DependencyGraph): string[] {
  const roots: string[] = [];
  for (const nodeId of graph.nodes.keys()) {
    const incoming = graph.incoming.get(nodeId);
    if (!incoming || incoming.size === 0) {
      roots.push(nodeId);
    }
  }
  return roots;
}

function calculateMaxDepthFrom(graph: DependencyGraph, rootId: string): number {
  let maxDepth = 0;
  const visited = new Set<string>();

  function dfs(nodeId: string, depth: number): void {
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    if (depth > maxDepth) maxDepth = depth;

    const edgeIds = graph.outgoing.get(nodeId);
    if (!edgeIds) return;

    for (const edgeId of edgeIds) {
      const edge = graph.edges.get(edgeId);
      if (!edge) continue;
      dfs(edge.to, depth + 1);
    }
  }

  dfs(rootId, 0);
  return maxDepth;
}

/** Detect cycles in the directed dependency graph. */
export function findCycles(graph: DependencyGraph): CycleDetectionResult {
  const cycles: string[][] = [];
  const visited = new Set<string>();
  const inStack = new Set<string>();
  const path: string[] = [];

  function dfs(nodeId: string): void {
    if (inStack.has(nodeId)) {
      const cycleStart = path.indexOf(nodeId);
      if (cycleStart !== -1) {
        cycles.push([...path.slice(cycleStart), nodeId]);
      }
      return;
    }
    if (visited.has(nodeId)) return;

    visited.add(nodeId);
    inStack.add(nodeId);
    path.push(nodeId);

    const edgeIds = graph.outgoing.get(nodeId);
    if (edgeIds) {
      for (const edgeId of edgeIds) {
        const edge = graph.edges.get(edgeId);
        if (edge) dfs(edge.to);
      }
    }

    path.pop();
    inStack.delete(nodeId);
  }

  for (const nodeId of graph.nodes.keys()) {
    if (!visited.has(nodeId)) {
      dfs(nodeId);
    }
  }

  return {
    hasCycles: cycles.length > 0,
    cycles,
  };
}

/** Get all transitive dependencies of a node. */
export function getTransitiveDependencies(
  graph: DependencyGraph,
  nodeId: string,
): string[] {
  const result = new Set<string>();
  const visited = new Set<string>();

  function collect(id: string): void {
    if (visited.has(id)) return;
    visited.add(id);

    const edgeIds = graph.outgoing.get(id);
    if (!edgeIds) return;

    for (const edgeId of edgeIds) {
      const edge = graph.edges.get(edgeId);
      if (!edge) continue;
      result.add(edge.to);
      collect(edge.to);
    }
  }

  collect(nodeId);
  return Array.from(result);
}

function buildNodeOptions(input: {
  version?: string;
  source?: string;
  metadata?: Record<string, unknown>;
}): { version?: string; source?: string; metadata?: Record<string, unknown> } {
  const options: { version?: string; source?: string; metadata?: Record<string, unknown> } = {};
  if (input.version !== undefined) options.version = input.version;
  if (input.source !== undefined) options.source = input.source;
  if (input.metadata !== undefined) options.metadata = input.metadata;
  return options;
}

function buildEdgeOptions(input: AddDependencyInput): {
  constraint?: import("./types.js").DependencyConstraint;
  optional?: boolean;
} {
  const options: {
    constraint?: import("./types.js").DependencyConstraint;
    optional?: boolean;
  } = {};
  if (input.constraint !== undefined) options.constraint = input.constraint;
  if (input.optional !== undefined) options.optional = input.optional;
  return options;
}
