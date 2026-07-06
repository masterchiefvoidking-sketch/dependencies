import { describe, it, expect, beforeEach } from "vitest";
import {
  createDependencyGraph,
  addDependency,
  removeDependency,
  validateGraph,
  summarizeDependencies,
} from "../src/index.js";
import { resetGraphCounter } from "../src/graph.js";
import { resetEdgeCounter } from "../src/edge.js";
import { resetSummaryCounter } from "../src/validate.js";

beforeEach(() => {
  resetGraphCounter();
  resetEdgeCounter();
  resetSummaryCounter();
});

describe("validateGraph", () => {
  it("validates a consistent graph", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app", version: "1.0.0" },
      to: { id: "lib", name: "lib", version: "1.0.0" },
      kind: "direct",
    });

    const result = validateGraph(graph);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
});

describe("summarizeDependencies", () => {
  it("produces a complete summary", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app", version: "1.0.0" },
      to: { id: "lib", name: "lib", version: "1.0.0" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "lib", name: "lib", version: "1.0.0" },
      to: { id: "utils", name: "utils", version: "0.5.0" },
      kind: "transitive",
    });

    const summary = summarizeDependencies(graph);
    expect(summary.nodeCount).toBe(3);
    expect(summary.edgeCount).toBe(2);
    expect(summary.kindCounts.direct).toBe(1);
    expect(summary.kindCounts.transitive).toBe(1);
    expect(summary.hasCycles).toBe(false);
    expect(summary.maxDepth).toBeGreaterThan(0);
    expect(summary.graphId).toBe(graph.id);
  });

  it("includes conflict and risk counts", () => {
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

    const summary = summarizeDependencies(graph);
    expect(summary.hasCycles).toBe(true);
    expect(summary.riskCount).toBeGreaterThan(0);
  });
});

describe("integration", () => {
  it("supports full graph lifecycle", () => {
    const graph = createDependencyGraph({ id: "lifecycle-test" });
    const edgeId = addDependency(graph, {
      from: { id: "app", name: "my-app", version: "1.0.0" },
      to: { id: "lodash", name: "lodash", version: "4.17.21" },
      kind: "runtime",
    });

    expect(graph.nodes.size).toBe(2);
    expect(validateGraph(graph).valid).toBe(true);

    removeDependency(graph, edgeId);
    expect(graph.edges.size).toBe(0);
    expect(graph.nodes.size).toBe(2);
  });
});
