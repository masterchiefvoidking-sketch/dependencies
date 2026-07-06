import { describe, it, expect, beforeEach } from "vitest";
import {
  createDependencyGraph,
  addDependency,
  detectConflicts,
  parseConstraint,
} from "../src/index.js";
import { resetGraphCounter } from "../src/graph.js";
import { resetEdgeCounter } from "../src/edge.js";

beforeEach(() => {
  resetGraphCounter();
  resetEdgeCounter();
});

describe("detectConflicts", () => {
  it("returns no conflicts for a clean graph", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: { id: "lib", name: "lib", version: "1.0.0" },
      kind: "direct",
      constraint: parseConstraint("^1.0.0"),
    });

    const conflicts = detectConflicts(graph);
    expect(conflicts).toHaveLength(0);
  });

  it("detects version conflicts for same package name", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app-a", name: "app-a" },
      to: { id: "lib-v1", name: "shared-lib", version: "1.0.0" },
      kind: "direct",
      constraint: parseConstraint("^1.0.0"),
    });
    addDependency(graph, {
      from: { id: "app-b", name: "app-b" },
      to: { id: "lib-v2", name: "shared-lib", version: "2.0.0" },
      kind: "direct",
      constraint: parseConstraint("^2.0.0"),
    });

    const conflicts = detectConflicts(graph);
    expect(conflicts.length).toBeGreaterThan(0);
    expect(conflicts[0]?.severity).toBe("error");
  });

  it("detects incompatible constraints", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app-a", name: "app-a" },
      to: { id: "lib", name: "shared-lib", version: "1.5.0" },
      kind: "direct",
      constraint: parseConstraint("1.0.0"),
    });
    addDependency(graph, {
      from: { id: "app-b", name: "app-b" },
      to: { id: "lib", name: "shared-lib", version: "1.5.0" },
      kind: "direct",
      constraint: parseConstraint("2.0.0"),
    });

    const conflicts = detectConflicts(graph);
    expect(conflicts.length).toBeGreaterThan(0);
  });
});
