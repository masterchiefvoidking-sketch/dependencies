# Compatibility

Compatibility analysis determines whether dependency requirements can coexist.

## CompatibilityReport

```typescript
interface CompatibilityReport {
  id: string;
  graphId: string;
  compatible: boolean;
  findings: CompatibilityFinding[];
  generatedAt: string;
}
```

A report is **compatible** when no findings report incompatibility.

## Analysis layers

`createCompatibilityReport(graph)` performs three layers of analysis:

### 1. Pairwise compatibility

For nodes sharing the same package name, checks whether their versions are consistent.

```typescript
const findings = analyzePairwiseCompatibility(graph);
```

### 2. Conflict integration

Incorporates findings from `detectConflicts()` — version mismatches and incompatible constraints.

### 3. Constraint satisfaction

Checks each edge constraint against the target node's resolved version.

## Pairwise node compatibility

```typescript
areNodesCompatible(graph, "node-a", "node-b");
```

- Different package names → compatible
- Same name, same version → compatible
- Same name, different versions → incompatible
- Constraint cross-check when versions are absent

## Findings

Each finding records:

```typescript
interface CompatibilityFinding {
  nodeIds: string[];
  compatible: boolean;
  message: string;
  severity?: Severity;
}
```

## Usage pattern

```typescript
const report = createCompatibilityReport(graph);

if (!report.compatible) {
  for (const finding of report.findings) {
    if (!finding.compatible) {
      console.error(finding.message);
    }
  }
}
```

## Relationship to conflicts

| Concept | Scope | Output |
|---------|-------|--------|
| Conflicts | Specific incompatibilities | `DependencyConflict[]` |
| Compatibility | Overall assessment | `CompatibilityReport` |

Compatibility reports aggregate conflicts plus constraint and version checks into a single pass/fail assessment.

## Future integrations

- **qualification** will supply verified compatibility matrices
- **contracts** will define interface-level compatibility rules
- **provider-npm** will resolve npm-specific peer dependency rules
