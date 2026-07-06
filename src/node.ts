import type { DependencyNode } from "./types.js";

/** Create a dependency node. */
export function createNode(
  id: string,
  name: string,
  options?: {
    version?: string;
    source?: string;
    metadata?: Record<string, unknown>;
  },
): DependencyNode {
  const node: DependencyNode = { id, name };
  if (options?.version !== undefined) node.version = options.version;
  if (options?.source !== undefined) node.source = options.source;
  if (options?.metadata !== undefined) node.metadata = options.metadata;
  return node;
}

/** Check whether two nodes represent the same package identity (by name). */
export function nodesShareName(a: DependencyNode, b: DependencyNode): boolean {
  return a.name === b.name;
}

/** Check whether two nodes are exact duplicates (same id). */
export function isDuplicateNode(a: DependencyNode, b: DependencyNode): boolean {
  return a.id === b.id;
}

/** Find nodes with duplicate names in a collection. */
export function findDuplicateNames(
  nodes: Iterable<DependencyNode>,
): Map<string, DependencyNode[]> {
  const byName = new Map<string, DependencyNode[]>();
  for (const node of nodes) {
    const existing = byName.get(node.name) ?? [];
    existing.push(node);
    byName.set(node.name, existing);
  }
  const duplicates = new Map<string, DependencyNode[]>();
  for (const [name, group] of byName) {
    if (group.length > 1) {
      duplicates.set(name, group);
    }
  }
  return duplicates;
}
