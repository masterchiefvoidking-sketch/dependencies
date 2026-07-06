/**
 * Canonical types for the dependencies engineering machine.
 * Model-first: these types describe dependency relationships, not package installation.
 */

/** How a dependency relates to its parent in the graph. */
export type DependencyKind =
  | "direct"
  | "transitive"
  | "peer"
  | "optional"
  | "development"
  | "runtime"
  | "platform"
  | "custom";

/** Evidence-backed risk categories. Risks are only recorded when evidence exists. */
export type RiskCategory =
  | "outdated"
  | "unsupported"
  | "deprecated"
  | "conflicting"
  | "circular"
  | "duplicate"
  | "unknown"
  | "unverified";

/** Severity levels for conflicts, risks, and health findings. */
export type Severity = "info" | "warning" | "error" | "critical";

/** A version constraint expression (e.g. semver range, exact pin). */
export interface DependencyConstraint {
  /** Raw constraint string as declared by the source manifest. */
  expression: string;
  /** Optional parsed lower bound. */
  minVersion?: string;
  /** Optional parsed upper bound. */
  maxVersion?: string;
  /** Whether the constraint is exact (no range). */
  exact?: boolean;
}

/** A node in the dependency graph representing a package or module identity. */
export interface DependencyNode {
  /** Unique identifier within the graph (typically name@version or a qualified id). */
  id: string;
  /** Package or module name. */
  name: string;
  /** Resolved version, if known. */
  version?: string;
  /** Source repository or registry reference, if known. */
  source?: string;
  /** Arbitrary metadata from upstream systems (contracts, packages, qualification). */
  metadata?: Record<string, unknown>;
}

/** A directed edge from a dependent to a dependency. */
export interface DependencyEdge {
  /** Edge identifier. */
  id: string;
  /** Node id of the dependent (consumer). */
  from: string;
  /** Node id of the dependency (provider). */
  to: string;
  /** How this dependency relates to its parent. */
  kind: DependencyKind;
  /** Version constraint on this edge, if declared. */
  constraint?: DependencyConstraint;
  /** Whether this edge is optional. */
  optional?: boolean;
}

/** A directed graph of dependency relationships. */
export interface DependencyGraph {
  /** Graph identifier. */
  id: string;
  /** All nodes indexed by id. */
  nodes: Map<string, DependencyNode>;
  /** All edges indexed by id. */
  edges: Map<string, DependencyEdge>;
  /** Adjacency: from node id → edge ids leaving that node. */
  outgoing: Map<string, Set<string>>;
  /** Reverse adjacency: to node id → edge ids arriving at that node. */
  incoming: Map<string, Set<string>>;
  /** ISO timestamp of graph creation. */
  createdAt: string;
  /** Optional metadata about graph provenance. */
  metadata?: Record<string, unknown>;
}

/** A detected incompatibility between constraints or versions. */
export interface DependencyConflict {
  /** Conflict identifier. */
  id: string;
  /** Nodes involved in the conflict. */
  nodeIds: string[];
  /** Edges involved in the conflict, if applicable. */
  edgeIds?: string[];
  /** Human-readable description of the conflict. */
  message: string;
  /** Severity of the conflict. */
  severity: Severity;
  /** Constraints that could not be satisfied together. */
  constraints?: DependencyConstraint[];
}

/** Result of compatibility analysis between nodes or constraints. */
export interface CompatibilityReport {
  /** Report identifier. */
  id: string;
  /** Graph this report was generated from. */
  graphId: string;
  /** Whether all analyzed pairs are compatible. */
  compatible: boolean;
  /** Individual compatibility findings. */
  findings: CompatibilityFinding[];
  /** ISO timestamp of report generation. */
  generatedAt: string;
}

/** A single compatibility finding. */
export interface CompatibilityFinding {
  /** Nodes analyzed. */
  nodeIds: string[];
  /** Whether these nodes are compatible. */
  compatible: boolean;
  /** Explanation of the finding. */
  message: string;
  /** Severity if incompatible. */
  severity?: Severity;
}

/** Overall health assessment of a dependency graph. */
export interface DependencyHealth {
  /** Health report identifier. */
  id: string;
  /** Graph this health report covers. */
  graphId: string;
  /** Aggregate health score from 0 (unhealthy) to 100 (healthy). */
  score: number;
  /** Health status label. */
  status: "healthy" | "degraded" | "unhealthy" | "critical";
  /** Individual health findings. */
  findings: HealthFinding[];
  /** ISO timestamp of health calculation. */
  calculatedAt: string;
}

/** A single health finding with evidence. */
export interface HealthFinding {
  category: RiskCategory | "structural";
  message: string;
  severity: Severity;
  nodeIds?: string[];
  edgeIds?: string[];
  evidence?: Record<string, unknown>;
}

/** Evidence-backed risk assessment for a dependency graph. */
export interface DependencyRisk {
  /** Risk report identifier. */
  id: string;
  /** Graph this risk report covers. */
  graphId: string;
  /** Individual risk items, each backed by evidence. */
  risks: RiskItem[];
  /** ISO timestamp of risk calculation. */
  calculatedAt: string;
}

/** A single risk item with mandatory evidence. */
export interface RiskItem {
  category: RiskCategory;
  message: string;
  severity: Severity;
  nodeIds: string[];
  edgeIds?: string[];
  /** Evidence supporting this risk — risks without evidence must not be invented. */
  evidence: Record<string, unknown>;
}

/** High-level summary of a dependency graph. */
export interface DependencySummary {
  /** Summary identifier. */
  id: string;
  /** Graph this summary covers. */
  graphId: string;
  /** Total node count. */
  nodeCount: number;
  /** Total edge count. */
  edgeCount: number;
  /** Count by dependency kind. */
  kindCounts: Record<DependencyKind, number>;
  /** Maximum dependency depth from root nodes. */
  maxDepth: number;
  /** Whether cycles were detected. */
  hasCycles: boolean;
  /** Number of detected conflicts. */
  conflictCount: number;
  /** Number of detected risks. */
  riskCount: number;
  /** ISO timestamp of summary generation. */
  generatedAt: string;
}

/** Input for adding a dependency to a graph. */
export interface AddDependencyInput {
  /** Dependent node (created if it does not exist). */
  from: { id: string; name: string; version?: string; source?: string; metadata?: Record<string, unknown> };
  /** Dependency node (created if it does not exist). */
  to: { id: string; name: string; version?: string; source?: string; metadata?: Record<string, unknown> };
  kind: DependencyKind;
  constraint?: DependencyConstraint;
  optional?: boolean;
}

/** Options for graph creation. */
export interface CreateGraphOptions {
  id?: string;
  metadata?: Record<string, unknown>;
}

/** Result of constraint validation. */
export interface ConstraintValidationResult {
  valid: boolean;
  errors: ConstraintValidationError[];
}

/** A constraint validation error. */
export interface ConstraintValidationError {
  edgeId?: string;
  nodeId?: string;
  message: string;
  constraint?: DependencyConstraint;
}

/** Cycle detection result. */
export interface CycleDetectionResult {
  hasCycles: boolean;
  cycles: string[][];
}
