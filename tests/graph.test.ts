import { describe, it, expect, beforeEach } from "vitest";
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
  parseConstraint,
} from "../src/index.js";
import { resetGraphCounter } from "../src/graph.js";
import { resetEdgeCounter } from "../src/edge.js";

beforeEach(() => {
  resetGraphCounter();
  resetEdgeCounter();
});

describe("createDependencyGraph", () => {
  it("creates an empty graph with metadata", () => {
    const graph = createDependencyGraph({ id: "test-graph", metadata: { source: "test" } });
    expect(graph.id).toBe("test-graph");
    expect(graph.nodes.size).toBe(0);
    expect(graph.edges.size).toBe(0);
    expect(graph.metadata).toEqual({ source: "test" });
    expect(graph.createdAt).toBeTruthy();
  });
});

describe("addDependency", () => {
  it("adds nodes and edges to the graph", () => {
    const graph = createDependencyGraph();
    const edgeId = addDependency(graph, {
      from: { id: "app", name: "my-app", version: "1.0.0" },
      to: { id: "lodash", name: "lodash", version: "4.17.21" },
      kind: "direct",
      constraint: parseConstraint("^4.0.0"),
    });

    expect(graph.nodes.size).toBe(2);
    expect(graph.edges.size).toBe(1);
    expect(edgeId).toBeTruthy();
    expect(graph.edges.get(edgeId)?.kind).toBe("direct");
  });

  it("supports multiple dependency kinds", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "my-app" },
      to: { id: "react", name: "react", version: "18.0.0" },
      kind: "peer",
    });
    addDependency(graph, {
      from: { id: "app", name: "my-app" },
      to: { id: "typescript", name: "typescript", version: "5.0.0" },
      kind: "development",
    });

    expect(graph.edges.size).toBe(2);
  });
});

describe("removeDependency", () => {
  it("removes an edge from the graph", () => {
    const graph = createDependencyGraph();
    const edgeId = addDependency(graph, {
      from: { id: "app", name: "my-app" },
      to: { id: "lodash", name: "lodash" },
      kind: "direct",
    });

    expect(removeDependency(graph, edgeId)).toBe(true);
    expect(graph.edges.size).toBe(0);
    expect(removeDependency(graph, edgeId)).toBe(false);
  });
});

describe("findCycles", () => {
  it("detects no cycles in a DAG", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "a", name: "a" },
      to: { id: "b", name: "b" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "b", name: "b" },
      to: { id: "c", name: "c" },
      kind: "transitive",
    });

    const result = findCycles(graph);
    expect(result.hasCycles).toBe(false);
    expect(result.cycles).toHaveLength(0);
  });

  it("detects circular dependencies", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "a", name: "a" },
      to: { id: "b", name: "b" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "b", name: "b" },
      to: { id: "c", name: "c" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "c", name: "c" },
      to: { id: "a", name: "a" },
      kind: "direct",
    });

    const result = findCycles(graph);
    expect(result.hasCycles).toBe(true);
    expect(result.cycles.length).toBeGreaterThan(0);
  });
});

describe("graph traversal", () => {
  it("finds root nodes", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: { id: "lib", name: "lib" },
      kind: "direct",
    });

    const roots = findRootNodes(graph);
    expect(roots).toContain("app");
    expect(roots).not.toContain("lib");
  });

  it("gets direct and reverse dependencies", () => {
    const graph = createDependencyGraph();
    const edgeId = addDependency(graph, {
      from: { id: "app", name: "app" },
      to: { id: "lib", name: "lib" },
      kind: "direct",
    });

    expect(getDirectDependencies(graph, "app")).toContain(edgeId);
    expect(getReverseDependencies(graph, "lib")).toContain(edgeId);
  });

  it("calculates dependency depth", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "a", name: "a" },
      to: { id: "b", name: "b" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "b", name: "b" },
      to: { id: "c", name: "c" },
      kind: "direct",
    });

    expect(getDependencyDepth(graph, "a", "c")).toBe(2);
    expect(getMaxDepth(graph)).toBe(2);
  });

  it("gets transitive dependencies", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "a", name: "a" },
      to: { id: "b", name: "b" },
      kind: "direct",
    });
    addDependency(graph, {
      from: { id: "b", name: "b" },
      to: { id: "c", name: "c" },
      kind: "transitive",
    });

    const transitive = getTransitiveDependencies(graph, "a");
    expect(transitive).toContain("b");
    expect(transitive).toContain("c");
  });
});
