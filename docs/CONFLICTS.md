# Conflicts

Conflict detection identifies incompatibilities in dependency requirements.

## DependencyConflict

```typescript
interface DependencyConflict {
  id: string;
  nodeIds: string[];
  edgeIds?: string[];
  message: string;
  severity: Severity;
  constraints?: DependencyConstraint[];
}
```

## Detection strategy

`detectConflicts(graph)` applies three checks:

### 1. Version conflicts

When multiple nodes share a package name but have different resolved versions:

```
app-a ──► shared-lib@1.0.0
app-b ──► shared-lib@2.0.0
```

Produces: `Multiple versions of "shared-lib" required: 1.0.0, 2.0.0`

### 2. Constraint incompatibilities

When constraints on the same package cannot be satisfied together:

```
app-a requires shared-lib@^1.0.0
app-b requires shared-lib@2.0.0 (exact)
```

Produces: `Incompatible constraints on "shared-lib": "^1.0.0" vs "2.0.0"`

### 3. Duplicate detection

When the same package name appears multiple times with differing versions:

```
Produces: Duplicate package "shared-lib" with differing versions
```

Severity is `warning` for duplicates without version divergence, `error` when versions differ.

## Severity levels

| Severity | Meaning |
|----------|---------|
| `info` | Informational, no action needed |
| `warning` | Potential issue, may be acceptable |
| `error` | Definite incompatibility |
| `critical` | Blocks resolution or deployment |

## What conflicts are not

- **Not security vulnerabilities** — no CVE lookup
- **Not license conflicts** — no license analysis
- **Not build failures** — no compilation attempted
- **Not installation errors** — no packages installed

Conflicts are purely about **requirement incompatibility** in the modeled graph.

## Resolution guidance

Conflicts are reported, not resolved. Future machines may consume conflicts for:

- **build** — fail builds with unresolvable conflicts
- **deployment** — block deploys with version mismatches
- **workbench** — visualize conflict clusters
- **engineering** — suggest version alignment strategies
