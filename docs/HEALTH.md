# Health

Dependency health scoring provides an aggregate assessment of graph quality.

## DependencyHealth

```typescript
interface DependencyHealth {
  id: string;
  graphId: string;
  score: number;       // 0–100
  status: "healthy" | "degraded" | "unhealthy" | "critical";
  findings: HealthFinding[];
  calculatedAt: string;
}
```

## Scoring

Health score starts at 100 and applies penalties per finding:

| Severity | Penalty |
|----------|---------|
| `info` | -1 |
| `warning` | -5 |
| `error` | -15 |
| `critical` | -25 |

Score is floored at 0.

## Status derivation

| Status | Condition |
|--------|-----------|
| `healthy` | Score ≥ 75, no critical findings |
| `degraded` | Score 50–74 |
| `unhealthy` | Score 25–49 |
| `critical` | Score < 25 or any critical finding |

## Finding categories

### Structural

- Constraint validation failures
- Graph integrity issues

### Risk-aligned

Health findings mirror risk categories when evidence exists:

| Category | Source |
|----------|--------|
| `circular` | Cycle detection |
| `conflicting` | Conflict detection |
| `deprecated` | `node.metadata.deprecated === true` |
| `unsupported` | `node.metadata.unsupported === true` |
| `outdated` | `node.metadata.outdated === true` |
| `unverified` | `node.metadata.unverified === true` |
| `unknown` | Missing resolved version |

## Metadata-driven health

Health findings from metadata require explicit flags on nodes:

```typescript
addDependency(graph, {
  from: { id: "app", name: "app" },
  to: {
    id: "old-lib",
    name: "old-lib",
    version: "0.1.0",
    metadata: { deprecated: true, outdated: true },
  },
  kind: "direct",
});
```

The **qualification** machine is the expected source of these metadata flags.

## Structural metrics

```typescript
const metrics = getStructuralMetrics(graph);
// { nodeCount, edgeCount, maxDepth, hasCycles }
```

## What health is not

- Not a security score
- Not a performance benchmark
- Not a popularity metric
- Not invented — every finding has a detectable cause
