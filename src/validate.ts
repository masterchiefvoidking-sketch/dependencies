import {
  createDependencyGraph,
  addDependency,
  removeDependency,
  findCycles,
  getMaxDepth,
  getDirectDependencies,
  getReverseDependencies,
  getTransitiveDependencies,
  getDependencyDepth,
  findRootNodes,
} from "./graph.js";
import { detectConflicts } from "./conflict.js";
import { createCompatibilityReport } from "./compatibility.js";
import { calculateDependencyHealth } from "./health.js";
import { calculateDependencyRisk } from "./risk.js";
import { validateConstraints, parseConstraint, versionSatisfies, compareVersions, constraintsCompatible } from "./constraint.js";
import type {
  DependencyGraph,
  DependencySummary,
  DependencyKind,
} from "./types.js";

let summaryCounter = 0;

function generateSummaryId(): string {
  summaryCounter += 1;
  return `summary:${summaryCounter}`;
}

/** Reset summary counter (for testing). */
export function resetSummaryCounter(): void {
  summaryCounter = 0;
}

/** Validate a dependency graph structure. */
export function validateGraph(graph: DependencyGraph): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  for (const [edgeId, edge] of graph.edges) {
    if (!graph.nodes.has(edge.from)) {
      errors.push(`Edge ${edgeId} references missing source node "${edge.from}"`);
    }
    if (!graph.nodes.has(edge.to)) {
      errors.push(`Edge ${edgeId} references missing target node "${edge.to}"`);
    }
  }

  for (const [nodeId, edgeIds] of graph.outgoing) {
    if (!graph.nodes.has(nodeId)) {
      errors.push(`Outgoing adjacency references missing node "${nodeId}"`);
    }
    for (const edgeId of edgeIds) {
      if (!graph.edges.has(edgeId)) {
        errors.push(`Outgoing adjacency for "${nodeId}" references missing edge "${edgeId}"`);
      }
    }
  }

  for (const [nodeId, edgeIds] of graph.incoming) {
    if (!graph.nodes.has(nodeId)) {
      errors.push(`Incoming adjacency references missing node "${nodeId}"`);
    }
    for (const edgeId of edgeIds) {
      if (!graph.edges.has(edgeId)) {
        errors.push(`Incoming adjacency for "${nodeId}" references missing edge "${edgeId}"`);
      }
    }
  }

  const constraintResult = validateConstraints(graph);
  for (const err of constraintResult.errors) {
    errors.push(err.message);
  }

  return { valid: errors.length === 0, errors };
}

/** Summarize a dependency graph. */
export function summarizeDependencies(graph: DependencyGraph): DependencySummary {
  const kindCounts: Record<DependencyKind, number> = {
    direct: 0,
    transitive: 0,
    peer: 0,
    optional: 0,
    development: 0,
    runtime: 0,
    platform: 0,
    custom: 0,
  };

  for (const edge of graph.edges.values()) {
    kindCounts[edge.kind] += 1;
  }

  const cycles = findCycles(graph);
  const conflicts = detectConflicts(graph);
  const risks = calculateDependencyRisk(graph);

  return {
    id: generateSummaryId(),
    graphId: graph.id,
    nodeCount: graph.nodes.size,
    edgeCount: graph.edges.size,
    kindCounts,
    maxDepth: getMaxDepth(graph),
    hasCycles: cycles.hasCycles,
    conflictCount: conflicts.length,
    riskCount: risks.risks.length,
    generatedAt: new Date().toISOString(),
  };
}

export {
  createDependencyGraph,
  addDependency,
  removeDependency,
  findCycles,
  getMaxDepth,
  getDirectDependencies,
  getReverseDependencies,
  getTransitiveDependencies,
  getDependencyDepth,
  findRootNodes,
  detectConflicts,
  createCompatibilityReport,
  calculateDependencyHealth,
  calculateDependencyRisk,
  validateConstraints,
  parseConstraint,
  versionSatisfies,
  compareVersions,
  constraintsCompatible,
};

export type {
  DependencyGraph,
  DependencyNode,
  DependencyEdge,
  DependencyConstraint,
  DependencyConflict,
  CompatibilityReport,
  DependencyHealth,
  DependencyRisk,
  DependencySummary,
  DependencyKind,
  RiskCategory,
  Severity,
  AddDependencyInput,
  CreateGraphOptions,
  ConstraintValidationResult,
  CycleDetectionResult,
} from "./types.js";
