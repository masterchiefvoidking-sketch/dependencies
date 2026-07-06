import { describe, it, expect, beforeEach } from "vitest";
import {
  createDependencyGraph,
  addDependency,
  createCompatibilityReport,
  analyzePairwiseCompatibility,
  areNodesCompatible,
  parseConstraint,
} from "../src/index.js";
import { resetGraphCounter } from "../src/graph.js";
import { resetEdgeCounter } from "../src/edge.js";
import { resetCompatCounter } from "../src/compatibility.js";

beforeEach(() => {
  resetGraphCounter();
  resetEdgeCounter();
  resetCompatCounter();
});

describe("createCompatibilityReport", () => {
  it("reports compatible graph", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: { id: "lib", name: "lib", version: "1.0.0" },
      kind: "direct",
      constraint: parseConstraint("^1.0.0"),
    });

    const report = createCompatibilityReport(graph);
    expect(report.compatible).toBe(true);
    expect(report.graphId).toBe(graph.id);
    expect(report.findings.length).toBeGreaterThanOrEqual(0);
  });

  it("reports incompatible versions", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app-a", name: "app-a" },
      to: { id: "lib-v1", name: "shared-lib", version: "1.0.0" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "app-b", name: "app-b" },
      to: { id: "lib-v2", name: "shared-lib", version: "2.0.0" },
      kind: "direct",
    });

    const report = createCompatibilityReport(graph);
    expect(report.compatible).toBe(false);
    expect(report.findings.some((f) => !f.compatible)).toBe(true);
  });
});

describe("analyzePairwiseCompatibility", () => {
  it("analyzes nodes with the same name", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "a", name: "a" },
      to: { id: "lib-1", name: "lib", version: "1.0.0" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "b", name: "b" },
      to: { id: "lib-2", name: "lib", version: "1.0.0" },
      kind: "direct",
    });

    const findings = analyzePairwiseCompatibility(graph);
    expect(findings.some((f) => f.compatible)).toBe(true);
  });
});

describe("areNodesCompatible", () => {
  it("returns true for different packages", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: { id: "a", name: "package-a", version: "1.0.0" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: { id: "b", name: "package-b", version: "2.0.0" },
      kind: "direct",
    });

    expect(areNodesCompatible(graph, "a", "b")).toBe(true);
  });
});
