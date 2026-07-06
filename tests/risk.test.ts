import { describe, it, expect, beforeEach } from "vitest";
import {
  createDependencyGraph,
  addDependency,
  calculateDependencyRisk,
  filterRisksByCategory,
  getHighestRiskSeverity,
} from "../src/index.js";
import { resetGraphCounter } from "../src/graph.js";
import { resetEdgeCounter } from "../src/edge.js";
import { resetRiskCounter } from "../src/risk.js";

beforeEach(() => {
  resetGraphCounter();
  resetEdgeCounter();
  resetRiskCounter();
});

describe("calculateDependencyRisk", () => {
  it("returns no risks for a clean graph with versions", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app", version: "1.0.0" },
      to: { id: "lib", name: "lib", version: "1.0.0" },
      kind: "direct",
    });

    const risk = calculateDependencyRisk(graph);
    const nonUnknown = risk.risks.filter((r) => r.category !== "unknown");
    expect(nonUnknown).toHaveLength(0);
  });

  it("detects circular risks with evidence", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "a", name: "a" },
      to: { id: "b", name: "b" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "b", name: "b" },
      to: { id: "a", name: "a" },
      kind: "direct",
    });

    const risk = calculateDependencyRisk(graph);
    const circular = risk.risks.filter((r) => r.category === "circular");
    expect(circular.length).toBeGreaterThan(0);
    expect(circular[0]?.evidence).toBeDefined();
    expect(circular[0]?.evidence.type).toBe("circular_dependency");
  });

  it("detects duplicate risks", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app-a", name: "app-a" },
      to: { id: "lib-1", name: "shared", version: "1.0.0" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "app-b", name: "app-b" },
      to: { id: "lib-2", name: "shared", version: "2.0.0" },
      kind: "direct",
    });

    const risk = calculateDependencyRisk(graph);
    expect(risk.risks.some((r) => r.category === "duplicate")).toBe(true);
    expect(risk.risks.some((r) => r.category === "conflicting")).toBe(true);
  });

  it("detects metadata-based risks only with evidence", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: {
        id: "lib",
        name: "lib",
        version: "1.0.0",
        metadata: { deprecated: true, unverified: true },
      },
      kind: "direct",
    });

    const risk = calculateDependencyRisk(graph);
    const deprecated = risk.risks.filter((r) => r.category === "deprecated");
    const unverified = risk.risks.filter((r) => r.category === "unverified");

    expect(deprecated).toHaveLength(1);
    expect(deprecated[0]?.evidence.deprecated).toBe(true);
    expect(unverified).toHaveLength(1);
  });

  it("does not invent risks without evidence", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app", version: "1.0.0" },
      to: { id: "lib", name: "lib", version: "1.0.0" },
      kind: "direct",
    });

    const risk = calculateDependencyRisk(graph);
    for (const item of risk.risks) {
      expect(item.evidence).toBeDefined();
      expect(Object.keys(item.evidence).length).toBeGreaterThan(0);
    }
  });
});

describe("risk utilities", () => {
  it("filters risks by category", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "a", name: "a" },
      to: { id: "b", name: "b" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "b", name: "b" },
      to: { id: "a", name: "a" },
      kind: "direct",
    });

    const risk = calculateDependencyRisk(graph);
    const circular = filterRisksByCategory(risk, "circular");
    expect(circular.length).toBeGreaterThan(0);
  });

  it("gets highest risk severity", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "a", name: "a" },
      to: { id: "b", name: "b" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "b", name: "b" },
      to: { id: "a", name: "a" },
      kind: "direct",
    });

    const risk = calculateDependencyRisk(graph);
    expect(getHighestRiskSeverity(risk)).toBe("critical");
  });
});
