import { constraintsCompatible } from "./constraint.js";
import { findDuplicateNames } from "./node.js";
import type { DependencyConflict, DependencyGraph } from "./types.js";

/** Detect conflicts in a dependency graph. */
export function detectConflicts(graph: DependencyGraph): DependencyConflict[] {
  const conflicts: DependencyConflict[] = [];
  let conflictCounter = 0;

  const byName = new Map<string, Array<{ nodeId: string; version?: string; edgeIds: string[]; constraints: import("./types.js").DependencyConstraint[] }>>();

  for (const node of graph.nodes.values()) {
    const entry = byName.get(node.name) ?? [];
    const relatedEdges: string[] = [];
    const constraints: import("./types.js").DependencyConstraint[] = [];

    for (const edge of graph.edges.values()) {
      if (edge.to === node.id && edge.constraint) {
        relatedEdges.push(edge.id);
        constraints.push(edge.constraint);
      }
    }

    const item: {
      nodeId: string;
      version?: string;
      edgeIds: string[];
      constraints: import("./types.js").DependencyConstraint[];
    } = {
      nodeId: node.id,
      edgeIds: relatedEdges,
      constraints,
    };
    if (node.version !== undefined) item.version = node.version;
    entry.push(item);
    byName.set(node.name, entry);
  }

  for (const [name, entries] of byName) {
    if (entries.length >= 2) {
      const versions = new Set(entries.map((e) => e.version).filter(Boolean));
      if (versions.size > 1) {
        conflictCounter += 1;
        conflicts.push({
          id: `conflict:${conflictCounter}`,
          nodeIds: entries.map((e) => e.nodeId),
          edgeIds: entries.flatMap((e) => e.edgeIds),
          message: `Multiple versions of "${name}" required: ${Array.from(versions).join(", ")}`,
          severity: "error",
          constraints: entries.flatMap((e) => e.constraints),
        });
      }
    }

    const allConstraints = entries.flatMap((e) => e.constraints);
    if (allConstraints.length >= 2) {
      for (let i = 0; i < allConstraints.length; i++) {
        for (let j = i + 1; j < allConstraints.length; j++) {
          const ca = allConstraints[i]!;
          const cb = allConstraints[j]!;
          if (!constraintsCompatible(ca, cb)) {
            conflictCounter += 1;
            conflicts.push({
              id: `conflict:${conflictCounter}`,
              nodeIds: entries.map((e) => e.nodeId),
              edgeIds: entries.flatMap((e) => e.edgeIds),
              message: `Incompatible constraints on "${name}": "${ca.expression}" vs "${cb.expression}"`,
              severity: "error",
              constraints: [ca, cb],
            });
          }
        }
      }
    }
  }

  const duplicates = findDuplicateNames(graph.nodes.values());
  for (const [name, nodes] of duplicates) {
    const versions = new Set(nodes.map((n) => n.version).filter(Boolean));
    if (versions.size > 1) {
      const existing = conflicts.some(
        (c) => c.message.includes(name) && c.message.includes("Multiple versions"),
      );
      if (!existing) {
        conflictCounter += 1;
        conflicts.push({
          id: `conflict:${conflictCounter}`,
          nodeIds: nodes.map((n) => n.id),
          message: `Duplicate package "${name}" with differing versions: ${Array.from(versions).join(", ")}`,
          severity: "warning",
        });
      }
    }
  }

  return conflicts;
}
