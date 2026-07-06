# dependencies

The canonical dependency management machine for the personal digital ecosystem.

**dependencies** models, analyzes, validates, and reports dependency relationships. It is a model-first engineering machine that future tools can use to reason about dependency graphs, compatibility, conflicts, risks, and lifecycle — without installing, publishing, or building anything.

## What dependencies is

- A **dependency graph engine** for directed graphs, trees, and reverse lookups
- A **compatibility analyzer** for version constraints and constraint satisfaction
- A **conflict detector** for version mismatches and incompatible requirements
- A **health reporter** that scores graph structural and metadata health
- A **risk model** that records evidence-backed risks (never invented)
- A **summary generator** for high-level dependency overviews

## What dependencies is not

dependencies is explicitly **not**:

| Not this | Why |
|----------|-----|
| Package manager | Does not install, update, or remove packages |
| Build system | Does not compile, bundle, or transpile |
| Installer / downloader | Does not fetch artifacts from registries |
| Vulnerability scanner | Does not query CVE databases |
| Release system | Does not publish or version releases |

It understands dependency **relationships**, not artifact **management**.

## Relationship to other engineering machines

```
identity ──────┐
contracts ─────┤
repositories ──┼──► dependencies ──► DependencyGraph
packages ────────┤                    DependencyHealth
qualification ───┘                    DependencyRisk
                                      CompatibilityReport
```

| Machine | Role | How dependencies relates |
|---------|------|--------------------------|
| **identity** | Names, IDs, ownership | Nodes reference identity-qualified package names |
| **contracts** | Interface agreements | Constraints express contractual version requirements |
| **repositories** | Source locations | Nodes may reference repository sources |
| **packages** | Package definitions | Graph nodes represent package instances |
| **qualification** | Verification status | Metadata flags (`unverified`, `deprecated`) feed risk/health |
| **build** | Compilation & bundling | Future consumer of dependency graphs |
| **testing** | Test execution | Future consumer for test dependency isolation |
| **deployment** | Release orchestration | Future consumer for deploy-time conflict checks |

## Example usage

```typescript
import {
  createDependencyGraph,
  addDependency,
  findCycles,
  detectConflicts,
  validateConstraints,
  calculateDependencyHealth,
  calculateDependencyRisk,
  createCompatibilityReport,
  summarizeDependencies,
  parseConstraint,
} from "dependencies";

const graph = createDependencyGraph({ id: "my-project" });

addDependency(graph, {
  from: { id: "app", name: "my-app", version: "1.0.0" },
  to: { id: "lodash", name: "lodash", version: "4.17.21" },
  kind: "runtime",
  constraint: parseConstraint("^4.0.0"),
});

addDependency(graph, {
  from: { id: "app", name: "my-app", version: "1.0.0" },
  to: { id: "react", name: "react", version: "18.2.0" },
  kind: "peer",
  constraint: parseConstraint("^18.0.0"),
});

const cycles = findCycles(graph);
const conflicts = detectConflicts(graph);
const constraints = validateConstraints(graph);
const health = calculateDependencyHealth(graph);
const risks = calculateDependencyRisk(graph);
const compatibility = createCompatibilityReport(graph);
const summary = summarizeDependencies(graph);

console.log({
  hasCycles: cycles.hasCycles,
  conflictCount: conflicts.length,
  constraintsValid: constraints.valid,
  healthScore: health.score,
  riskCount: risks.risks.length,
  compatible: compatibility.compatible,
  nodeCount: summary.nodeCount,
});
```

## Dependency types

| Kind | Description |
|------|-------------|
| `direct` | Explicitly declared dependency |
| `transitive` | Indirect dependency via another package |
| `peer` | Expected co-installation at compatible version |
| `optional` | May be skipped without failure |
| `development` | Required only for development |
| `runtime` | Required at runtime |
| `platform` | Platform-specific dependency |
| `custom` | User-defined classification |

## Core types

- `DependencyGraph` — directed graph of nodes and edges
- `DependencyNode` — a package or module instance
- `DependencyEdge` — a directed dependency relationship
- `DependencyConstraint` — version constraint expression
- `DependencyConflict` — detected incompatibility
- `CompatibilityReport` — compatibility analysis result
- `DependencyHealth` — health score and findings
- `DependencyRisk` — evidence-backed risk assessment
- `DependencySummary` — high-level graph overview

## API

| Function | Purpose |
|----------|---------|
| `createDependencyGraph()` | Create an empty graph |
| `addDependency()` | Add a node-edge relationship |
| `removeDependency()` | Remove an edge |
| `findCycles()` | Detect circular dependencies |
| `detectConflicts()` | Find version/constraint conflicts |
| `validateConstraints()` | Check constraint satisfaction |
| `calculateDependencyHealth()` | Score graph health |
| `calculateDependencyRisk()` | Assess evidence-backed risks |
| `createCompatibilityReport()` | Generate compatibility report |
| `summarizeDependencies()` | Produce graph summary |

## Documentation

See the `docs/` directory:

- [DEPENDENCY_MODEL.md](docs/DEPENDENCY_MODEL.md) — core data model
- [GRAPH_MODEL.md](docs/GRAPH_MODEL.md) — graph structure and traversal
- [VERSION_CONSTRAINTS.md](docs/VERSION_CONSTRAINTS.md) — constraint parsing and satisfaction
- [COMPATIBILITY.md](docs/COMPATIBILITY.md) — compatibility analysis
- [CONFLICTS.md](docs/CONFLICTS.md) — conflict detection
- [HEALTH.md](docs/HEALTH.md) — health scoring
- [RISK_MODEL.md](docs/RISK_MODEL.md) — evidence-backed risk categories
- [NON_GOALS.md](docs/NON_GOALS.md) — explicit exclusions
- [DECISIONS.md](docs/DECISIONS.md) — architectural decisions

## Current limitations

- Semver parsing is simplified (major.minor.patch numeric comparison only)
- No registry integration (npm, PyPI, crates.io)
- No lockfile parsing (package-lock.json, yarn.lock, Cargo.lock)
- Risk detection requires explicit metadata flags — risks are never invented
- No persistence layer — graphs exist in memory only
- No provider integrations yet (provider-npm, provider-pypi, etc.)

## Development

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
npm audit
```

## License

MIT
