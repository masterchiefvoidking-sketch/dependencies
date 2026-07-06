# Risk Model

Evidence-backed risk assessment for dependency graphs.

## Principle

**Do not invent risk. Only model evidence.**

Every `RiskItem` must include an `evidence` object with the data that supports the risk classification. If no evidence exists, no risk is recorded.

## DependencyRisk

```typescript
interface DependencyRisk {
  id: string;
  graphId: string;
  risks: RiskItem[];
  calculatedAt: string;
}

interface RiskItem {
  category: RiskCategory;
  message: string;
  severity: Severity;
  nodeIds: string[];
  edgeIds?: string[];
  evidence: Record<string, unknown>;  // Required
}
```

## Risk categories

| Category | Evidence source | Detection |
|----------|----------------|-----------|
| `outdated` | `metadata.outdated === true` | Node metadata flag |
| `unsupported` | `metadata.unsupported === true` | Node metadata flag |
| `deprecated` | `metadata.deprecated === true` | Node metadata flag |
| `conflicting` | Multiple versions of same name | Graph analysis |
| `circular` | Cycle in directed graph | `findCycles()` |
| `duplicate` | Same name appears multiple times | `findDuplicateNames()` |
| `unknown` | No resolved version on node | Missing `node.version` |
| `unverified` | `metadata.unverified === true` | Node metadata flag |

## Severity assignment

| Category | Default severity |
|----------|-----------------|
| `circular` | `critical` |
| `conflicting` | `error` |
| `unsupported` | `error` |
| `duplicate` (version divergence) | `error` |
| `duplicate` (same version) | `warning` |
| `deprecated` | `warning` |
| `outdated` | `warning` |
| `unknown` | `warning` |
| `unverified` | `info` |

## Evidence examples

### Circular dependency

```json
{
  "cycle": ["a", "b", "a"],
  "type": "circular_dependency"
}
```

### Version conflict

```json
{
  "name": "shared-lib",
  "versions": ["1.0.0", "2.0.0"],
  "type": "version_conflict"
}
```

### Metadata flag

```json
{
  "nodeId": "old-lib",
  "deprecated": true,
  "type": "metadata_deprecated"
}
```

## Utilities

```typescript
filterRisksByCategory(risk, "circular");
getHighestRiskSeverity(risk);  // "critical" | "error" | "warning" | "info" | null
```

## What risks are not

- **Not CVEs** — no vulnerability database queries
- **Not license risks** — no license compatibility analysis
- **Not supply chain attacks** — no provenance verification
- **Not guessed** — if there's no evidence, there's no risk

Future **qualification** integration will enrich metadata flags. Future **provider-*** integrations will supply registry-level deprecation data.
