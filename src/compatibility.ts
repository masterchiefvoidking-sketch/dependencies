import { constraintsCompatible, versionSatisfies } from "./constraint.js";
import { detectConflicts } from "./conflict.js";
import type {
  CompatibilityFinding,
  CompatibilityReport,
  DependencyGraph,
} from "./types.js";

let compatCounter = 0;

function generateCompatId(): string {
  compatCounter += 1;
  return `compatibility:${compatCounter}`;
}

/** Reset compatibility counter (for testing). */
export function resetCompatCounter(): void {
  compatCounter = 0;
}

/** Analyze pairwise compatibility between all nodes sharing a name. */
export function analyzePairwiseCompatibility(
  graph: DependencyGraph,
): CompatibilityFinding[] {
  const findings: CompatibilityFinding[] = [];
  const byName = new Map<string, string[]>();

  for (const node of graph.nodes.values()) {
    const ids = byName.get(node.name) ?? [];
    ids.push(node.id);
    byName.set(node.name, ids);
  }

  for (const [name, nodeIds] of byName) {
    if (nodeIds.length < 2) continue;

    const nodes = nodeIds.map((id) => graph.nodes.get(id)!);
    const versions = nodes.map((n) => n.version).filter(Boolean);

    if (versions.length > 1) {
      const allSame = versions.every((v) => v === versions[0]);
      const finding: CompatibilityFinding = {
        nodeIds,
        compatible: allSame,
        message: allSame
          ? `All instances of "${name}" share version ${versions[0]}`
          : `Instances of "${name}" have differing versions: ${versions.join(", ")}`,
      };
      if (!allSame) finding.severity = "error";
      findings.push(finding);
    } else {
      findings.push({
        nodeIds,
        compatible: true,
        message: `Package "${name}" appears ${nodeIds.length} times with compatible versions`,
      });
    }
  }

  return findings;
}

/** Create a full compatibility report combining pairwise analysis, conflicts, and constraint checks. */
export function createCompatibilityReport(
  graph: DependencyGraph,
): CompatibilityReport {
  const findings: CompatibilityFinding[] = [...analyzePairwiseCompatibility(graph)];

  const conflicts = detectConflicts(graph);
  for (const conflict of conflicts) {
    const alreadyReported = findings.some(
      (f) => !f.compatible && f.message === conflict.message,
    );
    if (!alreadyReported) {
      findings.push({
        nodeIds: conflict.nodeIds,
        compatible: false,
        message: conflict.message,
        severity: conflict.severity,
      });
    }
  }

  for (const edge of graph.edges.values()) {
    if (!edge.constraint) continue;
    const toNode = graph.nodes.get(edge.to);
    if (!toNode?.version) continue;

    if (!versionSatisfies(toNode.version, edge.constraint)) {
      findings.push({
        nodeIds: [edge.from, edge.to],
        compatible: false,
        message: `Version "${toNode.version}" does not satisfy constraint "${edge.constraint.expression}" on edge ${edge.id}`,
        severity: "error",
      });
    }
  }

  const incompatible = findings.filter((f) => !f.compatible);

  return {
    id: generateCompatId(),
    graphId: graph.id,
    compatible: incompatible.length === 0,
    findings,
    generatedAt: new Date().toISOString(),
  };
}

/** Check if two specific nodes are compatible based on their constraints. */
export function areNodesCompatible(
  graph: DependencyGraph,
  nodeA: string,
  nodeB: string,
): boolean {
  const a = graph.nodes.get(nodeA);
  const b = graph.nodes.get(nodeB);
  if (!a || !b) return false;
  if (a.name !== b.name) return true;

  if (a.version && b.version) {
    return a.version === b.version;
  }

  const constraintsA: import("./types.js").DependencyConstraint[] = [];
  const constraintsB: import("./types.js").DependencyConstraint[] = [];

  for (const edge of graph.edges.values()) {
    if (edge.to === nodeA && edge.constraint) constraintsA.push(edge.constraint);
    if (edge.to === nodeB && edge.constraint) constraintsB.push(edge.constraint);
  }

  for (const ca of constraintsA) {
    for (const cb of constraintsB) {
      if (!constraintsCompatible(ca, cb)) return false;
    }
  }

  return true;
}
