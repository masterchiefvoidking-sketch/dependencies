import type {
  DependencyConstraint,
  DependencyGraph,
  ConstraintValidationResult,
  ConstraintValidationError,
} from "./types.js";

/** Parse a simple semver-like constraint expression. */
export function parseConstraint(expression: string): DependencyConstraint {
  const trimmed = expression.trim();
  const constraint: DependencyConstraint = { expression: trimmed };

  if (trimmed.startsWith("^")) {
    constraint.minVersion = trimmed.slice(1);
    constraint.exact = false;
  } else if (trimmed.startsWith("~")) {
    constraint.minVersion = trimmed.slice(1);
    constraint.exact = false;
  } else if (trimmed.startsWith(">=")) {
    constraint.minVersion = trimmed.slice(2).trim();
    constraint.exact = false;
  } else if (trimmed.startsWith("<=")) {
    constraint.maxVersion = trimmed.slice(2).trim();
    constraint.exact = false;
  } else if (trimmed.startsWith(">")) {
    constraint.minVersion = trimmed.slice(1).trim();
    constraint.exact = false;
  } else if (trimmed.startsWith("<")) {
    constraint.maxVersion = trimmed.slice(1).trim();
    constraint.exact = false;
  } else if (/^\d/.test(trimmed)) {
    constraint.minVersion = trimmed;
    constraint.exact = true;
  } else if (trimmed === "*" || trimmed === "latest") {
    constraint.exact = false;
  } else {
    constraint.exact = false;
  }

  return constraint;
}

/** Compare two semver-like version strings. Returns negative if a < b, 0 if equal, positive if a > b. */
export function compareVersions(a: string, b: string): number {
  const partsA = a.split(".").map((p) => parseInt(p, 10) || 0);
  const partsB = b.split(".").map((p) => parseInt(p, 10) || 0);
  const maxLen = Math.max(partsA.length, partsB.length);

  for (let i = 0; i < maxLen; i++) {
    const va = partsA[i] ?? 0;
    const vb = partsB[i] ?? 0;
    if (va !== vb) return va - vb;
  }
  return 0;
}

/** Check whether a version satisfies a constraint. */
export function versionSatisfies(
  version: string,
  constraint: DependencyConstraint,
): boolean {
  if (constraint.expression === "*" || constraint.expression === "latest") {
    return true;
  }

  if (constraint.exact && constraint.minVersion) {
    return compareVersions(version, constraint.minVersion) === 0;
  }

  if (constraint.minVersion) {
    const cmp = compareVersions(version, constraint.minVersion);
    const prefix = constraint.expression.trim();

    if (prefix.startsWith("^")) {
      const major = parseInt(constraint.minVersion.split(".")[0] ?? "0", 10);
      const versionMajor = parseInt(version.split(".")[0] ?? "0", 10);
      return versionMajor === major && cmp >= 0;
    }

    if (prefix.startsWith("~")) {
      const parts = constraint.minVersion.split(".");
      const major = parseInt(parts[0] ?? "0", 10);
      const minor = parseInt(parts[1] ?? "0", 10);
      const vParts = version.split(".");
      const vMajor = parseInt(vParts[0] ?? "0", 10);
      const vMinor = parseInt(vParts[1] ?? "0", 10);
      return vMajor === major && vMinor === minor && cmp >= 0;
    }

    if (prefix.startsWith(">=") || prefix.startsWith(">")) {
      if (prefix.startsWith(">=")) return cmp >= 0;
      return cmp > 0;
    }
  }

  if (constraint.maxVersion) {
    const cmp = compareVersions(version, constraint.maxVersion);
    const prefix = constraint.expression.trim();
    if (prefix.startsWith("<=")) return cmp <= 0;
    if (prefix.startsWith("<")) return cmp < 0;
  }

  if (constraint.minVersion) {
    return compareVersions(version, constraint.minVersion) >= 0;
  }

  return true;
}

/** Validate all constraints in a dependency graph. */
export function validateConstraints(
  graph: DependencyGraph,
): ConstraintValidationResult {
  const errors: ConstraintValidationError[] = [];

  for (const edge of graph.edges.values()) {
    if (!edge.constraint) continue;

    const toNode = graph.nodes.get(edge.to);
    if (!toNode?.version) {
      errors.push({
        edgeId: edge.id,
        nodeId: edge.to,
        message: `Node "${edge.to}" has a constraint but no resolved version`,
        constraint: edge.constraint,
      });
      continue;
    }

    if (!versionSatisfies(toNode.version, edge.constraint)) {
      errors.push({
        edgeId: edge.id,
        nodeId: edge.to,
        message: `Version "${toNode.version}" does not satisfy constraint "${edge.constraint.expression}"`,
        constraint: edge.constraint,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/** Check whether two constraints can be satisfied simultaneously. */
export function constraintsCompatible(
  a: DependencyConstraint,
  b: DependencyConstraint,
): boolean {
  if (a.expression === "*" || b.expression === "*") return true;
  if (a.exact && b.exact && a.minVersion && b.minVersion) {
    return a.minVersion === b.minVersion;
  }
  if (a.exact && a.minVersion && b.minVersion) {
    return versionSatisfies(a.minVersion, b);
  }
  if (b.exact && b.minVersion && a.minVersion) {
    return versionSatisfies(b.minVersion, a);
  }
  return true;
}
