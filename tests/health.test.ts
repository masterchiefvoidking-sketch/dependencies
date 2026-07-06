import { describe, it, expect, beforeEach } from "vitest";
import {
  createDependencyGraph,
  addDependency,
  calculateDependencyHealth,
  getStructuralMetrics,
} from "../src/index.js";
import { resetGraphCounter } from "../src/graph.js";
import { resetEdgeCounter } from "../src/edge.js";
import { resetHealthCounter } from "../src/health.js";

beforeEach(() => {
  resetGraphCounter();
  resetEdgeCounter();
  resetHealthCounter();
});

describe("calculateDependencyHealth", () => {
  it("returns healthy score for clean graph", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app", version: "1.0.0" },
      to: { id: "lib", name: "lib", version: "1.0.0" },
      kind: "direct",
    });

    const health = calculateDependencyHealth(graph);
    expect(health.score).toBeGreaterThan(0);
    expect(health.status).toBe("healthy");
    expect(health.graphId).toBe(graph.id);
  });

  it("detects circular dependency health issues", () => {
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

    const health = calculateDependencyHealth(graph);
    expect(health.findings.some((f) => f.category === "circular")).toBe(true);
    expect(health.status).not.toBe("healthy");
  });

  it("detects metadata-based health issues", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: {
        id: "old-lib",
        name: "old-lib",
        version: "0.1.0",
        metadata: { deprecated: true, outdated: true },
      },
      kind: "direct",
    });

    const health = calculateDependencyHealth(graph);
    expect(health.findings.some((f) => f.category === "deprecated")).toBe(true);
    expect(health.findings.some((f) => f.category === "outdated")).toBe(true);
  });

  it("warns about unknown versions", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: { id: "lib", name: "lib" },
      kind: "direct",
    });

    const health = calculateDependencyHealth(graph);
    expect(health.findings.some((f) => f.category === "unknown")).toBe(true);
  });
});

describe("getStructuralMetrics", () => {
  it("returns graph structure metrics", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "a", name: "a" },
      to: { id: "b", name: "b" },
      kind: "direct",
    });

    const metrics = getStructuralMetrics(graph);
    expect(metrics.nodeCount).toBe(2);
    expect(metrics.edgeCount).toBe(1);
    expect(metrics.hasCycles).toBe(false);
  });
});
