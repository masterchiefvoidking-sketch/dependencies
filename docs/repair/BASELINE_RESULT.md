# Baseline Result

Initial baseline for the **dependencies** engineering machine.

## What was built

### Repository structure

```
dependencies/
├── README.md
├── package.json
├── tsconfig.json
├── tsconfig.test.json
├── vitest.config.ts
├── eslint.config.js
├── docs/
│   ├── DEPENDENCY_MODEL.md
│   ├── GRAPH_MODEL.md
│   ├── VERSION_CONSTRAINTS.md
│   ├── COMPATIBILITY.md
│   ├── CONFLICTS.md
│   ├── HEALTH.md
│   ├── RISK_MODEL.md
│   ├── NON_GOALS.md
│   ├── DECISIONS.md
│   └── repair/
│       └── BASELINE_RESULT.md
├── src/
│   ├── types.ts
│   ├── graph.ts
│   ├── node.ts
│   ├── edge.ts
│   ├── constraint.ts
│   ├── compatibility.ts
│   ├── conflict.ts
│   ├── health.ts
│   ├── risk.ts
│   ├── validate.ts
│   └── index.ts
└── tests/
    ├── graph.test.ts
    ├── constraint.test.ts
    ├── compatibility.test.ts
    ├── conflict.test.ts
    ├── health.test.ts
    ├── risk.test.ts
    └── validate.test.ts
```

### Core types implemented

| Type | Status |
|------|--------|
| `DependencyGraph` | Implemented |
| `DependencyNode` | Implemented |
| `DependencyEdge` | Implemented |
| `DependencyConstraint` | Implemented |
| `DependencyConflict` | Implemented |
| `CompatibilityReport` | Implemented |
| `DependencyHealth` | Implemented |
| `DependencyRisk` | Implemented |
| `DependencySummary` | Implemented |

### Dependency kinds supported

`direct`, `transitive`, `peer`, `optional`, `development`, `runtime`, `platform`, `custom`

### Functions implemented

| Function | Module |
|----------|--------|
| `createDependencyGraph()` | graph.ts |
| `addDependency()` | graph.ts |
| `removeDependency()` | graph.ts |
| `findCycles()` | graph.ts |
| `detectConflicts()` | conflict.ts |
| `validateConstraints()` | constraint.ts |
| `calculateDependencyHealth()` | health.ts |
| `calculateDependencyRisk()` | risk.ts |
| `createCompatibilityReport()` | compatibility.ts |
| `summarizeDependencies()` | validate.ts |

### Additional utilities

- `getDirectDependencies()`, `getReverseDependencies()`, `getTransitiveDependencies()`
- `getDependencyDepth()`, `getMaxDepth()`, `findRootNodes()`
- `parseConstraint()`, `versionSatisfies()`, `compareVersions()`
- `validateGraph()`, `analyzePairwiseCompatibility()`, `areNodesCompatible()`
- `getStructuralMetrics()`, `filterRisksByCategory()`, `getHighestRiskSeverity()`

## Exact verification results

```
$ npm install
added 154 packages, and audited 155 packages
found 0 vulnerabilities

$ npm test
 Test Files  7 passed (7)
      Tests  46 passed (46)
   Duration  532ms

$ npm run build
> tsc
(exit 0)

$ npm run typecheck
> tsc --noEmit
(exit 0)

$ npm run lint
> eslint src tests
(exit 0, 0 errors)

$ npm audit
found 0 vulnerabilities
```

All verification commands pass with zero errors.

## Known limitations

1. **Simplified semver** — numeric dot-segment comparison only; no pre-release or build metadata handling
2. **No registry integration** — cannot fetch package metadata from npm, PyPI, or crates.io
3. **No lockfile parsing** — does not ingest package-lock.json, yarn.lock, or Cargo.lock
4. **No persistence** — graphs exist in memory only; no serialization format defined yet
5. **Metadata-driven lifecycle** — deprecated/outdated/unsupported risks require explicit `node.metadata` flags
6. **No provider integrations** — provider-npm, provider-pypi, provider-cargo not yet connected
7. **Single-graph scope** — no monorepo multi-root composition yet
8. **Constraint parser** — does not support compound ranges (`||`, `&&`)

## What was intentionally excluded

| Excluded | Reason |
|----------|--------|
| Package installation | Non-goal — see NON_GOALS.md |
| Package publishing | Non-goal |
| Build/compilation | Non-goal |
| Vulnerability scanning | Non-goal — no CVE database |
| HTTP/registry clients | Non-goal — no downloading |
| UI/visualization | Deferred to workbench integration |
| Server/API layer | Library-only by design |
| Runtime npm dependencies | Zero runtime deps per ADR-005 |
| Lockfile generation | Installation artifact, not modeling |

## Next recommended engineering machine

**build** — the natural next machine in the pipeline.

```
identity → contracts → repositories → packages → qualification
                                                        ↓
                                                  dependencies
                                                        ↓
                                                      build
```

**build** should:

1. Consume `DependencyGraph` from dependencies
2. Use `CompatibilityReport` and `detectConflicts()` to fail early on unresolvable graphs
3. Use `DependencyHealth` and `DependencyRisk` for build-time warnings
4. Produce build artifacts without replacing the dependency model

Alternative near-term machines:

- **provider-npm** — parse package.json and package-lock.json into DependencyGraph instances
- **workbench** — visualize graphs using cycle and depth data from dependencies

## Baseline status

**PASS** — dependencies is ready as the canonical engineering machine for dependency modeling, compatibility analysis, conflict detection, health reporting, and graph reasoning.
