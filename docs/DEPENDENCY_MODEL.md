# Dependency Model

The core data model for the dependencies engineering machine.

## Philosophy

dependencies is **model-first**. Types describe relationships between packages and modules — not installation artifacts, download URLs, or build outputs.

## Core entities

### DependencyNode

Represents a single package or module instance in the graph.

```typescript
interface DependencyNode {
  id: string;        // Unique within graph (e.g. "lodash@4.17.21")
  name: string;      // Package name (e.g. "lodash")
  version?: string;  // Resolved version, if known
  source?: string;   // Repository or registry reference
  metadata?: Record<string, unknown>;  // Upstream flags
}
```

Nodes are created automatically when adding dependencies. The `id` is the canonical identifier within a graph.

### DependencyEdge

A directed edge from a dependent (consumer) to a dependency (provider).

```typescript
interface DependencyEdge {
  id: string;
  from: string;      // Dependent node id
  to: string;        // Dependency node id
  kind: DependencyKind;
  constraint?: DependencyConstraint;
  optional?: boolean;
}
```

### DependencyKind

| Kind | Meaning |
|------|---------|
| `direct` | Explicitly declared by the consumer |
| `transitive` | Resolved through another dependency |
| `peer` | Expected to be provided by the host environment |
| `optional` | May be absent without breaking the consumer |
| `development` | Only needed during development |
| `runtime` | Required when the consumer runs |
| `platform` | Specific to a target platform |
| `custom` | User-defined classification |

### DependencyConstraint

Version requirement expressed as a constraint string.

```typescript
interface DependencyConstraint {
  expression: string;    // Raw string (e.g. "^1.2.0")
  minVersion?: string;
  maxVersion?: string;
  exact?: boolean;
}
```

### DependencyGraph

The container for all nodes, edges, and adjacency indexes.

```typescript
interface DependencyGraph {
  id: string;
  nodes: Map<string, DependencyNode>;
  edges: Map<string, DependencyEdge>;
  outgoing: Map<string, Set<string>>;  // node → edge ids
  incoming: Map<string, Set<string>>;  // node → edge ids
  createdAt: string;
  metadata?: Record<string, unknown>;
}
```

## Produced artifacts

| Type | Purpose |
|------|---------|
| `DependencyConflict` | A detected incompatibility |
| `CompatibilityReport` | Full compatibility analysis |
| `DependencyHealth` | Health score with findings |
| `DependencyRisk` | Evidence-backed risk items |
| `DependencySummary` | High-level graph statistics |

## Upstream consumers

The dependencies machine consumes identity from:

- **identity** — qualified names and IDs
- **contracts** — interface version requirements
- **repositories** — source locations
- **packages** — package definitions and manifests
- **qualification** — verification and lifecycle flags

It produces graph artifacts for downstream machines:

- **build** — compile-time dependency resolution
- **testing** — test isolation graphs
- **deployment** — deploy-time conflict checks
- **workbench** — visualization and exploration
- **engineering** — orchestration and pipelines
