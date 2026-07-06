import { findCycles, getMaxDepth } from "./graph.js";
import { detectConflicts } from "./conflict.js";
import { validateConstraints } from "./constraint.js";
import type { DependencyGraph, DependencyHealth, HealthFinding } from "./types.js";

let healthCounter = 0;

function generateHealthId(): string {
  healthCounter += 1;
  return `health:${healthCounter}`;
}

/** Reset health counter (for testing). */
export function resetHealthCounter(): void {
  healthCounter = 0;
}

/** Calculate dependency health for a graph. */
export function calculateDependencyHealth(
  graph: DependencyGraph,
): DependencyHealth {
  const findings: HealthFinding[] = [];

  const cycles = findCycles(graph);
  if (cycles.hasCycles) {
    for (const cycle of cycles.cycles) {
      findings.push({
        category: "circular",
        message: `Circular dependency detected: ${cycle.join(" → ")}`,
        severity: "critical",
        nodeIds: cycle,
        evidence: { cycle },
      });
    }
  }

  const conflicts = detectConflicts(graph);
  for (const conflict of conflicts) {
    const finding: HealthFinding = {
      category: "conflicting",
      message: conflict.message,
      severity: conflict.severity,
      nodeIds: conflict.nodeIds,
      evidence: { conflictId: conflict.id },
    };
    if (conflict.edgeIds !== undefined) finding.edgeIds = conflict.edgeIds;
    findings.push(finding);
  }

  const validation = validateConstraints(graph);
  for (const error of validation.errors) {
    const finding: HealthFinding = {
      category: "structural",
      message: error.message,
      severity: "error",
      evidence: { constraint: error.constraint?.expression },
    };
    if (error.nodeId !== undefined) finding.nodeIds = [error.nodeId];
    if (error.edgeId !== undefined) finding.edgeIds = [error.edgeId];
    findings.push(finding);
  }

  for (const node of graph.nodes.values()) {
    if (!node.version) {
      findings.push({
        category: "unknown",
        message: `Node "${node.name}" (${node.id}) has no resolved version`,
        severity: "warning",
        nodeIds: [node.id],
        evidence: { nodeId: node.id, name: node.name },
      });
    }

    if (node.metadata?.deprecated === true) {
      findings.push({
        category: "deprecated",
        message: `Node "${node.name}" is marked as deprecated`,
        severity: "warning",
        nodeIds: [node.id],
        evidence: { nodeId: node.id, deprecated: true },
      });
    }

    if (node.metadata?.unsupported === true) {
      findings.push({
        category: "unsupported",
        message: `Node "${node.name}" is marked as unsupported`,
        severity: "error",
        nodeIds: [node.id],
        evidence: { nodeId: node.id, unsupported: true },
      });
    }

    if (node.metadata?.unverified === true) {
      findings.push({
        category: "unverified",
        message: `Node "${node.name}" has not been verified`,
        severity: "info",
        nodeIds: [node.id],
        evidence: { nodeId: node.id, unverified: true },
      });
    }

    if (node.metadata?.outdated === true) {
      findings.push({
        category: "outdated",
        message: `Node "${node.name}" is marked as outdated`,
        severity: "warning",
        nodeIds: [node.id],
        evidence: { nodeId: node.id, outdated: true },
      });
    }
  }

  const score = calculateHealthScore(findings);
  const status = deriveHealthStatus(score, findings);

  return {
    id: generateHealthId(),
    graphId: graph.id,
    score,
    status,
    findings,
    calculatedAt: new Date().toISOString(),
  };
}

function calculateHealthScore(findings: HealthFinding[]): number {
  if (findings.length === 0) return 100;

  let penalty = 0;
  for (const finding of findings) {
    switch (finding.severity) {
      case "critical":
        penalty += 25;
        break;
      case "error":
        penalty += 15;
        break;
      case "warning":
        penalty += 5;
        break;
      case "info":
        penalty += 1;
        break;
    }
  }

  return Math.max(0, 100 - penalty);
}

function deriveHealthStatus(
  score: number,
  findings: HealthFinding[],
): DependencyHealth["status"] {
  const hasCritical = findings.some((f) => f.severity === "critical");
  if (hasCritical || score < 25) return "critical";
  if (score < 50) return "unhealthy";
  if (score < 75) return "degraded";
  return "healthy";
}

/** Get structural health metrics. */
export function getStructuralMetrics(graph: DependencyGraph): {
  nodeCount: number;
  edgeCount: number;
  maxDepth: number;
  hasCycles: boolean;
} {
  return {
    nodeCount: graph.nodes.size,
    edgeCount: graph.edges.size,
    maxDepth: getMaxDepth(graph),
    hasCycles: findCycles(graph).hasCycles,
  };
}
