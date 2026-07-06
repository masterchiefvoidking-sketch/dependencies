# Decisions

Architectural decisions for the dependencies engineering machine.

## ADR-001: Model-first design

**Decision**: Define canonical types before implementing algorithms.

**Rationale**: Future engineering machines need stable contracts. Types in `types.ts` are the API surface; implementations can evolve behind them.

**Status**: Accepted

## ADR-002: In-memory graphs with Map indexes

**Decision**: Use `Map<string, T>` for nodes, edges, and adjacency indexes.

**Rationale**: Fast lookup, natural fit for TypeScript, no persistence overhead. Persistence is a future concern for a separate machine or adapter.

**Status**: Accepted

## ADR-003: Evidence-required risks

**Decision**: Every `RiskItem` must include an `evidence` object. No risk without evidence.

**Rationale**: Prevents false positives and hallucinated security concerns. Aligns with the qualification machine's verification model.

**Status**: Accepted

## ADR-004: Simplified semver

**Decision**: Implement numeric dot-segment comparison rather than full semver spec compliance.

**Rationale**: Sufficient for baseline modeling and testing. Provider integrations will supply ecosystem-specific parsers.

**Status**: Accepted (interim)

## ADR-005: No external dependencies in runtime

**Decision**: Zero runtime npm dependencies. Only devDependencies for tooling.

**Rationale**: The machine must be lightweight and embeddable. It should not itself have dependency conflicts.

**Status**: Accepted

## ADR-006: Directed graph (not hypergraph)

**Decision**: One edge connects exactly one dependent to one dependency.

**Rationale**: Matches how package managers model dependencies. Hyperedges (one edge, many targets) add complexity without clear use cases.

**Status**: Accepted

## ADR-007: Metadata flags for lifecycle state

**Decision**: Deprecated, outdated, unsupported, and unverified states come from `node.metadata`, not inference.

**Rationale**: Lifecycle state requires external knowledge (registry data, qualification results). The machine records flags; it does not guess.

**Status**: Accepted

## ADR-008: Separate conflict and compatibility modules

**Decision**: `detectConflicts()` in conflict.ts; `createCompatibilityReport()` in compatibility.ts.

**Rationale**: Conflicts are atomic findings; compatibility is an aggregate assessment. Separation allows independent consumption.

**Status**: Accepted

## ADR-009: TypeScript with ESM

**Decision**: TypeScript compiled to ESM (`"type": "module"`, `NodeNext` resolution).

**Rationale**: Aligns with modern Node.js and the ecosystem's other engineering machines.

**Status**: Accepted

## ADR-010: Vitest for testing

**Decision**: Vitest as the test runner.

**Rationale**: Fast, native ESM support, minimal configuration.

**Status**: Accepted

## Future decisions needed

- Lockfile import format (when provider integrations arrive)
- Graph serialization format (JSON, binary, or both)
- Multi-graph composition (monorepo with multiple roots)
- Constraint expression AST (vs string-based parsing)
