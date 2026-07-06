export {
  createDependencyGraph,
  addDependency,
  removeDependency,
  findCycles,
  detectConflicts,
  validateConstraints,
  calculateDependencyHealth,
  calculateDependencyRisk,
  createCompatibilityReport,
  summarizeDependencies,
  validateGraph,
  getMaxDepth,
  getDirectDependencies,
  getReverseDependencies,
  getTransitiveDependencies,
  getDependencyDepth,
  findRootNodes,
  parseConstraint,
  versionSatisfies,
  compareVersions,
  constraintsCompatible,
} from "./validate.js";

export { createNode, findDuplicateNames } from "./node.js";
export { createEdge } from "./edge.js";
export { analyzePairwiseCompatibility, areNodesCompatible } from "./compatibility.js";
export { getStructuralMetrics } from "./health.js";
export { filterRisksByCategory, getHighestRiskSeverity } from "./risk.js";

export type {
  DependencyGraph,
  DependencyNode,
  DependencyEdge,
  DependencyConstraint,
  DependencyConflict,
  CompatibilityReport,
  CompatibilityFinding,
  DependencyHealth,
  HealthFinding,
  DependencyRisk,
  RiskItem,
  DependencySummary,
  DependencyKind,
  RiskCategory,
  Severity,
  AddDependencyInput,
  CreateGraphOptions,
  ConstraintValidationResult,
  ConstraintValidationError,
  CycleDetectionResult,
} from "./types.js";
