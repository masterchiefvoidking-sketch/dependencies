import { describe, it, expect } from "vitest";
import {
  parseConstraint,
  compareVersions,
  versionSatisfies,
  validateConstraints,
  constraintsCompatible,
  createDependencyGraph,
  addDependency,
} from "../src/index.js";

describe("parseConstraint", () => {
  it("parses exact version constraints", () => {
    const c = parseConstraint("1.2.3");
    expect(c.exact).toBe(true);
    expect(c.minVersion).toBe("1.2.3");
  });

  it("parses caret ranges", () => {
    const c = parseConstraint("^1.2.3");
    expect(c.exact).toBe(false);
    expect(c.minVersion).toBe("1.2.3");
  });

  it("parses wildcard constraints", () => {
    const c = parseConstraint("*");
    expect(c.exact).toBe(false);
  });

  it("parses greater-than constraints", () => {
    const c = parseConstraint(">=2.0.0");
    expect(c.minVersion).toBe("2.0.0");
  });
});

describe("compareVersions", () => {
  it("compares semver-like versions", () => {
    expect(compareVersions("1.0.0", "2.0.0")).toBeLessThan(0);
    expect(compareVersions("2.0.0", "1.0.0")).toBeGreaterThan(0);
    expect(compareVersions("1.2.3", "1.2.3")).toBe(0);
    expect(compareVersions("1.2.0", "1.2.3")).toBeLessThan(0);
  });
});

describe("versionSatisfies", () => {
  it("checks exact version satisfaction", () => {
    const c = parseConstraint("1.2.3");
    expect(versionSatisfies("1.2.3", c)).toBe(true);
    expect(versionSatisfies("1.2.4", c)).toBe(false);
  });

  it("checks caret range satisfaction", () => {
    const c = parseConstraint("^1.2.0");
    expect(versionSatisfies("1.2.5", c)).toBe(true);
    expect(versionSatisfies("1.9.0", c)).toBe(true);
    expect(versionSatisfies("2.0.0", c)).toBe(false);
  });

  it("checks wildcard satisfaction", () => {
    const c = parseConstraint("*");
    expect(versionSatisfies("99.0.0", c)).toBe(true);
  });
});

describe("constraintsCompatible", () => {
  it("detects incompatible exact constraints", () => {
    const a = parseConstraint("1.0.0");
    const b = parseConstraint("2.0.0");
    expect(constraintsCompatible(a, b)).toBe(false);
  });

  it("allows compatible ranges", () => {
    const a = parseConstraint("^1.0.0");
    const b = parseConstraint("^1.2.0");
    expect(constraintsCompatible(a, b)).toBe(true);
  });
});

describe("validateConstraints", () => {
  it("validates satisfied constraints", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: { id: "lib", name: "lib", version: "1.5.0" },
      kind: "direct",
      constraint: parseConstraint("^1.0.0"),
    });

    const result = validateConstraints(graph);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("reports unsatisfied constraints", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: { id: "lib", name: "lib", version: "2.0.0" },
      kind: "direct",
      constraint: parseConstraint("^1.0.0"),
    });

    const result = validateConstraints(graph);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it("reports missing versions", () => {
    const graph = createDependencyGraph();
    addDependency(graph, {
      from: { id: "app", name: "app" },
      to: { id: "lib", name: "lib" },
      kind: "direct",
      constraint: parseConstraint("^1.0.0"),
    });

    const result = validateConstraints(graph);
    expect(result.valid).toBe(false);
  });
});
