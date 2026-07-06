import { findCycles } from "./graph.js";
import { findDuplicateNames } from "./node.js";
import type { DependencyGraph, DependencyRisk, RiskItem, RiskCategory } from "./types.js";

let riskCounter = 0;

function generateRiskId(): string {
  riskCounter += 1;
  return `risk:${riskCounter}`;
}

/** Reset risk counter (for testing). */
export function resetRiskCounter(): void {
  riskCounter = 0;
}

/** Calculate evidence-backed dependency risks for a graph. */
export function calculateDependencyRisk(graph: DependencyGraph): DependencyRisk {
  const risks: RiskItem[] = [];

  detectCircularRisks(graph, risks);
  detectDuplicateRisks(graph, risks);
  detectMetadataRisks(graph, risks);
  detectUnknownRisks(graph, risks);
  detectConflictingRisks(graph, risks);

  return {
    id: generateRiskId(),
    graphId: graph.id,
    risks,
    calculatedAt: new Date().toISOString(),
  };
}

function addRisk(
  risks: RiskItem[],
  category: RiskCategory,
  message: string,
  severity: RiskItem["severity"],
  nodeIds: string[],
  evidence: Record<string, unknown>,
  edgeIds?: string[],
): void {
  const item: RiskItem = { category, message, severity, nodeIds, evidence };
  if (edgeIds !== undefined) item.edgeIds = edgeIds;
  risks.push(item);
}

function detectCircularRisks(graph: DependencyGraph, risks: RiskItem[]): void {
  const result = findCycles(graph);
  for (const cycle of result.cycles) {
    addRisk(
      risks,
      "circular",
      `Circular dependency: ${cycle.join(" → ")}`,
      "critical",
      cycle,
      { cycle, type: "circular_dependency" },
    );
  }
}

function detectDuplicateRisks(graph: DependencyGraph, risks: RiskItem[]): void {
  const duplicates = findDuplicateNames(graph.nodes.values());
  for (const [name, nodes] of duplicates) {
    const versions = nodes.map((n) => n.version).filter(Boolean);
    const uniqueVersions = new Set(versions);
    addRisk(
      risks,
      "duplicate",
      `Duplicate package "${name}" appears ${nodes.length} times`,
      uniqueVersions.size > 1 ? "error" : "warning",
      nodes.map((n) => n.id),
      {
        name,
        count: nodes.length,
        versions: Array.from(uniqueVersions),
        type: "duplicate_package",
      },
    );
  }
}

function detectMetadataRisks(graph: DependencyGraph, risks: RiskItem[]): void {
  const metadataRiskMap: Array<{
    key: string;
    category: RiskCategory;
    severity: RiskItem["severity"];
    message: (name: string) => string;
  }> = [
    {
      key: "deprecated",
      category: "deprecated",
      severity: "warning",
      message: (name) => `Package "${name}" is deprecated`,
    },
    {
      key: "unsupported",
      category: "unsupported",
      severity: "error",
      message: (name) => `Package "${name}" is unsupported`,
    },
    {
      key: "outdated",
      category: "outdated",
      severity: "warning",
      message: (name) => `Package "${name}" is outdated`,
    },
    {
      key: "unverified",
      category: "unverified",
      severity: "info",
      message: (name) => `Package "${name}" is unverified`,
    },
  ];

  for (const node of graph.nodes.values()) {
    if (!node.metadata) continue;
    for (const mapping of metadataRiskMap) {
      if (node.metadata[mapping.key] === true) {
        addRisk(
          risks,
          mapping.category,
          mapping.message(node.name),
          mapping.severity,
          [node.id],
          { nodeId: node.id, [mapping.key]: true, type: `metadata_${mapping.key}` },
        );
      }
    }
  }
}

function detectUnknownRisks(graph: DependencyGraph, risks: RiskItem[]): void {
  for (const node of graph.nodes.values()) {
    if (!node.version) {
      addRisk(
        risks,
        "unknown",
        `Package "${node.name}" has unknown version`,
        "warning",
        [node.id],
        { nodeId: node.id, name: node.name, type: "unknown_version" },
      );
    }
  }
}

function detectConflictingRisks(graph: DependencyGraph, risks: RiskItem[]): void {
  const byName = new Map<string, string[]>();
  for (const node of graph.nodes.values()) {
    const ids = byName.get(node.name) ?? [];
    ids.push(node.id);
    byName.set(node.name, ids);
  }

  for (const [name, nodeIds] of byName) {
    if (nodeIds.length < 2) continue;
    const versions = nodeIds
      .map((id) => graph.nodes.get(id)?.version)
      .filter(Boolean);
    const unique = new Set(versions);
    if (unique.size > 1) {
      addRisk(
        risks,
        "conflicting",
        `Conflicting versions of "${name}": ${Array.from(unique).join(", ")}`,
        "error",
        nodeIds,
        {
          name,
          versions: Array.from(unique),
          type: "version_conflict",
        },
      );
    }
  }
}

/** Filter risks by category. */
export function filterRisksByCategory(
  risk: DependencyRisk,
  category: RiskCategory,
): RiskItem[] {
  return risk.risks.filter((r) => r.category === category);
}

/** Get highest severity among all risks. */
export function getHighestRiskSeverity(
  risk: DependencyRisk,
): RiskItem["severity"] | null {
  const order: RiskItem["severity"][] = ["info", "warning", "error", "critical"];
  let highest: RiskItem["severity"] | null = null;
  let highestIndex = -1;

  for (const item of risk.risks) {
    const idx = order.indexOf(item.severity);
    if (idx > highestIndex) {
      highestIndex = idx;
      highest = item.severity;
    }
  }

  return highest;
}
